import { AboutPage } from "@/components/pages/AboutPage"
import { aboutMeta } from "@/components/pages/meta"

export const generateMetadata = () => aboutMeta("en")

export default function Page() {
  return <AboutPage locale="en" />
}
