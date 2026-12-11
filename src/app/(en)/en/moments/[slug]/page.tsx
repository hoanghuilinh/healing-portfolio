import type { Metadata } from "next"
import { ShotDetail } from "@/components/pages/ShotPages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("en", "shots")
}

export async function generateMetadata({ params }: PageProps<"/en/moments/[slug]">): Promise<Metadata> {
  return detailMeta("en", "shots", (await params).slug)
}

export default async function Page({ params }: PageProps<"/en/moments/[slug]">) {
  return <ShotDetail locale="en" slug={(await params).slug} />
}
