import { PostsPage } from "@/components/pages/PostList"
import { listMeta } from "@/components/pages/meta"

export const metadata = listMeta("vi", "posts")

export default function Page() {
  return <PostsPage locale="vi" />
}
