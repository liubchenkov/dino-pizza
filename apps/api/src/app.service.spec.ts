import { AppService } from "./app.service.js";

describe("AppService", () => {
  const service = new AppService();

  describe("getHealth", () => {
    it("reports ok", () => {
      expect(service.getHealth()).toStrictEqual({ status: "ok" });
    });
  });
});
