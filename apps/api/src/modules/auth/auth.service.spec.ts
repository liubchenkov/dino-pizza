import type { EntityManager } from "@mikro-orm/postgresql";
import { ConflictException, UnauthorizedException } from "@nestjs/common";

import type { UserResponseDto } from "@/modules/users/dto/user-response.dto.js";
import type { User } from "@/modules/users/user.entity.js";
import { UserMapper } from "@/modules/users/user.mapper.js";
import type { UsersService } from "@/modules/users/users.service.js";

import { AuthService } from "./auth.service.js";
import type { SessionMeta } from "./auth.types.js";
import type { LoginDto } from "./dto/login.dto.js";
import type { RegisterDto } from "./dto/register.dto.js";
import type { JwtStrategy } from "./jwt/jwt.strategy.js";
import type { PasswordService } from "./password/password.service.js";

describe("AuthService", () => {
  const findByEmail = vi.fn();
  const findById = vi.fn();
  const findByEmailWithPasswordHash = vi.fn();
  const create = vi.fn();
  const hash = vi.fn();
  const verify = vi.fn();
  const createSession = vi.fn();
  const revoke = vi.fn();
  const refresh = vi.fn();
  const transactional = vi.fn();

  const service = new AuthService(
    {
      findByEmail,
      findById,
      findByEmailWithPasswordHash,
      create,
    } as unknown as UsersService,
    { hash, verify } as unknown as PasswordService,
    { createSession, revoke, refresh } as unknown as JwtStrategy,
    { transactional } as unknown as EntityManager,
  );

  const toResponse = vi.spyOn(UserMapper, "toResponse");

  const dto: RegisterDto = {
    email: "vlad@mail.com",
    password: "supersecret",
    firstname: "Vlad",
  };

  beforeEach(() => {
    vi.resetAllMocks();
    transactional.mockImplementation((cb: () => unknown) => cb());
    toResponse.mockReturnValue({} as UserResponseDto);
  });

  describe("register", () => {
    it("throws 409 and does not hash or create when the email is taken", async () => {
      findByEmail.mockResolvedValue({ id: "existing-user" } as User);

      const result = service.register(dto);

      await expect(result).rejects.toThrow(ConflictException);
      expect(hash).not.toHaveBeenCalled();
      expect(create).not.toHaveBeenCalled();
    });

    it("returns the mapped user on success", async () => {
      const user = { id: "user-1" } as User;
      const response = { id: "user-1" } as UserResponseDto;

      findByEmail.mockResolvedValue(null);
      hash.mockResolvedValue("fake-hash");
      create.mockResolvedValue(user);
      toResponse.mockReturnValue(response);

      const result = await service.register(dto);

      expect(toResponse).toHaveBeenCalledWith(user);
      expect(result).toBe(response);
    });

    it("passes the hash, not the plain password, to create", async () => {
      findByEmail.mockResolvedValue(null);
      hash.mockResolvedValue("hashed-password");

      await service.register(dto);

      expect(hash).toHaveBeenCalledWith(dto.password);
      expect(create).toHaveBeenCalledWith({
        email: dto.email,
        passwordHash: "hashed-password",
        firstname: dto.firstname,
      });
    });

    it("propagates 409 when create loses a concurrent sign-up race", async () => {
      findByEmail.mockResolvedValue(null);
      hash.mockResolvedValue("hashed-password");
      create.mockRejectedValue(
        new ConflictException("Email already registered"),
      );

      await expect(service.register(dto)).rejects.toThrow(ConflictException);
    });
  });

  describe("login", () => {
    const loginDto: LoginDto = {
      email: "vlad@mail.com",
      password: "supersecret",
    };
    const meta: SessionMeta = { userAgent: "vitest", ip: "127.0.0.1" };
    const userWithHash = { id: "user-1", passwordHash: "stored-hash" } as User;

    it.each([
      {
        reason: "the user does not exist",
        arrange: () => findByEmailWithPasswordHash.mockResolvedValue(null),
      },
      {
        reason: "the user has no password",
        arrange: () =>
          findByEmailWithPasswordHash.mockResolvedValue({
            id: "user-1",
            passwordHash: null,
          } as User),
      },
      {
        reason: "the password is wrong",
        arrange: () => {
          findByEmailWithPasswordHash.mockResolvedValue(userWithHash);
          verify.mockResolvedValue(false);
        },
      },
    ])(
      "rejects with the same 401 and creates no session when $reason",
      async ({ arrange }) => {
        arrange();

        const result = service.login(loginDto, meta);

        await expect(result).rejects.toThrow(UnauthorizedException);
        await expect(result).rejects.toThrow("Email or password is wrong");
        expect(createSession).not.toHaveBeenCalled();
      },
    );

    it("checks the password against the stored hash", async () => {
      findByEmailWithPasswordHash.mockResolvedValue(userWithHash);
      verify.mockResolvedValue(false);

      await service.login(loginDto, meta).catch(() => undefined);

      expect(findByEmailWithPasswordHash).toHaveBeenCalledWith(loginDto.email);
      expect(verify).toHaveBeenCalledWith("stored-hash", loginDto.password);
    });

    it.each([
      { reason: "the user does not exist", found: null },
      {
        reason: "the user has no password",
        found: { id: "user-1", passwordHash: null } as User,
      },
    ])("does not run the password check when $reason", async ({ found }) => {
      findByEmailWithPasswordHash.mockResolvedValue(found);

      await service.login(loginDto, meta).catch(() => undefined);

      expect(verify).not.toHaveBeenCalled();
    });

    it("creates a session and returns the mapped user with the tokens", async () => {
      const response = { id: "user-1" } as UserResponseDto;
      const tokens = {
        access: {
          token: "access-token",
          expiresAt: new Date("2026-02-01T00:15:00Z"),
        },
        refresh: {
          token: "refresh-token",
          expiresAt: new Date("2026-03-03T00:00:00Z"),
        },
      };

      findByEmailWithPasswordHash.mockResolvedValue(userWithHash);
      verify.mockResolvedValue(true);
      createSession.mockResolvedValue(tokens);
      toResponse.mockReturnValue(response);

      const result = await service.login(loginDto, meta);

      expect(createSession).toHaveBeenCalledWith("user-1", meta);
      expect(toResponse).toHaveBeenCalledWith(userWithHash);
      expect(result).toStrictEqual({ user: response, tokens });
    });
  });

  describe("me", () => {
    it("returns the mapped user of the session", async () => {
      const user = { id: "user-1" } as User;
      const response = { id: "user-1" } as UserResponseDto;

      findById.mockResolvedValue(user);
      toResponse.mockReturnValue(response);

      const result = await service.me("user-1");

      expect(findById).toHaveBeenCalledWith("user-1");
      expect(toResponse).toHaveBeenCalledWith(user);
      expect(result).toBe(response);
    });

    // The session is alive but its user was deleted: the identity is gone,
    // so this is 401, not 404.
    it("throws 401 when the user no longer exists", async () => {
      findById.mockResolvedValue(null);

      await expect(service.me("deleted-user")).rejects.toThrow(
        UnauthorizedException,
      );
      expect(toResponse).not.toHaveBeenCalled();
    });
  });

  describe("refresh", () => {
    const meta: SessionMeta = { userAgent: "vitest", ip: "127.0.0.1" };

    it("returns the rotated tokens", async () => {
      const tokens = {
        access: { token: "access", expiresAt: new Date() },
        refresh: { token: "refresh", expiresAt: new Date() },
      };
      refresh.mockResolvedValue(tokens);

      const result = await service.refresh("refresh-token", meta);

      expect(refresh).toHaveBeenCalledExactlyOnceWith("refresh-token", meta);
      expect(result).toBe(tokens);
    });

    it("rotates only inside the transaction callback", async () => {
      transactional.mockImplementation(async () => null);

      await service.refresh("refresh-token", meta);

      expect(transactional).toHaveBeenCalledOnce();
      expect(refresh).not.toHaveBeenCalled();
    });

    // A throw would roll back the session revoked on token reuse.
    it("returns null instead of throwing when the token is rejected", async () => {
      refresh.mockResolvedValue(null);

      await expect(service.refresh("refresh-token", meta)).resolves.toBeNull();
    });
  });

  describe("logout", () => {
    it("revokes exactly the given session", async () => {
      await service.logout("session-1");

      expect(revoke).toHaveBeenCalledExactlyOnceWith("session-1");
    });
  });
});
