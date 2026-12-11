"use client"

import { useState, useSyncExternalStore } from "react"
import { EyeIcon } from "@healing-icons/react"
import { Button } from "@/components/ui/button"
import type { Locale } from "@/lib/routes"

const LABELS = {
  vi: { short: "Đang xem trước", text: "Đang xem trước: mục Nháp chỉ hiện với bạn.", exit: "Thoát xem trước" },
  en: { short: "Previewing", text: "Previewing: drafts are visible only to you.", exit: "Exit preview" },
}

const noop = () => () => {}
const hasCookie = () => document.cookie.split("; ").includes("hp-preview=1")

/** Thanh báo đang xem trước (Draft Mode). Đọc cookie ở trình duyệt để trang vẫn tĩnh với khách. */
export function PreviewBar({ locale }: { locale: Locale }) {
  const on = useSyncExternalStore(noop, hasCookie, () => false)
  const [busy, setBusy] = useState(false)
  if (!on) return null
  const t = LABELS[locale]
  const exit = async () => {
    setBusy(true)
    await fetch("/api/xem-truoc/thoat", { method: "POST" })
    location.reload()
  }
  return (
    <div
      role="status"
      className="fixed inset-x-0 bottom-4 z-50 mx-auto flex w-fit max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full border border-border bg-background py-1.5 pr-1.5 pl-4 text-sm text-foreground shadow-lg"
    >
      <EyeIcon size={18} aria-hidden className="shrink-0 text-brand-foreground" />
      <span className="sm:hidden">{t.short}</span>
      <span className="max-sm:hidden">{t.text}</span>
      <Button size="sm" className="rounded-full" onClick={exit} disabled={busy}>
        {t.exit}
      </Button>
    </div>
  )
}
