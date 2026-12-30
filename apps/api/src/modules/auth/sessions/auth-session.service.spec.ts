import type { EntityManager } from "@mikro-orm/postgresql";
import { Logger } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import type { RefreshedTokens, SessionMeta } from "../auth.types.js";
import { hashToken } from "../jwt.helpers.js";
import type { AuthSession } from "./auth-session.entity.js";
import type { AuthSessionRepository } from "./auth-session.repository.js";
import { AuthSessionService } from "./auth-session.service.js";

const SECRET = "unit-test-secret-that-is-at-least-32-chars";
const NOW = new Date("2026-11-22T12:00:00Z");
const MINUTE_MS = 60_000;
const DAY_MS = 24 * 60 * MINUTE_MS;

const env: Partial<EnvironmentVariables> = {
  JWT_ACCESS_TTL_MINUTES: 15,
  REFRESH_TTL_DAYS: 30,
};

const createJwtService = (secret = SECRET) =>
  new JwtService({
    secret,
    signOptions: { algorithm: "HS256", expiresIn: 15 * 60 },
    verifyOptions: { algorithms: ["HS256"] },
  });

const at = (offsetMs: number) => new Date(NOW.getTime() + offsetMs);

const CURRENT_HASH = hashToken("current-token");
const PREVIOUS_HASH = hashToken("previous-token");

describe("AuthSessionService", () => {
  const create = vi.fn();
  const flush = vi.fn();
  const findOne = vi.fn();
  const findByRefreshTokenHash = vi.fn();
  const rotateRefreshToken = vi.fn();

  const warn = vi.spyOn(Logger.prototype, "warn");

  const jwt = createJwtService();
  const service = new AuthSessionService(
    jwt,
    {
      get: (key: keyof EnvironmentVariables) => env[key],
    } as unknown as ConfigService<EnvironmentVariables, true>,
    { flush } as unknown as EntityManager,
    {
      create,
      findOne,
      findByRefreshTokenHash,
      rotateRefreshToken,
    } as unknown as AuthSessionRepository,
  );

  const meta: SessionMeta = { ip: "10.0.0.1", userAgent: "vitest" };

  // A session that is valid at NOW and was rotated a day ago.
  const sessionOf = (overrides: Partial<AuthSession> = {}) =>
    ({
      id: "session-1",
      user: { id: "user-1" },
      refreshTokenHash: CURRENT_HASH,
      previousRefreshTokenHash: PREVIOUS_HASH,
      rotatedAt: at(-DAY_MS),
      expiresAt: at(29 * DAY_MS),
      revokedAt: null,
      ...overrides,
    }) as unknown as AuthSession;

  const accessPayloadOf = async (tokens: RefreshedTokens | null) => {
    expect(tokens).not.toBeNull();
    return jwt.verifyAsync<Record<string, unknown>>(tokens?.access.token ?? "");
  };

  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(NOW);
    flush.mockResolvedValue(undefined);
    warn.mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("createSession", () => {
    it("creates a session with only the hash of the refresh token", async () => {
      create.mockReturnValue(sessionOf());

      const { refresh } = await service.createSession("user-1", meta);

      expect(create).toHaveBeenCalledWith({
        user: "user-1",
        ...meta,
        refreshTokenHash: hashToken(refresh.token),
        expiresAt: at(30 * DAY_MS),
      });
      expect(refresh.expiresAt).toStrictEqual(at(30 * DAY_MS));
      expect(flush).toHaveBeenCalled();
    });

    it("issues an access token pointing to the session", async () => {
      create.mockReturnValue(sessionOf());

      const { access } = await service.createSession("user-1", meta);

      const payload = await jwt.verifyAsync<Record<string, unknown>>(
        access.token,
      );
      expect(payload).toMatchObject({ sub: "user-1", sid: "session-1" });
      expect(access.expiresAt).toStrictEqual(at(15 * MINUTE_MS));
    });

    it("issues no tokens when saving the session fails", async () => {
      create.mockReturnValue(sessionOf());
      flush.mockRejectedValue(new Error("db down"));

      await expect(service.createSession("user-1", meta)).rejects.toThrow(
        "db down",
      );
    });
  });

  describe("authenticate", () => {
    it("returns the user and the session of a valid token", async () => {
      const token = await jwt.signAsync({ sub: "user-1", sid: "session-1" });

      await expect(service.authenticate(token)).resolves.toStrictEqual({
        userId: "user-1",
        sessionId: "session-1",
      });
    });

    it("rejects a token signed with another secret", async () => {
      const token = await createJwtService(`other-${SECRET}`).signAsync({
        sub: "user-1",
        sid: "session-1",
      });

      await expect(service.authenticate(token)).resolves.toBeNull();
    });

    it("rejects an expired token", async () => {
      const token = await jwt.signAsync({ sub: "user-1", sid: "session-1" });
      vi.setSystemTime(at(16 * MINUTE_MS));

      await expect(service.authenticate(token)).resolves.toBeNull();
    });

    it("rejects a garbage string", async () => {
      await expect(service.authenticate("not-a-jwt")).resolves.toBeNull();
    });

    it.each([
      ["sub", { sid: "session-1" }],
      ["sid", { sub: "user-1" }],
    ])("rejects a signed token without %s", async (_claim, payload) => {
      const token = await jwt.signAsync(payload);

      await expect(service.authenticate(token)).resolves.toBeNull();
    });
  });

  describe("refresh", () => {
    it("looks the session up by the token hash", async () => {
      findByRefreshTokenHash.mockResolvedValue(null);

      await service.refresh("current-token", meta);

      expect(findByRefreshTokenHash).toHaveBeenCalledWith(CURRENT_HASH);
    });

    it("rejects an unknown token", async () => {
      findByRefreshTokenHash.mockResolvedValue(null);

      await expect(service.refresh("current-token", meta)).resolves.toBeNull();
      expect(rotateRefreshToken).not.toHaveBeenCalled();
    });

    it.each([
      { reason: "the session is revoked", session: { revokedAt: at(-1) } },
      { reason: "the session is expired", session: { expiresAt: at(-1) } },
    ])("rejects without rotating when $reason", async ({ session }) => {
      findByRefreshTokenHash.mockResolvedValue(sessionOf(session));

      await expect(service.refresh("current-token", meta)).resolves.toBeNull();
      expect(rotateRefreshToken).not.toHaveBeenCalled();
    });

    it("rotates the current token: stores the new hash and slides the session", async () => {
      findByRefreshTokenHash.mockResolvedValue(sessionOf());
      rotateRefreshToken.mockResolvedValue(true);

      const tokens = await service.refresh("current-token", meta);

      const newToken = tokens?.refresh?.token ?? "";
      expect(newToken).toMatch(/^[\w-]{43}$/);
      expect(tokens?.refresh?.expiresAt).toStrictEqual(at(30 * DAY_MS));
      expect(rotateRefreshToken).toHaveBeenCalledExactlyOnceWith(
        "session-1",
        CURRENT_HASH,
        {
          ...meta,
          refreshTokenHash: hashToken(newToken),
          rotatedAt: NOW,
          expiresAt: at(30 * DAY_MS),
        },
      );
      await expect(accessPayloadOf(tokens)).resolves.toMatchObject({
        sub: "user-1",
        sid: "session-1",
      });
    });

    it("gives only an access token to a parallel refresh that lost the race", async () => {
      findByRefreshTokenHash.mockResolvedValue(sessionOf());
      rotateRefreshToken.mockResolvedValue(false);

      const tokens = await service.refresh("current-token", meta);

      expect(tokens?.refresh).toBeNull();
      await expect(accessPayloadOf(tokens)).resolves.toMatchObject({
        sid: "session-1",
      });
      expect(warn).not.toHaveBeenCalled();
    });

    it("gives only an access token to the previous token within the grace window", async () => {
      const session = sessionOf({ rotatedAt: at(-5_000) });
      findByRefreshTokenHash.mockResolvedValue(session);

      const tokens = await service.refresh("previous-token", meta);

      expect(tokens?.refresh).toBeNull();
      await expect(accessPayloadOf(tokens)).resolves.toMatchObject({
        sid: "session-1",
      });
      expect(rotateRefreshToken).not.toHaveBeenCalled();
      expect(session.revokedAt).toBeNull();
    });

    it("revokes the whole session when the previous token comes back after the grace window", async () => {
      const session = sessionOf({ rotatedAt: at(-10_000) });
      findByRefreshTokenHash.mockResolvedValue(session);

      await expect(service.refresh("previous-token", meta)).resolves.toBeNull();
      expect(session.revokedAt).toStrictEqual(NOW);
      expect(flush).toHaveBeenCalled();
      expect(rotateRefreshToken).not.toHaveBeenCalled();
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("session-1"));
    });
  });

  describe("revoke", () => {
    it("revokes the session", async () => {
      const session = sessionOf();
      findOne.mockResolvedValue(session);

      await service.revoke("session-1");

      expect(findOne).toHaveBeenCalledWith({ id: "session-1" });
      expect(session.revokedAt).toStrictEqual(NOW);
      expect(flush).toHaveBeenCalled();
    });

    it("keeps the original time of an already revoked session", async () => {
      const revokedAt = at(-DAY_MS);
      const session = sessionOf({ revokedAt });
      findOne.mockResolvedValue(session);

      await service.revoke("session-1");

      expect(session.revokedAt).toBe(revokedAt);
      expect(flush).not.toHaveBeenCalled();
    });

    it("does nothing for an unknown session", async () => {
      findOne.mockResolvedValue(null);

      await expect(service.revoke("session-1")).resolves.toBeUndefined();
      expect(flush).not.toHaveBeenCalled();
    });
  });
});
