import type { Metadata } from "next"
import { ProjectDetail } from "@/components/pages/ProjectPages"
import { detailMeta, staticSlugs } from "@/components/pages/meta"

export function generateStaticParams() {
  return staticSlugs("en", "projects")
}

export async function generateMetadata({ params }: PageProps<"/en/projects/[slug]">): Promise<Metadata> {
  return detailMeta("en", "projects", (await params).slug)
}

export default async function Page({ params }: PageProps<"/en/projects/[slug]">) {
  return <ProjectDetail locale="en" slug={(await params).slug} />
}
