import { ContactPage } from "@/components/pages/ContactPage"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("en", "contact")

export default function Page() {
  return <ContactPage locale="en" />
}
