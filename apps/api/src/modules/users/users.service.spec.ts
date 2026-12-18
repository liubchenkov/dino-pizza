import { UniqueConstraintViolationException } from "@mikro-orm/core";
import { ConflictException, NotFoundException } from "@nestjs/common";

import type { SaveAddressDto } from "./dto/save-address.dto.js";
import type { UserResponseDto } from "./dto/user-response.dto.js";
import { SavedAddress } from "./saved-address.embeddable.js";
import type { User } from "./user.entity.js";
import { UserMapper } from "./user.mapper.js";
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
  const toResponse = vi.spyOn(UserMapper, "toResponse");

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

  describe("updateProfile", () => {
    it("updates the profile, saves and returns the response", async () => {
      const user = {
        id: "user-1",
        firstname: "Alice",
        email: "alice@mail.com",
        phone: null,
      } as User;
      const response = { id: "user-1" } as UserResponseDto;
      findOne.mockResolvedValue(user);
      toResponse.mockReturnValue(response);

      await expect(
        service.updateProfile("user-1", {
          firstname: "Bob",
          email: " Bob@Mail.COM ",
          phone: "+7 913 123 45 67",
        }),
      ).resolves.toBe(response);

      expect(findOne).toHaveBeenCalledWith({ id: "user-1" });
      expect(user).toMatchObject({
        firstname: "Bob",
        email: "bob@mail.com",
        phone: "+7 913 123 45 67",
      });
      expect(persist).toHaveBeenCalledWith(user);
      expect(flush).toHaveBeenCalledOnce();
      expect(toResponse).toHaveBeenCalledWith(user);
    });

    it("clears the phone when it is missing", async () => {
      const user = { id: "user-1", phone: "+7 913 123 45 67" } as User;
      findOne.mockResolvedValue(user);
      toResponse.mockReturnValue({ id: "user-1" } as UserResponseDto);

      await service.updateProfile("user-1", {
        firstname: "Alice",
        email: "alice@mail.com",
      });

      expect(user.phone).toBeNull();
    });

    it("turns a taken email into 409", async () => {
      findOne.mockResolvedValue({ id: "user-1" } as User);
      flush.mockRejectedValue(
        new UniqueConstraintViolationException(new Error("duplicate key")),
      );

      await expect(
        service.updateProfile("user-1", {
          firstname: "Alice",
          email: "taken@mail.com",
        }),
      ).rejects.toThrow(ConflictException);
    });

    it("rethrows other database errors", async () => {
      const dbError = new Error("connection lost");
      findOne.mockResolvedValue({ id: "user-1" } as User);
      flush.mockRejectedValue(dbError);

      await expect(
        service.updateProfile("user-1", {
          firstname: "Alice",
          email: "alice@mail.com",
        }),
      ).rejects.toBe(dbError);
    });

    it("throws and saves nothing when the user does not exist", async () => {
      findOne.mockResolvedValue(null);

      await expect(
        service.updateProfile("missing", {
          firstname: "Alice",
          email: "alice@mail.com",
        }),
      ).rejects.toThrow(NotFoundException);
      expect(flush).not.toHaveBeenCalled();
    });
  });

  describe("saveAddress", () => {
    const dto: SaveAddressDto = {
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

    it("replaces the user's address, saves and returns the response", async () => {
      const user = { id: "user-1", address: null } as User;
      const response = { id: "user-1" } as UserResponseDto;
      findOne.mockResolvedValue(user);
      toResponse.mockReturnValue(response);

      await expect(service.saveAddress("user-1", dto)).resolves.toBe(response);

      expect(findOne).toHaveBeenCalledWith({ id: "user-1" });
      expect(user.address).toStrictEqual(
        Object.assign(new SavedAddress(), dto),
      );
      expect(persist).toHaveBeenCalledWith(user);
      expect(flush).toHaveBeenCalledOnce();
      expect(toResponse).toHaveBeenCalledWith(user);
    });

    it("stores missing optional fields as null", async () => {
      const user = { id: "user-1", address: null } as User;
      findOne.mockResolvedValue(user);
      toResponse.mockReturnValue({ id: "user-1" } as UserResponseDto);

      await service.saveAddress("user-1", {
        city: "Warszawa",
        street: "Marszałkowska",
        house: "28",
        latitude: 52.2297,
        longitude: 21.0122,
      });

      expect(user.address).toStrictEqual(
        Object.assign(new SavedAddress(), {
          city: "Warszawa",
          street: "Marszałkowska",
          house: "28",
          latitude: 52.2297,
          longitude: 21.0122,
          entrance: null,
          doorCode: null,
          floor: null,
          apartment: null,
          courierComment: null,
        }),
      );
    });

    it("throws and saves nothing when the user does not exist", async () => {
      findOne.mockResolvedValue(null);

      await expect(service.saveAddress("missing", dto)).rejects.toThrow(
        NotFoundException,
      );
      expect(flush).not.toHaveBeenCalled();
    });
  });
});
