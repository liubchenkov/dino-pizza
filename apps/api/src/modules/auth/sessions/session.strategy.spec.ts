import { createHash } from "node:crypto";

import type { ConfigService } from "@nestjs/config";

import type { EnvironmentVariables } from "@/config/env.validation.js";

import type { AuthSessionRepository } from "./auth-session.repository.js";
import { SessionStrategy } from "./session.strategy.js";

const NOW = new Date("2026-01-01T00:00:00Z");
const MINUTE_MS = 60 * 1000;
const HOUR_MS = 60 * MINUTE_MS;
const DAY_MS = 24 * HOUR_MS;
const TTL_DAYS = 30;

const sha256 = (value: string) =>
  createHash("sha256").update(value).digest("hex");

describe("SessionStrategy", () => {
  const findOne = vi.fn();
  const create = vi.fn();
  const flush = vi.fn();
  const persist = vi.fn(() => ({ flush }));
  const nativeUpdate = vi.fn();
  const get = vi.fn();

  const strategy = new SessionStrategy(
    {
      findOne,
      create,
      persist,
      nativeUpdate,
    } as unknown as AuthSessionRepository,
    { get } as unknown as ConfigService<EnvironmentVariables, true>,
  );

  const meta = { userAgent: "vitest", ip: "127.0.0.1" };

  const liveSession = (overrides: Record<string, unknown> = {}) => ({
    id: "session-1",
    user: { id: "user-1" },
    revokedAt: null,
    expiresAt: new Date(NOW.getTime() + 10 * DAY_MS),
    lastUsedAt: new Date(NOW.getTime() - 10 * MINUTE_MS),
    ...overrides,
  });

  beforeEach(() => {
    vi.resetAllMocks();
    vi.useFakeTimers();
    vi.setSystemTime(NOW);
    persist.mockImplementation(() => ({ flush }));
    create.mockImplementation((data: object) => ({ ...data }));
    get.mockReturnValue(TTL_DAYS);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe("createSession", () => {
    it("stores the sha256 of the returned token, not the token itself", async () => {
      const { token } = await strategy.createSession("user-1", meta);

      const saved = create.mock.calls[0][0];
      expect(saved.tokenHash).toBe(sha256(token));
      expect(saved.tokenHash).not.toBe(token);
    });

    it("sets expiresAt to now + SESSION_TTL_DAYS and returns it", async () => {
      const expected = new Date(NOW.getTime() + TTL_DAYS * DAY_MS);

      const { expiresAt } = await strategy.createSession("user-1", meta);

      expect(expiresAt).toEqual(expected);
      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({ expiresAt: expected }),
      );
      expect(get).toHaveBeenCalledWith("SESSION_TTL_DAYS", { infer: true });
    });

    it("saves the session for the user with its meta, with persist + one flush", async () => {
      await strategy.createSession("user-1", meta);

      expect(create).toHaveBeenCalledWith(
        expect.objectContaining({
          user: "user-1",
          userAgent: "vitest",
          ip: "127.0.0.1",
        }),
      );
      expect(persist).toHaveBeenCalledWith(create.mock.results[0].value);
      expect(flush).toHaveBeenCalledOnce();
    });

    it("returns a different token on every call", async () => {
      const first = await strategy.createSession("user-1", meta);
      const second = await strategy.createSession("user-1", meta);

      expect(first.token).toMatch(/^[A-Za-z0-9_-]{43}$/);
      expect(first.token).not.toBe(second.token);
    });
  });

  describe("authenticate", () => {
    it("looks the session up by the sha256 of the token", async () => {
      findOne.mockResolvedValue(null);

      await strategy.authenticate("some-token");

      expect(findOne).toHaveBeenCalledWith({ tokenHash: sha256("some-token") });
    });

    it("returns null when there is no such session", async () => {
      findOne.mockResolvedValue(null);

      await expect(strategy.authenticate("some-token")).resolves.toBeNull();
    });

    it("returns null when the session is revoked", async () => {
      findOne.mockResolvedValue(
        liveSession({ revokedAt: new Date(NOW.getTime() - HOUR_MS) }),
      );

      await expect(strategy.authenticate("some-token")).resolves.toBeNull();
    });

    it("returns null when the session has expired", async () => {
      findOne.mockResolvedValue(
        liveSession({ expiresAt: new Date(NOW.getTime() - MINUTE_MS) }),
      );

      await expect(strategy.authenticate("some-token")).resolves.toBeNull();
    });

    it("returns null when expiresAt is exactly now", async () => {
      findOne.mockResolvedValue(liveSession({ expiresAt: new Date(NOW) }));

      await expect(strategy.authenticate("some-token")).resolves.toBeNull();
    });

    it("returns userId and sessionId for a live session", async () => {
      findOne.mockResolvedValue(liveSession());

      await expect(strategy.authenticate("some-token")).resolves.toStrictEqual({
        context: { userId: "user-1", sessionId: "session-1" },
        renewedExpiresAt: null,
      });
    });
  });

  describe("sliding renewal", () => {
    it("does not write when the session was used less than an hour ago", async () => {
      const session = liveSession();
      const { expiresAt } = session;
      findOne.mockResolvedValue(session);

      const result = await strategy.authenticate("some-token");

      expect(flush).not.toHaveBeenCalled();
      expect(session.expiresAt).toBe(expiresAt);
      expect(result?.renewedExpiresAt).toBeNull();
    });

    it("moves lastUsedAt and expiresAt when the session was used an hour ago", async () => {
      const session = liveSession({
        lastUsedAt: new Date(NOW.getTime() - HOUR_MS),
      });
      findOne.mockResolvedValue(session);
      const renewedUntil = new Date(NOW.getTime() + TTL_DAYS * DAY_MS);

      const result = await strategy.authenticate("some-token");

      expect(session.lastUsedAt).toEqual(NOW);
      expect(session.expiresAt).toEqual(renewedUntil);
      expect(persist).toHaveBeenCalledWith(session);
      expect(flush).toHaveBeenCalledOnce();
      // The guard re-sets the cookie with this date, so the browser keeps
      // the cookie as long as the session lives.
      expect(result?.renewedExpiresAt).toEqual(renewedUntil);
    });
  });

  describe("revoke", () => {
    it("marks only a not yet revoked session as revoked now", async () => {
      await strategy.revoke("session-1");

      expect(nativeUpdate).toHaveBeenCalledWith(
        { id: "session-1", revokedAt: null },
        { revokedAt: NOW },
      );
    });
  });
});
