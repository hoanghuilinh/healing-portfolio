import type { Metadata } from "next"
import { ResourceDetail } from "@/components/pages/ResourcePages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("en", "resources")
}

export async function generateMetadata({ params }: PageProps<"/en/resources/[slug]">): Promise<Metadata> {
  return detailMeta("en", "resources", (await params).slug)
}

export default async function Page({ params }: PageProps<"/en/resources/[slug]">) {
  return <ResourceDetail locale="en" slug={(await params).slug} />
}
