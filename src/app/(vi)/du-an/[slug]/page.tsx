import type { Metadata } from "next"
import { ProjectDetail } from "@/components/pages/ProjectPages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("vi", "projects")
}

export async function generateMetadata({ params }: PageProps<"/du-an/[slug]">): Promise<Metadata> {
  return detailMeta("vi", "projects", (await params).slug)
}

export default async function Page({ params }: PageProps<"/du-an/[slug]">) {
  return <ProjectDetail locale="vi" slug={(await params).slug} />
}
