import type { Metadata } from "next"
import { ShotDetail } from "@/components/pages/ShotPages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("vi", "shots")
}

export async function generateMetadata({ params }: PageProps<"/khoanh-khac/[slug]">): Promise<Metadata> {
  return detailMeta("vi", "shots", (await params).slug)
}

export default async function Page({ params }: PageProps<"/khoanh-khac/[slug]">) {
  return <ShotDetail locale="vi" slug={(await params).slug} />
}
