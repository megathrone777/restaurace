import { type NextRequest, NextResponse } from "next/server";

import { getReservationStatus } from "~/lib/reservation-status";

export const POST = async (request: NextRequest): Promise<Response> => {
  try {
    const { enabled } = await getReservationStatus();

    if (!enabled) {
      return NextResponse.json(
        { success: false, error: "reservations_disabled" },
        { status: 503 },
      );
    }

    const data = await request.json();
    const keys = Object.keys(data);
    const message = keys.map((item: string) => {
      if (item === "name") {
        return `Jmeno: ${data[item]}`;
      }

      if (item === "email") {
        return `E-mail: ${data[item]}`;
      }

      if (item === "phone") {
        return `Telefonní číslo: ${data[item]}`;
      }

      if (item === "date") {
        return `Datum: ${data[item]}`;
      }

      if (item === "time") {
        return `Čas: ${data[item]}`;
      }

      if (item === "guests") {
        return `Počet osob: ${data[item]}`;
      }

      if (item === "children" && data[item] > 0) {
        return `Počet dětí: ${data[item]}`;
      }
    });

    const response = await fetch(
      `https://api.telegram.org/bot${process.env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        body: JSON.stringify({
          chat_id: process.env.TELEGRAM_CHAT_ID,
          text: `RESERVACE №${Date.now()} \n\n ${message.join(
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
    console.error("Unable to submit reservation", error);

    return NextResponse.json({ success: false });
  }
};
