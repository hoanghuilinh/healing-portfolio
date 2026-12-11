import type { Metadata } from "next"
import { PostDetail } from "@/components/pages/PostPages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("vi", "posts")
}

export async function generateMetadata({ params }: PageProps<"/bai-viet/[slug]">): Promise<Metadata> {
  return detailMeta("vi", "posts", (await params).slug)
}

export default async function Page({ params }: PageProps<"/bai-viet/[slug]">) {
  return <PostDetail locale="vi" slug={(await params).slug} />
}
