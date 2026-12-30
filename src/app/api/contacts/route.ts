import { NextRequest, NextResponse } from "next/server";

export const POST = async (request: NextRequest): Promise<Response> => {
  try {
    const data = await request.json();
    const keys = Object.keys(data);

    const message = keys.map((item: string) => {
      if (item === "name") {
        return `Jmeno: ${data[item]}`;
      }

      if (item === "email") {
        return `E-mail: ${data[item]}`;
      }

      if (item === "message") {
        return `Zpráva: ${data[item]}`;
      }
    });

    const response = await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: `Zpráva kontaktního formuláře \n\n ${message.join(
            "\n\n",
          )} \n===============================`,
        }),
        headers: {
          "Content-Type": "application/json",
        },
        method: "POST",
      },
    );

    if (response.ok) {
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false });
  } catch (error) {
    return NextResponse.json({ success: false });
  }
};
