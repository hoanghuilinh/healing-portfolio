"use client"

import Image from "next/image"
import { useState } from "react"
import { ArrowsExpandDiagonalIcon } from "@healing-icons/react"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const LABELS = {
  vi: { close: "Đóng", hint: "Ảnh phóng to" },
  en: { close: "Close", hint: "Enlarged image" },
}

/**
 * Ảnh trong bài: bấm để xem cỡ lớn trong Dialog (cột chữ chỉ rộng khoảng 700px,
 * ảnh nhiều chi tiết như bảng component cần xem to). Esc hoặc nút Đóng để thoát.
 * Ngôn ngữ lấy từ thuộc tính lang của trang lúc mở, vì MDX không truyền locale.
 */
export function FigureZoom({
  src,
  alt,
  width,
  height,
  className,
}: {
  src: string
  alt: string
  width: number
  height: number
  className?: string
}) {
  const [lang, setLang] = useState<keyof typeof LABELS>("vi")
  const t = LABELS[lang]
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          onClick={() => setLang(document.documentElement.lang.startsWith("en") ? "en" : "vi")}
          className="group relative block w-full cursor-zoom-in rounded-block outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
        >
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="(min-width: 1024px) 896px, 100vw"
            className={className}
          />
          {/* Dấu hiệu bấm để phóng to: hiện khi rê chuột hoặc focus; máy cảm ứng (không có hover) luôn hiện. */}
          <span
            aria-hidden="true"
            className="absolute top-3 right-3 flex size-9 items-center justify-center rounded-full border border-border bg-background/90 text-foreground opacity-0 shadow-sm transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100 motion-reduce:transition-none [@media(hover:none)]:opacity-100"
          >
            <ArrowsExpandDiagonalIcon size={18} />
          </span>
        </button>
      </DialogTrigger>
      <DialogContent
        closeLabel={t.close}
        className="flex max-h-[calc(100dvh-2rem)] w-[calc(100vw-2rem)] max-w-none flex-col gap-3 overflow-hidden p-3 sm:max-w-[min(96vw,1600px)] sm:p-4"
      >
        <DialogTitle className="sr-only">{t.hint}</DialogTitle>
        <DialogDescription className="sr-only">{alt}</DialogDescription>
        <div className="min-h-0 overflow-auto pt-8" tabIndex={0}>
          <Image
            src={src}
            alt={alt}
            width={width}
            height={height}
            sizes="96vw"
            className="mx-auto h-auto max-h-[calc(100dvh-6rem)] w-auto max-w-full rounded-block"
          />
        </div>
      </DialogContent>
    </Dialog>
  )
}
