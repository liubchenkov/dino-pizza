import { Logger } from "@nestjs/common";
import type { ConfigService } from "@nestjs/config";
import { JwtService } from "@nestjs/jwt";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import type { SessionMeta } from "../auth.types.js";
import type { AuthSession } from "../sessions/auth-session.entity.js";
import type { AuthSessionRepository } from "../sessions/auth-session.repository.js";
import type { RefreshToken } from "../sessions/refresh-token.entity.js";
import { hashToken } from "./jwt.helpers.js";
import { JwtStrategy } from "./jwt.strategy.js";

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

describe("JwtStrategy", () => {
  const create = vi.fn();
  const flush = vi.fn();
  const findOne = vi.fn();
  const createRefreshToken = vi.fn();
  const findRefreshTokenByHash = vi.fn();
  const markRefreshTokenUsed = vi.fn();

  const warn = vi.spyOn(Logger.prototype, "warn");

  const jwt = createJwtService();
  const strategy = new JwtStrategy(
    jwt,
    {
      get: (key: keyof EnvironmentVariables) => env[key],
    } as unknown as ConfigService<EnvironmentVariables, true>,
    {
      create,
      flush,
      findOne,
      createRefreshToken,
      findRefreshTokenByHash,
      markRefreshTokenUsed,
    } as unknown as AuthSessionRepository,
  );

  const meta: SessionMeta = { ip: "10.0.0.1", userAgent: "vitest" };

  // A session that is valid at NOW.
  const sessionOf = (overrides: Partial<AuthSession> = {}) =>
    ({
      id: "session-1",
      user: { id: "user-1" },
      ip: "127.0.0.1",
      userAgent: "old-agent",
      lastUsedAt: at(-DAY_MS),
      expiresAt: at(29 * DAY_MS),
      revokedAt: null,
      ...overrides,
    }) as unknown as AuthSession;

  // A stored refresh token, as findRefreshTokenByHash returns it
  // (session populated).
  const storedTokenOf = (
    session: AuthSession,
    overrides: Partial<RefreshToken> = {},
  ) =>
    ({
      id: "refresh-token-1",
      session: { getEntity: () => session },
      expiresAt: at(29 * DAY_MS),
      usedAt: null,
      ...overrides,
    }) as unknown as RefreshToken;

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
    it("creates a session row and issues an access token pointing to it", async () => {
      const session = sessionOf();
      create.mockReturnValue(session);

      const { access } = await strategy.createSession("user-1", meta);

      expect(create).toHaveBeenCalledWith({
        user: "user-1",
        ...meta,
        expiresAt: at(30 * DAY_MS),
      });
      const payload = await jwt.verifyAsync<Record<string, unknown>>(
        access.token,
      );
      expect(payload).toMatchObject({ sub: "user-1", sid: "session-1" });
      expect(access.expiresAt).toStrictEqual(at(15 * MINUTE_MS));
    });

    it("stores only the hash of the refresh token", async () => {
      const session = sessionOf();
      create.mockReturnValue(session);

      const { refresh } = await strategy.createSession("user-1", meta);

      expect(createRefreshToken).toHaveBeenCalledWith({
        session,
        tokenHash: hashToken(refresh.token),
        expiresAt: at(30 * DAY_MS),
      });
      expect(refresh.expiresAt).toStrictEqual(at(30 * DAY_MS));
    });

    it("issues no tokens when saving the session fails", async () => {
      create.mockReturnValue(sessionOf());
      flush.mockRejectedValue(new Error("db down"));

      await expect(strategy.createSession("user-1", meta)).rejects.toThrow(
        "db down",
      );
    });
  });

  describe("authenticate", () => {
    it("returns the user and the session of a valid token", async () => {
      const token = await jwt.signAsync({
        sub: "user-1",
        sid: "session-1",
        jti: "token-1",
      });

      await expect(strategy.authenticate(token)).resolves.toStrictEqual({
        userId: "user-1",
        sessionId: "session-1",
      });
    });

    it("rejects a token signed with another secret", async () => {
      const token = await createJwtService(`other-${SECRET}`).signAsync({
        sub: "user-1",
        sid: "session-1",
        jti: "token-1",
      });

      await expect(strategy.authenticate(token)).resolves.toBeNull();
    });

    it("rejects an expired token", async () => {
      const token = await jwt.signAsync({
        sub: "user-1",
        sid: "session-1",
        jti: "token-1",
      });
      vi.setSystemTime(at(16 * MINUTE_MS));

      await expect(strategy.authenticate(token)).resolves.toBeNull();
    });

    it("rejects a garbage string", async () => {
      await expect(strategy.authenticate("not-a-jwt")).resolves.toBeNull();
    });

    it.each([
      ["sub", { sid: "session-1", jti: "token-1" }],
      ["sid", { sub: "user-1", jti: "token-1" }],
      ["jti", { sub: "user-1", sid: "session-1" }],
    ])("rejects a signed token without %s", async (_claim, payload) => {
      const token = await jwt.signAsync(payload);

      await expect(strategy.authenticate(token)).resolves.toBeNull();
    });
  });

  describe("refresh", () => {
    it("looks the token up by its hash", async () => {
      findRefreshTokenByHash.mockResolvedValue(null);

      await strategy.refresh("raw-token", meta);

      expect(findRefreshTokenByHash).toHaveBeenCalledWith(
        hashToken("raw-token"),
      );
    });

    it("returns null for an unknown token", async () => {
      findRefreshTokenByHash.mockResolvedValue(null);

      await expect(strategy.refresh("raw-token", meta)).resolves.toBeNull();
      expect(markRefreshTokenUsed).not.toHaveBeenCalled();
    });

    it.each([
      {
        reason: "the session is revoked",
        session: { revokedAt: at(-MINUTE_MS) },
        token: {},
      },
      {
        reason: "the session is expired",
        session: { expiresAt: at(-1) },
        token: {},
      },
      {
        reason: "the token is expired",
        session: {},
        token: { expiresAt: at(-1) },
      },
    ])(
      "returns null and does not use the token when $reason",
      async ({ session, token }) => {
        findRefreshTokenByHash.mockResolvedValue(
          storedTokenOf(sessionOf(session), token),
        );

        await expect(strategy.refresh("raw-token", meta)).resolves.toBeNull();
        expect(markRefreshTokenUsed).not.toHaveBeenCalled();
        expect(createRefreshToken).not.toHaveBeenCalled();
      },
    );

    it("rotates: marks the token used and issues a new pair for the same session", async () => {
      const session = sessionOf();
      findRefreshTokenByHash.mockResolvedValue(storedTokenOf(session));
      markRefreshTokenUsed.mockResolvedValue(true);

      const tokens = await strategy.refresh("raw-token", meta);

      expect(markRefreshTokenUsed).toHaveBeenCalledWith("refresh-token-1");
      expect(tokens).not.toBeNull();
      expect(tokens!.refresh.token).not.toBe("raw-token");
      expect(createRefreshToken).toHaveBeenCalledWith({
        session,
        tokenHash: hashToken(tokens!.refresh.token),
        expiresAt: at(30 * DAY_MS),
      });
      const payload = await jwt.verifyAsync<Record<string, unknown>>(
        tokens!.access.token,
      );
      expect(payload).toMatchObject({ sub: "user-1", sid: "session-1" });
      expect(flush).toHaveBeenCalled();
    });

    it("slides the session and records the new request meta", async () => {
      const session = sessionOf();
      findRefreshTokenByHash.mockResolvedValue(storedTokenOf(session));
      markRefreshTokenUsed.mockResolvedValue(true);

      await strategy.refresh("raw-token", meta);

      expect(session).toMatchObject({
        lastUsedAt: NOW,
        expiresAt: at(30 * DAY_MS),
        ip: "10.0.0.1",
        userAgent: "vitest",
        revokedAt: null,
      });
    });

    it("returns null without revoking when the token was used within the grace window", async () => {
      const session = sessionOf();
      findRefreshTokenByHash.mockResolvedValue(
        storedTokenOf(session, { usedAt: at(-5_000) }),
      );
      markRefreshTokenUsed.mockResolvedValue(false);

      await expect(strategy.refresh("raw-token", meta)).resolves.toBeNull();
      expect(session.revokedAt).toBeNull();
      expect(createRefreshToken).not.toHaveBeenCalled();
    });

    it("treats a parallel request that won the race as within the grace window", async () => {
      // Loaded before the other request marked it: usedAt is still null here.
      const session = sessionOf();
      findRefreshTokenByHash.mockResolvedValue(storedTokenOf(session));
      markRefreshTokenUsed.mockResolvedValue(false);

      await expect(strategy.refresh("raw-token", meta)).resolves.toBeNull();
      expect(session.revokedAt).toBeNull();
    });

    it("revokes the whole session when a rotated token comes back after the grace window", async () => {
      const session = sessionOf();
      findRefreshTokenByHash.mockResolvedValue(
        storedTokenOf(session, { usedAt: at(-60_000) }),
      );
      markRefreshTokenUsed.mockResolvedValue(false);

      await expect(strategy.refresh("raw-token", meta)).resolves.toBeNull();
      expect(session.revokedAt).toStrictEqual(NOW);
      expect(flush).toHaveBeenCalled();
      expect(createRefreshToken).not.toHaveBeenCalled();
      expect(warn).toHaveBeenCalledWith(expect.stringContaining("session-1"));
    });
  });

  describe("revoke", () => {
    it("revokes the session", async () => {
      const session = sessionOf();
      findOne.mockResolvedValue(session);

      await strategy.revoke("session-1");

      expect(findOne).toHaveBeenCalledWith({ id: "session-1" });
      expect(session.revokedAt).toStrictEqual(NOW);
      expect(flush).toHaveBeenCalled();
    });

    it("keeps the original time of an already revoked session", async () => {
      const revokedAt = at(-DAY_MS);
      const session = sessionOf({ revokedAt });
      findOne.mockResolvedValue(session);

      await strategy.revoke("session-1");

      expect(session.revokedAt).toBe(revokedAt);
      expect(flush).not.toHaveBeenCalled();
    });

    it("does nothing for an unknown session", async () => {
      findOne.mockResolvedValue(null);

      await expect(strategy.revoke("session-1")).resolves.toBeUndefined();
      expect(flush).not.toHaveBeenCalled();
    });
  });
});
