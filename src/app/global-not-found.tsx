import type { Metadata } from "next"
import { RootDocument } from "@/components/shell/RootDocument"
import { NotFoundView } from "@/components/pages/NotFoundView"
import { siteMetadata } from "@/lib/seo"

export const metadata: Metadata = { ...siteMetadata("vi"), title: "404" }

/** URL không khớp route nào: hiện 404 trong khung trang tiếng Việt. */
export default function GlobalNotFound() {
  return (
    <RootDocument locale="vi">
      <NotFoundView locale="vi" />
    </RootDocument>
  )
}
