import { PasswordService } from "./password.service.js";

describe("PasswordService", () => {
  const service = new PasswordService();

  it("verifies the correct password", async () => {
    const passwordHash = await service.hash("correct horse");

    await expect(service.verify(passwordHash, "correct horse")).resolves.toBe(
      true,
    );
  });

  it("rejects a wrong password", async () => {
    const passwordHash = await service.hash("correct horse");

    await expect(service.verify(passwordHash, "wrong horse")).resolves.toBe(
      false,
    );
  });

  it("uses argon2id and never returns the plain password", async () => {
    const passwordHash = await service.hash("correct horse");

    expect(passwordHash).toMatch(/^\$argon2id\$/);
    expect(passwordHash).not.toContain("correct horse");
  });

  it("salts every hash: the same password gives different hashes", async () => {
    const [first, second] = await Promise.all([
      service.hash("correct horse"),
      service.hash("correct horse"),
    ]);

    expect(first).not.toBe(second);
  });
});
