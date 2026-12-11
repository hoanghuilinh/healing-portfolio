import type { Metadata } from "next"
import { PostDetail } from "@/components/pages/PostPages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("en", "posts")
}

export async function generateMetadata({ params }: PageProps<"/en/writing/[slug]">): Promise<Metadata> {
  return detailMeta("en", "posts", (await params).slug)
}

export default async function Page({ params }: PageProps<"/en/writing/[slug]">) {
  return <PostDetail locale="en" slug={(await params).slug} />
}
