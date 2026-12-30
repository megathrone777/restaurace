import { list, put } from "@vercel/blob";

const STATUS_PATH = "reservation-status.json";

interface IReservationStatus {
  enabled: boolean;
}

const getReservationStatus = async (): Promise<IReservationStatus> => {
  const { blobs } = await list({ prefix: STATUS_PATH });
  const statusBlob = blobs.find(({ pathname }) => pathname === STATUS_PATH);

  if (!statusBlob) {
    return { enabled: true };
  }

  const response = await fetch(statusBlob.url, { cache: "no-store" });

  if (!response.ok) {
    throw new Error(`Unable to read reservation status: ${response.status}`);
  }

  const status = (await response.json()) as IReservationStatus;

  if (typeof status.enabled !== "boolean") {
    throw new Error("Reservation status blob has an invalid format");
  }

  return status;
};

const setReservationStatus = async (
  enabled: boolean,
): Promise<IReservationStatus> => {
  await put(STATUS_PATH, JSON.stringify({ enabled }), {
    access: "public",
    addRandomSuffix: false,
    allowOverwrite: true,
  });

  return { enabled };
};

export { getReservationStatus, setReservationStatus };
