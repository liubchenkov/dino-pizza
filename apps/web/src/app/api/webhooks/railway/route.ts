import "server-only";
import {
  DEPLOY_STATUS_TITLES,
  RAILWAY_DEPLOYMENT_EVENT_PREFIX,
  WEBHOOK_SECRET_HEADER,
} from "./deployNotifications.constants";
import {
  railwayDeploymentEventSchema,
  railwayEventSchema,
} from "./deployNotifications.schema";
import { formatDeployMessage } from "./helpers/formatDeployMessage";
import { getDeployNotificationsConfig } from "./helpers/getDeployNotificationsConfig";
import { isWebhookSecretValid } from "./helpers/isWebhookSecretValid";
import { sendTelegramMessage } from "./helpers/sendTelegramMessage";

function emptyResponse(status: number) {
  return new Response(null, { status });
}

async function readJson(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

export async function POST(request: Request): Promise<Response> {
  const config = getDeployNotificationsConfig();

  const isSecretValid = isWebhookSecretValid(
    request.headers.get(WEBHOOK_SECRET_HEADER),
    config.railwayWebhookSecret,
  );

  if (!isSecretValid) {
    return emptyResponse(401);
  }

  const body = await readJson(request);
  const railwayEvent = railwayEventSchema.safeParse(body);

  if (!railwayEvent.success) {
    return emptyResponse(400);
  }

  if (!railwayEvent.data.type.startsWith(RAILWAY_DEPLOYMENT_EVENT_PREFIX)) {
    return emptyResponse(204);
  }

  const deploymentEvent = railwayDeploymentEventSchema.safeParse(body);

  if (!deploymentEvent.success) {
    return emptyResponse(400);
  }

  const title = DEPLOY_STATUS_TITLES[deploymentEvent.data.details.status];

  if (!title) {
    return emptyResponse(204);
  }

  await sendTelegramMessage({
    botToken: config.telegramBotToken,
    chatId: config.telegramChatId,
    text: formatDeployMessage(title, deploymentEvent.data),
  });

  return emptyResponse(204);
}
