import { ProjectsPage } from "@/components/pages/ProjectList"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("en", "projects")

export default function Page() {
  return <ProjectsPage locale="en" />
}
