import { CvPage } from "@/components/pages/CvPage"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("en", "cv")

export default function Page() {
  return <CvPage locale="en" />
}
