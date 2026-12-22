import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { POST } from "./route";

const SECRET = "test-secret";

const FAILED_DEPLOYMENT = {
  type: "Deployment.failed",
  details: {
    status: "FAILED",
    branch: "main",
    commitHash: "a1b2c3d4e5f6",
    commitMessage: "fix(api): handle retries",
  },
  resource: {
    environment: { name: "production" },
    service: { name: "api" },
  },
};

function webhookRequest(body: unknown, secret: string | null = SECRET) {
  return new Request("http://localhost:5173/api/webhooks/railway", {
    method: "POST",
    headers: secret ? { "x-webhook-secret": secret } : {},
    body: JSON.stringify(body),
  });
}

describe("POST /api/webhooks/railway", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.stubEnv("TELEGRAM_BOT_TOKEN", "bot-token");
    vi.stubEnv("TELEGRAM_CHAT_ID", "42");
    vi.stubEnv("RAILWAY_WEBHOOK_SECRET", SECRET);
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValue(new Response("{}"));
  });

  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
    fetchMock.mockReset();
  });

  it("sends a Telegram message for a failed deployment", async () => {
    const response = await POST(webhookRequest(FAILED_DEPLOYMENT));

    expect(response.status).toBe(204);
    expect(fetchMock).toHaveBeenCalledOnce();

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe("https://api.telegram.org/botbot-token/sendMessage");
    expect(JSON.parse(String(init?.body))).toMatchObject({
      chat_id: "42",
      text: "❌ Deploy failed · api · production\nmain @ a1b2c3d\nfix(api): handle retries",
    });
  });

  it.each([null, "wrong-secret"])(
    "rejects the secret %s without sending",
    async (secret) => {
      const response = await POST(webhookRequest(FAILED_DEPLOYMENT, secret));

      expect(response.status).toBe(401);
      expect(fetchMock).not.toHaveBeenCalled();
    },
  );

  it("ignores deployment statuses out of scope", async () => {
    const response = await POST(
      webhookRequest({
        ...FAILED_DEPLOYMENT,
        details: { ...FAILED_DEPLOYMENT.details, status: "BUILDING" },
      }),
    );

    expect(response.status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("ignores events that are not deployments", async () => {
    const response = await POST(
      webhookRequest({ type: "Automation.reported" }),
    );

    expect(response.status).toBe(204);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("rejects a malformed deployment event", async () => {
    const response = await POST(webhookRequest({ type: "Deployment.failed" }));

    expect(response.status).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("fails when Telegram refuses the message, so Railway retries", async () => {
    fetchMock.mockResolvedValue(new Response("Bad Request", { status: 400 }));

    await expect(POST(webhookRequest(FAILED_DEPLOYMENT))).rejects.toThrow(
      "Telegram sendMessage failed: 400",
    );
  });
});
