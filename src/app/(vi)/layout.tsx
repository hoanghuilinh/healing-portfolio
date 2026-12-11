import type { Metadata } from "next"
import { RootDocument } from "@/components/shell/RootDocument"
import { siteMetadata } from "@/lib/seo"

export const metadata: Metadata = siteMetadata("vi")

export default function Layout({ children }: { children: React.ReactNode }) {
  return <RootDocument locale="vi">{children}</RootDocument>
}
