import { notFound } from "next/navigation"

/** Đích rewrite cho slug lạ ở bản EN (src/lib/known-slugs.ts): luôn 404, trong khung tiếng Anh. */
export default function Page() {
  notFound()
}
