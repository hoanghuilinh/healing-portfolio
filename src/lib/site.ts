import type { SectionKey } from "@/lib/routes"

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://healing-portfolio.vercel.app").replace(/\/$/, "")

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
      { key: "resources", icon: "gift" },
    ],
  },
  {
    items: [
      { key: "lab", icon: "flask" },
      { key: "about", icon: "user" },
      { key: "cv", icon: "file-content" },
    ],
  },
]
