import { HomePage } from "@/components/pages/HomePage"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("vi", "home")

export default function Page() {
  return <HomePage locale="vi" />
}
