import { getReservationStatus } from "~/lib/reservation-status";

interface IControlKeyboard {
  inline_keyboard: Array<Array<{ text: string; callback_data: string }>>;
}

const getReservationChatId = (): number => Number(process.env.TELEGRAM_CHAT_ID);

const telegramRequest = async (
  method: string,
  body: Record<string, unknown>,
): Promise<Record<string, unknown>> => {
  const response = await fetch(
    `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/${method}`,
    {
      body: JSON.stringify(body),
      headers: { "Content-Type": "application/json" },
      method: "POST",
    },
  );
  const data = (await response.json()) as Record<string, unknown>;

  if (!response.ok || data.ok !== true) {
    throw new Error(
      `Telegram ${method} failed: ${JSON.stringify(data).slice(0, 500)}`,
    );
  }

  return data;
};

const getControlKeyboard = (enabled: boolean): IControlKeyboard => ({
  inline_keyboard: [
    [
      {
        text: enabled ? "Vypnout rezervace" : "Zapnout rezervace",
        callback_data: "toggle_reservations",
      },
    ],
  ],
});

const getControlText = (enabled: boolean): string =>
  enabled
    ? "Rezervace jsou ZAPNUTÉ. Kliknutím vypnete online rezervace."
    : "Rezervace jsou VYPNUTÉ. Kliknutím zapnete online rezervace.";

const sendControlMessage = async (
  chatId: number,
): Promise<Record<string, unknown>> => {
  const { enabled } = await getReservationStatus();

  return telegramRequest("sendMessage", {
    chat_id: chatId,
    text: getControlText(enabled),
    reply_markup: getControlKeyboard(enabled),
  });
};

export {
  getControlKeyboard,
  getControlText,
  getReservationChatId,
  sendControlMessage,
  telegramRequest,
};
