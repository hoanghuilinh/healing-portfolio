import type { Metadata } from "next"

export const metadata: Metadata = { title: "Quản trị nội dung · Healing", robots: { index: false, follow: false } }

/** Root layout riêng cho trang quản trị (không dùng khung của site). */
export default function KeystaticLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  )
}
