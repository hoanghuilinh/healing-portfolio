import { CvPage } from "@/components/pages/CvPage"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("vi", "cv")

export default function Page() {
  return <CvPage locale="vi" />
}
