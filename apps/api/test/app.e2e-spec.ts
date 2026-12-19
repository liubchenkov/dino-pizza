import { EntityManager } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";

describe("App (e2e)", () => {
  let app: INestApplication<App>;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleRef.createNestApplication();
    configureApp(app);
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  const http = () => request(app.getHttpServer());

  it("GET /api/health", async () => {
    const response = await http().get("/api/health").expect(200);

    expect(response.body).toStrictEqual({ status: "ok" });
  });

  it("GET /api/ready returns 200 before any other database query", async () => {
    const response = await http().get("/api/ready").expect(200);

    expect(response.body).toMatchObject({
      status: "ok",
      details: { database: { status: "up" } },
    });
  });

  it("GET /api/ready returns 503 without connection details when the database is down", async () => {
    vi.spyOn(
      app.get(EntityManager).getConnection(),
      "execute",
    ).mockRejectedValue(new Error("connect ECONNREFUSED 10.0.0.5:5432"));

    const response = await http().get("/api/ready").expect(503);

    expect(response.body).toMatchObject({
      status: "error",
      details: {
        database: { status: "down", message: "Database is unavailable" },
      },
    });
    expect(JSON.stringify(response.body)).not.toContain("10.0.0.5");
    await http().get("/api/health").expect(200);
  });
});
