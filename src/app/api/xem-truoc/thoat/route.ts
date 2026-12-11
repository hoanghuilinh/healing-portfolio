import { cookies, draftMode } from "next/headers"
import { PREVIEW_COOKIE } from "@/lib/preview"

/** Thoát xem trước: tắt Draft Mode và xoá cookie hiện thanh thông báo. */
export async function POST() {
  ;(await draftMode()).disable()
  ;(await cookies()).delete(PREVIEW_COOKIE)
  return new Response(null, { status: 204 })
}
