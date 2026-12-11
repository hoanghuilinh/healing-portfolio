import { cookies, draftMode } from "next/headers"
import { redirect } from "next/navigation"
import { href } from "@/lib/routes"
import { PREVIEW_COOKIE, PREVIEW_SECTIONS, type PreviewSection } from "@/lib/preview"

const REPO = "hoanghuilinh/healing-portfolio"

/**
 * Chỉ người sửa được repo mới xem trước: dùng token GitHub mà Keystatic đặt khi đăng nhập,
 * hỏi GitHub xem token có quyền push vào repo không. Chạy `npm run dev` (Keystatic local) thì cho qua.
 */
async function canEdit(token: string | undefined) {
  if (process.env.NODE_ENV === "development") return true
  if (!token) return false
  try {
    const res = await fetch(`https://api.github.com/repos/${REPO}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/vnd.github+json", "User-Agent": "healing-portfolio-preview" },
      cache: "no-store",
    })
    if (!res.ok) return false
    const repo = (await res.json()) as { permissions?: { push?: boolean } }
    return repo.permissions?.push === true
  } catch {
    return false
  }
}

/** Nút Preview của Keystatic mở /api/xem-truoc?section=projects&slug=ten-du-an */
export async function GET(request: Request) {
  const params = new URL(request.url).searchParams
  const section = params.get("section") as PreviewSection | null
  const slug = params.get("slug") ?? ""
  if (!section || !PREVIEW_SECTIONS.includes(section) || !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug)) {
    return new Response("Đường dẫn xem trước không hợp lệ.", { status: 400 })
  }
  const jar = await cookies()
  if (!(await canEdit(jar.get("keystatic-gh-access-token")?.value))) {
    return new Response("Cần đăng nhập Keystatic (mở /keystatic) bằng tài khoản sửa được repo rồi bấm Preview lại.", { status: 401 })
  }
  ;(await draftMode()).enable()
  jar.set(PREVIEW_COOKIE, "1", { path: "/", sameSite: "lax", secure: process.env.NODE_ENV === "production" })
  // Đường dẫn dựng từ section và slug đã kiểm, không lấy nguyên văn từ query (tránh chuyển hướng ra ngoài).
  redirect(href("vi", section, section === "lab" ? undefined : slug))
}
