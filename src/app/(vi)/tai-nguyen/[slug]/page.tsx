import type { Metadata } from "next"
import { ResourceDetail } from "@/components/pages/ResourcePages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("vi", "resources")
}

export async function generateMetadata({ params }: PageProps<"/tai-nguyen/[slug]">): Promise<Metadata> {
  return detailMeta("vi", "resources", (await params).slug)
}

export default async function Page({ params }: PageProps<"/tai-nguyen/[slug]">) {
  return <ResourceDetail locale="vi" slug={(await params).slug} />
}
