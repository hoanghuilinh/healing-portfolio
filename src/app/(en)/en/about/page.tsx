import { AboutPage } from "@/components/pages/AboutPage"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("en", "about")

export default function Page() {
  return <AboutPage locale="en" />
}
