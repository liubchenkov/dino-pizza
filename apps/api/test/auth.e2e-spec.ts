import { createHash } from "node:crypto";

import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";
import { AuthSession } from "@/modules/auth/sessions/auth-session.entity.js";

const credentials = { email: "alice@mail.com", password: "password123" };
const registration = { ...credentials, firstname: "Alice" };

const cookieOf = (res: request.Response, name: string): string | undefined => {
  const header = res.headers["set-cookie"] as unknown as string[] | undefined;
  return header?.find((cookie) => cookie.startsWith(`${name}=`));
};

const sessionCookieOf = (res: request.Response) => cookieOf(res, "sid");
const refreshCookieOf = (res: request.Response) => cookieOf(res, "rt");

// "name=value; Path=/; ..." → "value"
const cookieValue = (setCookie: string) =>
  setCookie.split(";")[0].split("=").slice(1).join("=");

// Reads the JWT payload without verifying it: the test only inspects claims.
const jwtPayload = (jwt: string): Record<string, unknown> =>
  JSON.parse(
    Buffer.from(jwt.split(".")[1], "base64url").toString("utf8"),
  ) as Record<string, unknown>;

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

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

  // Like loggedIn, but returns both cookies a browser would send.
  const loggedInWithRefresh = async () => {
    await register().expect(201);
    const res = await http()
      .post("/api/auth/login")
      .send(credentials)
      .expect(200);

    return {
      sid: asRequestCookie(sessionCookieOf(res)!),
      rt: asRequestCookie(refreshCookieOf(res)!),
    };
  };

  const refresh = (cookie?: string) => {
    const req = http().post("/api/auth/refresh");
    return cookie ? req.set("Cookie", cookie) : req;
  };

  const db = () => orm.em.getConnection();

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
        address: null,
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
      // A JWT: header.payload.signature, base64url.
      expect(cookie).toMatch(/^sid=[\w-]+\.[\w-]+\.[\w-]+;/);
      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("SameSite=Lax");
      expect(cookie).toContain("Path=/");
      expect(cookie).not.toContain("Secure");
      expect(res.body).toMatchObject({ email: "alice@mail.com" });

      // The cookie expires with the token (JWT_ACCESS_TTL_MINUTES = 15).
      // Expires has 1-second precision, hence the range.
      const expires = new Date(/Expires=([^;]+)/.exec(cookie!)![1]);
      const minutesLeft = (expires.getTime() - Date.now()) / 60_000;
      expect(minutesLeft).toBeGreaterThan(14);
      expect(minutesLeft).toBeLessThanOrEqual(15);
    });

    it("sets an HttpOnly refresh cookie on / that lives REFRESH_TTL_DAYS", async () => {
      await register().expect(201);

      const res = await http()
        .post("/api/auth/login")
        .send(credentials)
        .expect(200);

      const cookie = refreshCookieOf(res);
      // An opaque random token (32 bytes, base64url), not a JWT.
      expect(cookie).toMatch(/^rt=[\w-]{43};/);
      expect(cookie).toContain("HttpOnly");
      expect(cookie).toContain("SameSite=Lax");
      expect(cookie).toContain("Path=/");

      const expires = new Date(/Expires=([^;]+)/.exec(cookie!)![1]);
      const daysLeft = (expires.getTime() - Date.now()) / 86_400_000;
      expect(daysLeft).toBeCloseTo(30, 0);
    });

    it("stores the login and only the hash of the refresh token", async () => {
      await register().expect(201);

      const res = await http()
        .post("/api/auth/login")
        .set("User-Agent", "e2e-agent")
        .send(credentials)
        .expect(200);

      const refreshToken = cookieValue(refreshCookieOf(res)!);
      const accessToken = cookieValue(sessionCookieOf(res)!);
      const db = orm.em.getConnection();

      const sessions = await db.execute<
        {
          id: string;
          user_agent: string | null;
          ip: string | null;
          refresh_token_hash: string;
        }[]
      >("select id, user_agent, ip, refresh_token_hash from auth_sessions");
      expect(sessions).toHaveLength(1);
      expect(sessions[0].user_agent).toBe("e2e-agent");
      expect(sessions[0].ip).not.toBeNull();
      expect(sessions[0].refresh_token_hash).toBe(sha256(refreshToken));

      // The access token points to the login it belongs to.
      expect(jwtPayload(accessToken).sid).toBe(sessions[0].id);
    });

    it.each([
      ["a wrong password", { ...credentials, password: "wrong-password" }],
      ["an unknown email", { ...credentials, email: "bob@mail.com" }],
    ])(
      "rejects %s with 401, no cookies and no session",
      async (_case, body) => {
        await register().expect(201);

        const res = await http().post("/api/auth/login").send(body).expect(401);

        expect(sessionCookieOf(res)).toBeUndefined();
        expect(refreshCookieOf(res)).toBeUndefined();
        const sessions = await orm.em
          .getConnection()
          .execute("select id from auth_sessions");
        expect(sessions).toHaveLength(0);
      },
    );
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
        address: null,
      });
    });
  });

  describe("refresh", () => {
    const expectCookiesCleared = (res: request.Response) => {
      expect(sessionCookieOf(res)).toMatch(/^sid=;.*Expires=Thu, 01 Jan 1970/);
      expect(refreshCookieOf(res)).toMatch(/^rt=;.*Expires=Thu, 01 Jan 1970/);
    };

    // Moves the last rotation past the 10-second grace window.
    const rotatedLongAgo = () =>
      db().execute(
        "update auth_sessions set rotated_at = now() - interval '1 minute'",
      );

    const tokenValue = (requestCookie: string) =>
      requestCookie.split("=").slice(1).join("=");

    it("rotates: sets a new pair, and the new access token works", async () => {
      const { rt } = await loggedInWithRefresh();

      const res = await refresh(rt).expect(204);

      const newSid = sessionCookieOf(res);
      const newRt = refreshCookieOf(res);
      expect(newSid).toMatch(/^sid=[\w-]+\.[\w-]+\.[\w-]+;/);
      expect(newRt).toMatch(/^rt=[\w-]{43};/);
      expect(asRequestCookie(newRt!)).not.toBe(rt);

      await http()
        .get("/api/auth/me")
        .set("Cookie", asRequestCookie(newSid!))
        .expect(200);

      const sessions = await db().execute<
        {
          refresh_token_hash: string;
          previous_refresh_token_hash: string | null;
          is_rotated: boolean;
        }[]
      >(
        "select refresh_token_hash, previous_refresh_token_hash, rotated_at is not null as is_rotated from auth_sessions",
      );
      expect(sessions).toStrictEqual([
        {
          refresh_token_hash: sha256(tokenValue(asRequestCookie(newRt!))),
          previous_refresh_token_hash: sha256(tokenValue(rt)),
          is_rotated: true,
        },
      ]);
    });

    it("keeps the login: the new access token has the same sid", async () => {
      const { sid, rt } = await loggedInWithRefresh();

      const res = await refresh(rt).expect(204);

      const before = jwtPayload(cookieValue(sid));
      const after = jwtPayload(cookieValue(sessionCookieOf(res)!));
      expect(after.sid).toBe(before.sid);
    });

    it("rejects a reused token after the grace window and kills the whole login", async () => {
      const { rt: oldRt } = await loggedInWithRefresh();
      const rotated = await refresh(oldRt).expect(204);
      const newRt = asRequestCookie(refreshCookieOf(rotated)!);
      await rotatedLongAgo();

      const reuse = await refresh(oldRt).expect(401);

      expectCookiesCleared(reuse);
      // The thief and the owner are indistinguishable: the new token dies too.
      await refresh(newRt).expect(401);
      const sessions = await db().execute<{ revoked_at: Date | null }[]>(
        "select revoked_at from auth_sessions",
      );
      expect(sessions[0].revoked_at).not.toBeNull();
    });

    it("gives a token reused within the grace window only an access token, and the winner's refresh token keeps working", async () => {
      const { rt: oldRt } = await loggedInWithRefresh();
      const winner = await refresh(oldRt).expect(204);
      const winnerRt = asRequestCookie(refreshCookieOf(winner)!);

      const second = await refresh(oldRt).expect(204);

      expect(refreshCookieOf(second)).toBeUndefined();
      const secondSid = asRequestCookie(sessionCookieOf(second)!);
      await http().get("/api/auth/me").set("Cookie", secondSid).expect(200);
      await refresh(winnerRt).expect(204);
    });

    // Whether the second request loses the compare-and-set or finds the token
    // already rotated depends on timing; either way it gets no new rt.
    it("rotates once when two refreshes with the same token run in parallel", async () => {
      const { rt } = await loggedInWithRefresh();

      const responses = await Promise.all([refresh(rt), refresh(rt)]);

      expect(responses.map((res) => res.status)).toStrictEqual([204, 204]);
      const newRts = responses
        .map(refreshCookieOf)
        .filter((cookie) => cookie !== undefined);
      expect(newRts).toHaveLength(1);
      await refresh(asRequestCookie(newRts[0])).expect(204);
    });

    // The trade-off of storing one previous hash: an older token is simply
    // unknown, so it is rejected without revoking the session.
    it("rejects a token two rotations old without revoking the login", async () => {
      const { rt: firstRt } = await loggedInWithRefresh();
      const second = await refresh(firstRt).expect(204);
      const secondRt = asRequestCookie(refreshCookieOf(second)!);
      const third = await refresh(secondRt).expect(204);
      const thirdRt = asRequestCookie(refreshCookieOf(third)!);

      await refresh(firstRt).expect(401);

      await refresh(thirdRt).expect(204);
    });

    it("rejects the token of a logged-out session", async () => {
      const { sid, rt } = await loggedInWithRefresh();
      await http().post("/api/auth/logout").set("Cookie", sid).expect(204);

      const res = await refresh(rt).expect(401);

      expectCookiesCleared(res);
    });

    it("rejects an expired token", async () => {
      const { rt } = await loggedInWithRefresh();
      await db().execute(
        "update auth_sessions set expires_at = now() - interval '1 second'",
      );

      await refresh(rt).expect(401);
    });

    it.each([
      ["no refresh cookie", undefined],
      ["an unknown token", "rt=never-issued"],
    ])("rejects %s with 401 and clears both cookies", async (_case, cookie) => {
      const res = await refresh(cookie).expect(401);

      expectCookiesCleared(res);
    });

    // The race above is not deterministic over HTTP: check the SQL directly.
    it("rotateRefreshToken rotates only while the used hash is still current", async () => {
      const { rt } = await loggedInWithRefresh();
      const [{ id }] = await db().execute<{ id: string }[]>(
        "select id from auth_sessions",
      );
      const sessions = orm.em.fork().getRepository(AuthSession);
      const usedHash = sha256(tokenValue(rt));
      const rotation = (refreshTokenHash: string) => ({
        refreshTokenHash,
        rotatedAt: new Date(),
        expiresAt: new Date(Date.now() + 86_400_000),
        ip: null,
        userAgent: null,
      });

      await expect(
        sessions.rotateRefreshToken(id, usedHash, rotation("first")),
      ).resolves.toBe(true);
      await expect(
        sessions.rotateRefreshToken(id, usedHash, rotation("second")),
      ).resolves.toBe(false);

      const rows = await db().execute<{ refresh_token_hash: string }[]>(
        "select refresh_token_hash from auth_sessions",
      );
      expect(rows).toStrictEqual([{ refresh_token_hash: "first" }]);
    });
  });

  describe("logout", () => {
    it("clears both cookies", async () => {
      const cookie = await loggedIn();

      const res = await http()
        .post("/api/auth/logout")
        .set("Cookie", cookie)
        .expect(204);

      expect(sessionCookieOf(res)).toMatch(/^sid=;.*Expires=Thu, 01 Jan 1970/);
      expect(refreshCookieOf(res)).toMatch(/^rt=;.*Expires=Thu, 01 Jan 1970/);
    });

    // The trade-off of a stateless access token: logout revokes the login
    // (its refresh tokens), but a copied access token works until `exp`.
    it("does not invalidate a copy of the token taken before logout", async () => {
      const cookie = await loggedIn();

      await http().post("/api/auth/logout").set("Cookie", cookie).expect(204);

      await http().get("/api/auth/me").set("Cookie", cookie).expect(200);
    });

    it("requires a session", async () => {
      await http().post("/api/auth/logout").expect(401);
    });
  });
});
