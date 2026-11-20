import { UniqueConstraintViolationException } from "@mikro-orm/core";
import { ConflictException, NotFoundException } from "@nestjs/common";

import type { User } from "./user.entity.js";
import type { UserRepository } from "./user.repository.js";
import { UsersService } from "./users.service.js";

describe("UsersService", () => {
  const findOne = vi.fn();
  const create = vi.fn();
  const flush = vi.fn();
  const persist = vi.fn(() => ({ flush }));
  const service = new UsersService({
    findOne,
    create,
    persist,
  } as unknown as UserRepository);

  beforeEach(() => {
    vi.resetAllMocks();
    persist.mockImplementation(() => ({ flush }));
  });

  describe("getById", () => {
    it("returns the user", async () => {
      const user = { id: "user-1" } as User;
      findOne.mockResolvedValue(user);

      await expect(service.getById("user-1")).resolves.toBe(user);
      expect(findOne).toHaveBeenCalledWith({ id: "user-1" });
    });

    it("throws when the user does not exist", async () => {
      findOne.mockResolvedValue(null);

      await expect(service.getById("missing")).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe("findById", () => {
    it("returns the user", async () => {
      const user = { id: "user-1" } as User;
      findOne.mockResolvedValue(user);

      await expect(service.findById("user-1")).resolves.toBe(user);
      expect(findOne).toHaveBeenCalledWith({ id: "user-1" });
    });

    it("returns null when the user does not exist", async () => {
      findOne.mockResolvedValue(null);

      await expect(service.findById("missing")).resolves.toBeNull();
    });
  });

  describe("findByEmail", () => {
    it("looks up by normalized email", async () => {
      const user = { id: "user-1" } as User;
      findOne.mockResolvedValue(user);

      await expect(service.findByEmail("  Vlad@Mail.COM ")).resolves.toBe(user);
      expect(findOne).toHaveBeenCalledWith({ email: "vlad@mail.com" });
    });

    it("returns null when the user does not exist", async () => {
      findOne.mockResolvedValue(null);

      await expect(service.findByEmail("missing@mail.com")).resolves.toBeNull();
    });
  });

  describe("findByEmailWithPasswordHash", () => {
    it("looks up by normalized email and loads the lazy password hash", async () => {
      const user = { id: "user-1", passwordHash: "hash" } as User;
      findOne.mockResolvedValue(user);

      await expect(
        service.findByEmailWithPasswordHash("  Vlad@Mail.COM "),
      ).resolves.toBe(user);
      expect(findOne).toHaveBeenCalledWith(
        { email: "vlad@mail.com" },
        { populate: ["passwordHash"] },
      );
    });

    it("returns null when the user does not exist", async () => {
      findOne.mockResolvedValue(null);

      await expect(
        service.findByEmailWithPasswordHash("missing@mail.com"),
      ).resolves.toBeNull();
    });
  });

  describe("create", () => {
    it("normalizes input, saves and returns the user", async () => {
      const user = { id: "user-1" } as User;
      create.mockReturnValue(user);

      await expect(
        service.create({
          email: " Vlad@Mail.com ",
          passwordHash: "hash",
          firstname: "  Vlad ",
        }),
      ).resolves.toBe(user);

      expect(create).toHaveBeenCalledWith({
        email: "vlad@mail.com",
        passwordHash: "hash",
        firstname: "Vlad",
      });
      expect(persist).toHaveBeenCalledWith(user);
      expect(flush).toHaveBeenCalledOnce();
    });

    it("turns a unique email violation (concurrent sign-up) into 409", async () => {
      create.mockReturnValue({ id: "user-1" } as User);
      flush.mockRejectedValue(
        new UniqueConstraintViolationException(new Error("duplicate key")),
      );

      await expect(
        service.create({
          email: "vlad@mail.com",
          passwordHash: "hash",
          firstname: "Vlad",
        }),
      ).rejects.toThrow(ConflictException);
    });

    it("rethrows other database errors", async () => {
      const dbError = new Error("connection lost");
      create.mockReturnValue({ id: "user-1" } as User);
      flush.mockRejectedValue(dbError);

      await expect(
        service.create({
          email: "vlad@mail.com",
          passwordHash: "hash",
          firstname: "Vlad",
        }),
      ).rejects.toBe(dbError);
    });
  });
});
