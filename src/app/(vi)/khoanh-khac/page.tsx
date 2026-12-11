import { ShotsPage } from "@/components/pages/ShotPages"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("vi", "shots")

export default function Page() {
  return <ShotsPage locale="vi" />
}
