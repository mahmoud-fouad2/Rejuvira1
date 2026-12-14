import { z } from "zod";

export const winterMode = z.enum(["off", "snow", "new-year"]);
export const winterEnd = z.union([z.literal(""), z.iso.date()]);

const riyadhDate = new Intl.DateTimeFormat("sv-SE", {
  timeZone: "Asia/Riyadh",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});

export function homeWinter(mode: string, through: string, now = new Date()) {
  const today = riyadhDate.format(now);
  const year = Number(today.slice(0, 4)) + (today.slice(5, 7) === "12" ? 1 : 0);
  // An end date includes the whole local day. Expired settings reopen as off.
  if (!winterEnd.safeParse(through).success || (through && through < today)) {
    return { mode: "off" as const, through: "", year };
  }
  const selected = winterMode.safeParse(mode).data ?? "off";
  return { mode: selected, through: selected === "off" ? "" : through, year };
}
