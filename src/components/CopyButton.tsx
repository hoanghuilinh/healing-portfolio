"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { CheckIcon, CopyIcon } from "@healing-icons/react"

/** Nút copy một đoạn chữ (email), báo "Đã copy" qua vùng aria-live. */
export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false)
  useEffect(() => {
    if (!copied) return
    const id = setTimeout(() => setCopied(false), 2000)
    return () => clearTimeout(id)
  }, [copied])
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      className="rounded-full"
      onClick={() => navigator.clipboard.writeText(value).then(() => setCopied(true), () => {})}
    >
      {copied ? <CheckIcon size={14} /> : <CopyIcon size={14} />}
      <span aria-live="polite">{copied ? done : label}</span>
    </Button>
  )
}
