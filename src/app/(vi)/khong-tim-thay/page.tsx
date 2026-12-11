import { notFound } from "next/navigation"

/** Đích rewrite cho slug lạ (src/lib/known-slugs.ts): luôn 404, trong khung tiếng Việt. */
export default function Page() {
  notFound()
}
