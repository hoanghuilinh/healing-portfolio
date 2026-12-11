import type { Metadata } from "next"
import { InteractionDetail } from "@/components/pages/InteractionPages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("en", "interactions")
}

export async function generateMetadata({ params }: PageProps<"/en/interactions/[slug]">): Promise<Metadata> {
  return detailMeta("en", "interactions", (await params).slug)
}

export default async function Page({ params }: PageProps<"/en/interactions/[slug]">) {
  return <InteractionDetail locale="en" slug={(await params).slug} />
}
