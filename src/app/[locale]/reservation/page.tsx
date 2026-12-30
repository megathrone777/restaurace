import React from "react";
import { getTranslations } from "next-intl/server";

import { Hero, Media } from "~/components";
import { getReservationStatus } from "~/lib/reservation-status";
import { Form } from "./components";

export const dynamic = "force-dynamic";

const Page: React.FC = async () => {
  const t = await getTranslations();
  const { enabled } = await getReservationStatus();

  return (
    <React.Fragment>
      <Hero
        imageURL="/images/hero/reservation_img.jpg"
        title={t("reservation.title")}
      />

      <Form {...{ enabled }} />
      <Media />
    </React.Fragment>
  );
};

export { metadata } from "./metadata";
export default Page;
