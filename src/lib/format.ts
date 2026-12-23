import type { Image } from "./types";

const money = new Intl.NumberFormat("en-EG", {
  style: "currency",
  currency: "EGP",
  maximumFractionDigits: 2,
});

export const formatMoney = (value: number | undefined) => money.format(value ?? 0);

export const formatDate = (value: string | undefined) =>
  value ? new Date(value).toLocaleDateString("en-GB", { dateStyle: "medium" }) : "—";

export const imageUrl = (image: Image) =>
  typeof image === "string" ? image : (image?.secure_url ?? undefined);

/** FormData to a JSON body, leaving out empty fields. */
export function formJson(data: FormData, numbers: string[] = []) {
  const body: Record<string, string | number> = {};
  for (const [key, value] of data) {
    if (typeof value !== "string" || value === "") continue;
    body[key] = numbers.includes(key) ? Number(value) : value;
  }
  return body;
}

/** Drops empty text and file fields before a multipart upload. */
export function cleanForm(data: FormData) {
  const clean = new FormData();
  for (const [key, value] of data) {
    if (typeof value === "string" ? value !== "" : value.size > 0) clean.append(key, value);
  }
  return clean;
}
