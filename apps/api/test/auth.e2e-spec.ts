import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";

const credentials = { email: "alice@mail.com", password: "password123" };
const registration = { ...credentials, firstname: "Alice" };

const sessionCookieOf = (res: request.Response): string | undefined => {
  const header = res.headers["set-cookie"] as unknown as string[] | undefined;
  return header?.find((cookie) => cookie.startsWith("sid="));
};

// "sid=abc; Path=/; ..." → "sid=abc": what a browser sends back.
const asRequestCookie = (setCookie: string) => setCookie.split(";")[0];

describe("Auth (e2e)", () => {
  let app: INestApplication<App>;
  let orm: MikroORM;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();

    orm = app.get(MikroORM);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await orm.schema.clear();
  });

  const http = () => request(app.getHttpServer());

  const register = () => http().post("/api/auth/register").send(registration);

  // Registers Alice, logs in and returns the cookie a browser would send.
  const loggedIn = async (): Promise<string> => {
    await register().expect(201);
    const res = await http()
      .post("/api/auth/login")
      .send(credentials)
      .expect(200);

    return asRequestCookie(sessionCookieOf(res)!);
  };

  describe("register", () => {
    it("creates a user and returns it without internal fields", async () => {
      const res = await register().expect(201);

      expect(res.body).toStrictEqual({
        id: expect.any(String),
        email: "alice@mail.com",
        firstname: "Alice",
        middlename: null,
        lastname: null,
        phone: null,
        city: null,
        avatarUrl: null,
      });
    });

    it("rejects a duplicate email with 409", async () => {
      await register().expect(201);

      await register().expect(409);
    });

    it("rejects an invalid body with 400", async () => {
      await http()
        .post("/api/auth/register")
        .send({ email: "not-an-email", password: "short" })
        .expect(400);
    });
  });

  describe("login", () => {
    it("sets an HttpOnly session cookie and returns the user", async () => {
      await register().expect(201);

      const res = await http()
        .post("/api/auth/login")
        .send(credentials)
        .expect(200);

      const cookie = sessionCookieOf(res);
      expect(cookie).toMatch(/^sid=[\w-]{43};/);
      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("SameSite=Lax");
      expect(cookie).toContain("Path=/");
      expect(cookie).not.toContain("Secure");
      expect(res.body).toMatchObject({ email: "alice@mail.com" });
    });

    it.each([
      ["a wrong password", { ...credentials, password: "wrong-password" }],
      ["an unknown email", { ...credentials, email: "bob@mail.com" }],
    ])("rejects %s with 401 and no cookie", async (_case, body) => {
      await register().expect(201);

      const res = await http().post("/api/auth/login").send(body).expect(401);

      expect(sessionCookieOf(res)).toBeUndefined();
    });
  });

  describe("protected routes", () => {
    it("let a @Public() route through without a cookie", async () => {
      await http().get("/api/health").expect(200);
    });

    it("reject a request without a cookie with 401", async () => {
      await http().get("/api/auth/me").expect(401);
    });

    it("reject a forged cookie with 401", async () => {
      await loggedIn();

      await http()
        .get("/api/auth/me")
        .set("Cookie", "sid=forged-token-that-was-never-issued")
        .expect(401);
    });

    it("return the current user for a valid cookie", async () => {
      const cookie = await loggedIn();

      const res = await http()
        .get("/api/auth/me")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body).toStrictEqual({
        id: expect.any(String),
        email: "alice@mail.com",
        firstname: "Alice",
        middlename: null,
        lastname: null,
        phone: null,
        city: null,
        avatarUrl: null,
      });
    });
  });

  describe("logout", () => {
    it("clears the cookie and revokes the session on the server", async () => {
      const cookie = await loggedIn();

      const res = await http()
        .post("/api/auth/logout")
        .set("Cookie", cookie)
        .expect(204);

      expect(sessionCookieOf(res)).toMatch(/^sid=;.*Expires=Thu, 01 Jan 1970/);

      // A copy of the cookie (stolen before logout) no longer works:
      // the session is dead in the database, not just in the browser.
      await http().get("/api/auth/me").set("Cookie", cookie).expect(401);
    });

    it("requires a session", async () => {
      await http().post("/api/auth/logout").expect(401);
    });
  });

  describe("sliding expiry", () => {
    // Pretends the last request was 2 hours ago, past the 1-hour renew step.
    const ageSessions = () =>
      orm.em.getConnection().execute(
        `update auth_sessions
           set last_used_at = last_used_at - interval '2 hours',
               expires_at = expires_at - interval '2 hours'`,
      );

    it("does not re-set the cookie on a request right after login", async () => {
      const cookie = await loggedIn();

      const res = await http()
        .get("/api/auth/me")
        .set("Cookie", cookie)
        .expect(200);

      expect(sessionCookieOf(res)).toBeUndefined();
    });

    it("extends the session in the DB and re-sets the same token after an hour idle", async () => {
      const cookie = await loggedIn();
      await ageSessions();

      const res = await http()
        .get("/api/auth/me")
        .set("Cookie", cookie)
        .expect(200);

      const renewed = sessionCookieOf(res);
      expect(renewed).toBeDefined();
      expect(asRequestCookie(renewed!)).toBe(cookie);

      // The sliding expiry lives in the DB: SESSION_TTL_DAYS from now.
      const [session] = await orm.em
        .getConnection()
        .execute<{ expires_at: Date }[]>(
          "select expires_at from auth_sessions",
        );
      const sessionDaysLeft =
        (new Date(session.expires_at).getTime() - Date.now()) / 86_400_000;
      expect(sessionDaysLeft).toBeCloseTo(30, 0);

      // The cookie outlives the session on purpose (browser max, 400 days):
      // validity is decided by the DB, so a lost Set-Cookie (SSR request)
      // cannot log an active user out.
      const expires = new Date(/Expires=([^;]+)/.exec(renewed!)![1]);
      const cookieDaysLeft = (expires.getTime() - Date.now()) / 86_400_000;
      expect(cookieDaysLeft).toBeCloseTo(400, 0);
    });
  });
});
