import type { SectionKey } from "@/lib/routes"

/**
 * Địa chỉ gốc cho sitemap, canonical, link trong CV. Thứ tự: NEXT_PUBLIC_SITE_URL (đặt khi có tên miền riêng),
 * rồi địa chỉ production Vercel tự cung cấp lúc build, cuối cùng là giá trị mặc định.
 */
const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? (vercelProd ? `https://${vercelProd}` : "https://healing-portfolio-rho.vercel.app")
).replace(/\/$/, "")

/** Khung nội dung: cột đọc (Framer gốc 512px, nâng lên 768px) và cột rộng cho lưới. */
export const CONTAINER = "mx-auto w-full max-w-3xl px-5 sm:px-8"
export const CONTAINER_WIDE = "mx-auto w-full max-w-6xl px-5 sm:px-8"

export type NavItem = { key: SectionKey; icon: string }
export type NavGroup = { label?: "groupWork" | "groupShare"; items: NavItem[] }

/** Menu sidebar, theo Framer: Trang chủ, nhóm Tác phẩm, nhóm Chia sẻ, rồi Lab, Giới thiệu, CV. */
export const NAV: NavGroup[] = [
  { items: [{ key: "home", icon: "house" }] },
  {
    label: "groupWork",
    items: [
      { key: "projects", icon: "suitcase" },
      { key: "shots", icon: "frame" },
      { key: "interactions", icon: "sparkle" },
    ],
  },
  {
    label: "groupShare",
    items: [
      { key: "posts", icon: "feather" },
      { key: "lab", icon: "flask" },
    ],
  },
  {
    items: [
      { key: "about", icon: "user" },
      { key: "cv", icon: "file-content" },
    ],
  },
]

/**
 * `sizes` cho ảnh rộng trong CONTAINER_WIDE (ảnh bìa dự án, shot). Từ lg có sidebar và lề
 * (khoảng 340px), tối đa 1088px; màn hẹp trừ lề hai bên. Đo bằng trình duyệt 11/12/2026.
 */
export const WIDE_IMAGE_SIZES = "(min-width: 1428px) 1088px, (min-width: 1024px) calc(100vw - 340px), calc(100vw - 2.5rem)"

/** Chất lượng ảnh bìa (ảnh LCP): 60 nhẹ hơn khoảng 25% so với 75, so mắt không khác ở cỡ hiển thị (11/12/2026). Phải có trong images.qualities của next.config.ts. */
export const COVER_QUALITY = 60
