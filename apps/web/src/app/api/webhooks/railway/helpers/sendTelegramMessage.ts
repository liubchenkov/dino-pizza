import "server-only";

interface SendTelegramMessageParams {
  botToken: string;
  chatId: string;
  text: string;
}

export async function sendTelegramMessage(
  params: SendTelegramMessageParams,
): Promise<void> {
  const response = await fetch(
    `https://api.telegram.org/bot${params.botToken}/sendMessage`,
    {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        chat_id: params.chatId,
        text: params.text,
        link_preview_options: { is_disabled: true },
      }),
    },
  );

  if (!response.ok) {
    throw new Error(
      `Telegram sendMessage failed: ${response.status} ${await response.text()}`,
    );
  }
}
