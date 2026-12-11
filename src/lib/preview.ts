import "server-only"
import { draftMode } from "next/headers"

/** Cookie đọc được ở trình duyệt, chỉ để hiện thanh "Đang xem trước" (Draft Mode dùng cookie riêng, httpOnly). */
export const PREVIEW_COOKIE = "hp-preview"

/** Mục có nút Preview trong Keystatic. Dự án cá nhân không có trang riêng nên mở trang danh sách. */
export const PREVIEW_SECTIONS = ["projects", "shots", "interactions", "posts", "lab"] as const
export type PreviewSection = (typeof PREVIEW_SECTIONS)[number]

/** Đang xem trước (Draft Mode bật): hiện cả mục Nháp. Ngoài request (lúc build) luôn là false. */
export async function isPreview() {
  try {
    return (await draftMode()).isEnabled
  } catch {
    return false
  }
}
