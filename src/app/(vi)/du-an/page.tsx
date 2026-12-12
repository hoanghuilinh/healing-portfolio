import { ProjectsPage } from "@/components/pages/ProjectList"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("vi", "projects")

export default function Page() {
  return <ProjectsPage locale="vi" />
}
