import { type NextRequest, NextResponse } from "next/server";

import {
  getControlKeyboard,
  getControlText,
  getReservationChatId,
  sendControlMessage,
  telegramRequest,
} from "~/lib/telegram";
import {
  getReservationStatus,
  setReservationStatus,
} from "~/lib/reservation-status";

interface ICallbackQuery {
  data?: string;
  from: { id: number };
  id: string;
  message?: {
    chat: { id: number };
    message_id: number;
  };
}

interface IUpdate {
  callback_query?: ICallbackQuery;
  message?: {
    chat: { id: number };
    text?: string;
  };
}

const answerCallback = async (
  callbackQueryId: string,
  text?: string,
): Promise<void> => {
  await telegramRequest("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    ...(text ? { text } : {}),
  });
};

export const POST = async (request: NextRequest): Promise<Response> => {
  const secret = process.env.TELEGRAM_SECRET;

  if (
    !secret ||
    request.headers.get("x-telegram-bot-api-secret-token") !== secret
  ) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  try {
    const update = (await request.json()) as IUpdate;
    const chatId = getReservationChatId();

    if (update.message?.text === "/reservations") {
      if (update.message.chat.id !== chatId) {
        return NextResponse.json({ success: true });
      }

      await sendControlMessage(chatId);

      return NextResponse.json({ success: true });
    }

    const callback = update.callback_query;

    if (!callback || callback.data !== "toggle_reservations") {
      return NextResponse.json({ success: true });
    }

    if (!callback.message || callback.message.chat.id !== chatId) {
      await answerCallback(callback.id, "Tento chat není podporován.");

      return NextResponse.json({ success: true });
    }

    const administrators = (await telegramRequest("getChatAdministrators", {
      chat_id: chatId,
    })) as { result?: Array<{ user?: { id?: number } }> };

    const isAdministrator = administrators.result?.some(
      ({ user }) => user?.id === callback.from.id,
    );

    if (!isAdministrator) {
      await answerCallback(
        callback.id,
        "Pouze administrátor může změnit stav.",
      );

      return NextResponse.json({ success: true });
    }

    const currentStatus = await getReservationStatus();
    const nextStatus = await setReservationStatus(!currentStatus.enabled);

    await answerCallback(
      callback.id,
      nextStatus.enabled ? "Rezervace zapnuty." : "Rezervace vypnuty.",
    );
    await telegramRequest("editMessageText", {
      chat_id: chatId,
      message_id: callback.message.message_id,
      text: getControlText(nextStatus.enabled),
      reply_markup: getControlKeyboard(nextStatus.enabled),
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unable to process Telegram reservation control", error);

    return NextResponse.json({ success: true });
  }
};
