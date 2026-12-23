import "server-only";
import { cookies } from "next/headers";
import { localDay } from "./progress";

/** Today's date where the student is (from the td_tz cookie). */
export async function today(): Promise<string> {
  const offset = Number((await cookies()).get("td_tz")?.value);
  return localDay(new Date(), Number.isFinite(offset) && Math.abs(offset) <= 840 ? offset : 0);
}
