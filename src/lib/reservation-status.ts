import { get, list, put } from "@vercel/blob";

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

  const result = await get(STATUS_PATH, {
    access: "private",
    useCache: false,
  });

  if (!result || result.statusCode !== 200 || !result.stream) {
    throw new Error("Unable to read reservation status blob");
  }

  const status = (await new Response(result.stream).json()) as IReservationStatus;

  if (typeof status.enabled !== "boolean") {
    throw new Error("Reservation status blob has an invalid format");
  }

  return status;
};

const setReservationStatus = async (
  enabled: boolean,
): Promise<IReservationStatus> => {
  await put(STATUS_PATH, JSON.stringify({ enabled }), {
    access: "private",
    addRandomSuffix: false,
    allowOverwrite: true,
  });

  return { enabled };
};

export { getReservationStatus, setReservationStatus };
