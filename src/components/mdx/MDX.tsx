import { evaluate } from "@mdx-js/mdx"
import * as runtime from "react/jsx-runtime"
import { mdxComponents } from "@/components/mdx/blocks"
import { cn } from "@/lib/utils"

/** Hiển thị MDX trong repo (nội dung tin cậy, do Linh và Claude viết). */
export async function MDX({ source, className }: { source: string; className?: string }) {
  const { default: Content } = await evaluate(source, { ...runtime, development: false })
  return (
    <div className={cn("prose-healing", className)}>
      <Content components={mdxComponents} />
    </div>
  )
}
