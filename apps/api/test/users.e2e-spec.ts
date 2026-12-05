import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";

const fullAddress = {
  city: "Warszawa",
  street: "Marszałkowska",
  house: "28",
  latitude: 52.2297,
  longitude: 21.0122,
  entrance: "2",
  doorCode: "1234",
  floor: "5",
  apartment: "12",
  courierComment: "Call me",
};

describe("Users (e2e)", () => {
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

  const loggedIn = async (): Promise<string> => {
    const credentials = { email: "alice@mail.com", password: "password123" };
    await http()
      .post("/api/auth/register")
      .send({ ...credentials, firstname: "Alice" })
      .expect(201);
    const res = await http()
      .post("/api/auth/login")
      .send(credentials)
      .expect(200);
    const setCookie = res.headers["set-cookie"] as unknown as string[];

    return setCookie.find((cookie) => cookie.startsWith("sid="))!.split(";")[0];
  };

  const saveAddress = (cookie: string, body: object) =>
    http().put("/api/users/me/address").set("Cookie", cookie).send(body);

  describe("PUT /api/users/me/address", () => {
    it("saves the address and returns the user with it", async () => {
      const cookie = await loggedIn();

      const res = await saveAddress(cookie, fullAddress).expect(200);

      expect(res.body).toStrictEqual({
        id: expect.any(String),
        email: "alice@mail.com",
        firstname: "Alice",
        middlename: null,
        lastname: null,
        phone: null,
        city: null,
        avatarUrl: null,
        address: fullAddress,
      });
    });

    it("keeps the address for GET /api/auth/me", async () => {
      const cookie = await loggedIn();
      await saveAddress(cookie, fullAddress).expect(200);

      const me = await http()
        .get("/api/auth/me")
        .set("Cookie", cookie)
        .expect(200);

      expect(me.body.address).toStrictEqual(fullAddress);
    });

    it("replaces the whole address and stores missing fields as null", async () => {
      const cookie = await loggedIn();
      await saveAddress(cookie, fullAddress).expect(200);

      const res = await saveAddress(cookie, {
        city: " Kraków ",
        street: "Floriańska",
        house: "3",
        latitude: 50.0614,
        longitude: 19.9366,
      }).expect(200);

      expect(res.body.address).toStrictEqual({
        city: "Kraków",
        street: "Floriańska",
        house: "3",
        latitude: 50.0614,
        longitude: 19.9366,
        entrance: null,
        doorCode: null,
        floor: null,
        apartment: null,
        courierComment: null,
      });
    });

    it("returns 400 for an invalid body and saves nothing", async () => {
      const cookie = await loggedIn();
      const invalidBodies = [
        {},
        { ...fullAddress, latitude: 91 },
        { ...fullAddress, longitude: -181 },
        { ...fullAddress, latitude: "52.2297" },
        { ...fullAddress, city: "  " },
        { ...fullAddress, house: undefined },
        { ...fullAddress, street: "x".repeat(201) },
        { ...fullAddress, doorCode: "x".repeat(21) },
        { ...fullAddress, courierComment: "x".repeat(501) },
        { ...fullAddress, postcode: "00-001" },
      ];

      for (const body of invalidBodies) {
        await saveAddress(cookie, body).expect(400);
      }

      const me = await http().get("/api/auth/me").set("Cookie", cookie);
      expect(me.body.address).toBeNull();
    });

    it("returns 401 for a guest", async () => {
      await http().put("/api/users/me/address").send(fullAddress).expect(401);
    });
  });
});
