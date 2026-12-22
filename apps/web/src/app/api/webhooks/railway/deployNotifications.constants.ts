export const RAILWAY_DEPLOYMENT_EVENT_PREFIX = "Deployment.";

export const WEBHOOK_SECRET_HEADER = "x-webhook-secret";

export const DEPLOY_STATUS_TITLES: Partial<Record<string, string>> = {
  SUCCESS: "✅ Deploy active",
  FAILED: "❌ Deploy failed",
  CRASHED: "💥 Deploy crashed",
};
