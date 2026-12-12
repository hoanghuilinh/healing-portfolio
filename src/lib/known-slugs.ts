// Danh sách slug đang xuất bản, đọc lúc build (next.config.ts dùng để trả 404 thật cho slug lạ).
// Chỉ dùng trong next.config.ts: chạy ở Node lúc build, không vào bundle của trang.
import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { parse } from "yaml"
import { SECTIONS, type Locale } from "./routes"

/** Mục có trang chi tiết riêng, và tên thư mục trong content/. */
const DETAIL = { projects: "projects", shots: "shots", interactions: "interactions", posts: "posts" } as const

/**
 * Route có thật nằm cùng cấp với slug (thư mục trong src/app), luật rewrite phải chừa ra.
 * Thiếu ở đây thì route đó thành 404: RSS đã bị như vậy từ khi thêm luật tới khi check:404 kiểm RSS.
 */
const ROUTES: Partial<Record<keyof typeof DETAIL, string[]>> = { posts: ["rss\\.xml"] }

/**
 * Slug có trang: giống bộ lọc ở content.ts (bản EN cần có bản dịch), nhưng giữ cả mục Nháp
 * để nút Preview của Keystatic mở được (khách mở mục Nháp thì trang tự gọi notFound()).
 */
function known(collection: keyof typeof DETAIL, locale: Locale) {
  const dir = path.join(process.cwd(), "content", collection)
  return readdirSync(dir, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
    .map((d) => d.name)
    .filter((slug) => {
      const data = parse(readFileSync(path.join(dir, slug, "index.yaml"), "utf8")) ?? {}
      if (locale === "vi") return true
      const hasBody = existsSync(path.join(dir, slug, "body-en.mdx"))
      if (collection === "projects") return hasBody
      if (collection === "posts") return hasBody && Boolean(data.title?.en)
      return Boolean(data.title?.en)
    })
}

/**
 * Luật rewrite: slug lạ ở trang chi tiết chuyển sang một đường dẫn không có trang, nên Next trả 404 thật
 * (không có luật này, Next 16 gửi khung trang 200 trước rồi mới biết là không có).
 */
export function notFoundRewrites() {
  return (Object.keys(DETAIL) as (keyof typeof DETAIL)[]).flatMap((key) =>
    (["vi", "en"] as const).map((locale) => {
      const base = SECTIONS[key][locale]
      const slugs = [...known(DETAIL[key], locale), ...(ROUTES[key] ?? [])]
      return {
        source: `${base}/:slug((?!(?:${slugs.join("|")})$)[^/]+)`,
        destination: locale === "vi" ? "/khong-tim-thay" : "/en/page-not-found",
      }
    }),
  )
}
