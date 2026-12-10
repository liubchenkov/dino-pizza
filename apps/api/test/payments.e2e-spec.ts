import { MikroORM } from "@mikro-orm/postgresql";
import type { INestApplication } from "@nestjs/common";
import { Test } from "@nestjs/testing";
import Stripe from "stripe";
import request from "supertest";
import type { App } from "supertest/types.js";

import { AppModule } from "@/app.module.js";
import { configureApp } from "@/app.setup.js";
import { PaymentCustomer } from "@/modules/payments/payment-customer.entity.js";

const sessionCookieOf = (res: request.Response): string => {
  const header = res.headers["set-cookie"] as unknown as string[];
  return header.find((cookie) => cookie.startsWith("sid="))!.split(";")[0];
};

describe("Payments (e2e)", () => {
  let app: INestApplication<App>;
  let orm: MikroORM;

  const stripe = {
    customers: {
      listPaymentMethods: vi.fn(async () => ({
        data: [
          {
            id: "pm_new",
            card: {
              brand: "visa",
              last4: "4242",
              exp_month: 12,
              exp_year: 2030,
              fingerprint: "fp_1",
              country: "PL",
            },
          },
          {
            id: "pm_old",
            card: {
              brand: "visa",
              last4: "4242",
              exp_month: 12,
              exp_year: 2030,
              fingerprint: "fp_1",
              country: "PL",
            },
          },
        ],
      })),
    },
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    })
      .overrideProvider(Stripe)
      .useValue(stripe)
      .compile();

    app = moduleRef.createNestApplication({ rawBody: true });
    configureApp(app);
    await app.init();

    orm = app.get(MikroORM);
  });

  afterAll(async () => {
    await app.close();
  });

  beforeEach(async () => {
    await orm.schema.clear();
    vi.clearAllMocks();
  });

  const http = () => request(app.getHttpServer());

  const registered = async (): Promise<{ cookie: string; userId: string }> => {
    const credentials = { email: "alice@mail.com", password: "password123" };
    await http()
      .post("/api/auth/register")
      .send({ ...credentials, firstname: "Alice" })
      .expect(201);
    const res = await http()
      .post("/api/auth/login")
      .send(credentials)
      .expect(200);

    return { cookie: sessionCookieOf(res), userId: res.body.id };
  };

  const storeCustomer = async (userId: string) => {
    const em = orm.em.fork();
    em.create(PaymentCustomer, { user: userId, stripeCustomerId: "cus_test" });
    await em.flush();
  };

  describe("GET /api/payments/cards", () => {
    it("rejects a guest", async () => {
      await http().get("/api/payments/cards").expect(401);
    });

    it("returns an empty list for a user without a Stripe customer", async () => {
      const { cookie } = await registered();

      const res = await http()
        .get("/api/payments/cards")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body).toStrictEqual([]);
      expect(stripe.customers.listPaymentMethods).not.toHaveBeenCalled();
    });

    it("returns the customer's saved cards, one per card", async () => {
      const { cookie, userId } = await registered();
      await storeCustomer(userId);

      const res = await http()
        .get("/api/payments/cards")
        .set("Cookie", cookie)
        .expect(200);

      expect(res.body).toStrictEqual([
        {
          id: "pm_new",
          brand: "visa",
          last4: "4242",
          expMonth: 12,
          expYear: 2030,
        },
      ]);
      expect(stripe.customers.listPaymentMethods).toHaveBeenCalledWith(
        "cus_test",
        { type: "card", limit: 100 },
      );
    });
  });
});
