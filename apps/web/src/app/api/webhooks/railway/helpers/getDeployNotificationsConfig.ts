import "server-only";

function getRequiredEnv(name: string) {
  const value = process.env[name];

  if (!value) {
    throw new Error(`${name} is not set`);
  }

  return value;
}

export function getDeployNotificationsConfig() {
  return {
    telegramBotToken: getRequiredEnv("TELEGRAM_BOT_TOKEN"),
    telegramChatId: getRequiredEnv("TELEGRAM_CHAT_ID"),
    railwayWebhookSecret: getRequiredEnv("RAILWAY_WEBHOOK_SECRET"),
  };
}
