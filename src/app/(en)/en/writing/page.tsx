import { PostsPage } from "@/components/pages/PostPages"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("en", "posts")

export default function Page() {
  return <PostsPage locale="en" />
}
