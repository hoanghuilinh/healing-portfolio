import { ResourcesPage } from "@/components/pages/ResourcePages"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("vi", "resources")

export default function Page() {
  return <ResourcesPage locale="vi" />
}
