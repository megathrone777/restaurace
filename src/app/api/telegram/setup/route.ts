import { type NextRequest, NextResponse } from "next/server";

import {
  getReservationChatId,
  sendControlMessage,
  telegramRequest,
} from "~/lib/telegram";

export const POST = async (request: NextRequest): Promise<Response> => {
  try {
    const secret = process.env.TELEGRAM_SECRET;

    if (!secret || request.headers.get("x-setup-secret") !== secret) {
      return NextResponse.json({ error: "unauthorized" }, { status: 401 });
    }

    const urlParam = request.nextUrl.searchParams.get("url");
    const productionUrl =
      urlParam ??
      process.env.NEXT_PUBLIC_SITE_URL ??
      (process.env.VERCEL_PROJECT_PRODUCTION_URL
        ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
        : null);

    if (!productionUrl) {
      return NextResponse.json(
        { error: "production_url_required" },
        { status: 400 },
      );
    }

    const baseUrl = new URL(productionUrl);

    baseUrl.pathname = "";
    baseUrl.search = "";
    baseUrl.hash = "";

    await telegramRequest("setWebhook", {
      url: `${baseUrl.toString().replace(/\/$/, "")}/api/telegram/webhook`,
      secret_token: secret,
    });
    await sendControlMessage(getReservationChatId());

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Unable to set up Telegram reservation control", error);

    return NextResponse.json(
      { error: "telegram_setup_failed" },
      { status: 500 },
    );
  }
};
