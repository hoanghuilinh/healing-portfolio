import { InteractionsPage } from "@/components/pages/InteractionPages"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("vi", "interactions")

export default function Page() {
  return <InteractionsPage locale="vi" />
}
