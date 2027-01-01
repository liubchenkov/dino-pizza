import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";

const nominatimFound = {
  address: { city: "Warszawa", road: "Marszałkowska", house_number: "28" },
};

describe("Geocoding (e2e)", () => {
  let app: INestApplication<App>;
  let orm: MikroORM;
  const fetchMock = vi.fn<typeof fetch>();

  beforeAll(async () => {
    vi.stubGlobal("fetch", fetchMock);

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
    vi.unstubAllGlobals();
  });

  beforeEach(async () => {
    await orm.schema.clear();
    fetchMock.mockReset();
  });

  const http = () => request(app.getHttpServer());

  const loggedIn = async (): Promise<string> => {
    const credentials = { email: "alice@mail.com", password: "password123" };
    await http()
      .post("/api/auth/register")
      .send({ ...credentials, firstName: "Alice" })
      .expect(201);
    const res = await http()
      .post("/api/auth/login")
      .send(credentials)
      .expect(200);
    const setCookie = res.headers["set-cookie"] as unknown as string[];

    return setCookie.find((cookie) => cookie.startsWith("sid="))!.split(";")[0];
  };

  describe("GET /api/geocoding/reverse", () => {
    it("returns the address found at the point", async () => {
      fetchMock.mockResolvedValue(
        new Response(JSON.stringify(nominatimFound), { status: 200 }),
      );
      const cookie = await loggedIn();

      const res = await http()
        .get("/api/geocoding/reverse")
        .query({ latitude: "52.2297", longitude: "21.0122" })
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body).toStrictEqual({
        address: { city: "Warszawa", street: "Marszałkowska", house: "28" },
      });
      expect((fetchMock.mock.calls[0][0] as URL).href).toContain(
        "lat=52.2297&lon=21.0122",
      );
    });

    it("returns a null address when there is no house", async () => {
      fetchMock.mockResolvedValue(
        new Response(JSON.stringify({ error: "Unable to geocode" }), {
          status: 200,
        }),
      );
      const cookie = await loggedIn();

      const res = await http()
        .get("/api/geocoding/reverse")
        .query({ latitude: "0.5", longitude: "-30.5" })
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body).toStrictEqual({ address: null });
    });

    it.each([
      ["a latitude out of range", { latitude: "91", longitude: "21" }],
      ["a missing longitude", { latitude: "52" }],
      ["a non-numeric latitude", { latitude: "north", longitude: "21" }],
    ])("rejects %s with 400", async (_case, query) => {
      const cookie = await loggedIn();

      await http()
        .get("/api/geocoding/reverse")
        .query(query)
        .set("Cookie", cookie)
        .expect(400);
      expect(fetchMock).not.toHaveBeenCalled();
    });

    it("returns 401 for a guest", async () => {
      await http()
        .get("/api/geocoding/reverse")
        .query({ latitude: "52.2297", longitude: "21.0122" })
        .expect(401);
      expect(fetchMock).not.toHaveBeenCalled();
    });
  });
});
