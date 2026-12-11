import { HomePage } from "@/components/pages/HomePage"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("en", "home")

export default function Page() {
  return <HomePage locale="en" />
}
