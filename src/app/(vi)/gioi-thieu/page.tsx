import { AboutPage } from "@/components/pages/AboutPage"
import { aboutMeta } from "@/components/pages/meta"

export const generateMetadata = () => aboutMeta("vi")

export default function Page() {
  return <AboutPage locale="vi" />
}
