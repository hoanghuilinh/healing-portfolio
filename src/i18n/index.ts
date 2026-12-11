import type { Locale } from "@/lib/routes"
import { en } from "./en"
import { vi, type Dict } from "./vi"

const DICTS: Record<Locale, Dict> = { vi, en }

export function getDict(locale: Locale): Dict {
  return DICTS[locale]
}

/** Chọn giá trị theo ngôn ngữ; EN trống thì dùng VI. */
export function pick<T>(value: { vi?: T; en?: T | null } | undefined, locale: Locale): T | undefined {
  if (!value) return undefined
  if (locale === "en" && value.en != null && value.en !== "") return value.en
  return value.vi
}

const MONTHS_EN = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]

/** "2024-03" hoặc "2024-03-15" -> "03/2024" (VI) / "Mar 2024" (EN) */
export function formatMonth(value: string, locale: Locale) {
  const [y, m] = value.split("-")
  if (!m) return y
  return locale === "vi" ? `${m}/${y}` : `${MONTHS_EN[Number(m) - 1]} ${y}`
}

export function formatDate(value: string, locale: Locale) {
  const [y, m, d] = value.split("-")
  if (!d) return formatMonth(value, locale)
  return locale === "vi" ? `${d}/${m}/${y}` : `${MONTHS_EN[Number(m) - 1]} ${Number(d)}, ${y}`
}

export function formatRange(start: string, end: string | undefined | null, locale: Locale, present: string) {
  return `${formatMonth(start, locale)} – ${end ? formatMonth(end, locale) : present}`
}
