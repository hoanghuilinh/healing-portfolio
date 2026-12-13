"use client"

import { useEffect, useState } from "react"
import { Button } from "@/components/ui/button"
import { CheckIcon, CopyIcon } from "@healing-icons/react"

/** Nút copy một đoạn chữ (email), báo "Đã copy" qua vùng aria-live. */
export function CopyButton({ value, label, done }: { value: string; label: string; done: string }) {
  const [copied, setCopied] = useState(false)
  // Chỉ chạy hiệu ứng sau lần bấm đầu, không chạy khi trang vừa tải.
  const [touched, setTouched] = useState(false)
  const swap = touched ? "animate-in fade-in-0 zoom-in-80 duration-fast ease-emphasized" : undefined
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
      onClick={() => navigator.clipboard.writeText(value).then(() => (setTouched(true), setCopied(true)), () => {})}
    >
      {/* E5: đổi icon thì icon mới mờ vào và phóng từ 80% (giảm chuyển động: chỉ mờ). */}
      {copied ? (
        <CheckIcon key="check" size={14} className={swap} />
      ) : (
        <CopyIcon key="copy" size={14} className={swap} />
      )}
      <span aria-live="polite">{copied ? done : label}</span>
    </Button>
  )
}
