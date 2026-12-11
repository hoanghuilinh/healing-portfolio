import type { Metadata } from "next"
import { InteractionDetail } from "@/components/pages/InteractionPages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("vi", "interactions")
}

export async function generateMetadata({ params }: PageProps<"/hieu-ung/[slug]">): Promise<Metadata> {
  return detailMeta("vi", "interactions", (await params).slug)
}

export default async function Page({ params }: PageProps<"/hieu-ung/[slug]">) {
  return <InteractionDetail locale="vi" slug={(await params).slug} />
}
