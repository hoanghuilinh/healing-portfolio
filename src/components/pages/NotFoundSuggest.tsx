"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { parsePath } from "@/lib/routes"
import { suggest, type SuggestItem } from "@/lib/suggest"

/** "Có phải bạn tìm …?" dưới trang 404: so đường dẫn đang mở (trên trình duyệt) với các trang có thật. */
export function NotFoundSuggest({ items, label }: { items: SuggestItem[]; label: string }) {
  const pathname = usePathname()
  const hit = suggest(parsePath(pathname), items)
  if (!hit) return null
  return (
    <p className="text-sm text-muted-foreground">
      {label}{" "}
      <Link href={hit.href} className="font-medium text-foreground underline underline-offset-4 hover:text-sidebar-primary">
        {hit.title}
      </Link>
      ?
    </p>
  )
}
