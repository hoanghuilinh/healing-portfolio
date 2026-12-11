import { LabPage } from "@/components/pages/LabPage"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("en", "lab")

export default function Page() {
  return <LabPage locale="en" />
}
