"use client"

import Image from "next/image"
import { useEffect, useState } from "react"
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
 *
 * Link mở sẵn một vùng: khi có `areas` và `param`, địa chỉ `?<param>=<khoá>`
 * (ví dụ `?brand=violet`) mở ảnh lớn ngay khi vào trang và khoanh vùng đó.
 * Mỗi vùng là [x, y, rộng, cao] theo % kích thước ảnh.
 */
export function FigureZoom({
  src,
  alt,
  width,
  height,
  className,
  param,
  areas,
}: {
  src: string
  alt: string
  width: number
  height: number
  className?: string
  param?: string
  areas?: Record<string, [number, number, number, number]>
}) {
  const [lang, setLang] = useState<keyof typeof LABELS>("vi")
  const [open, setOpen] = useState(false)
  const [focus, setFocus] = useState<string | null>(null)
  const t = LABELS[lang]
  const pageLang = () => (document.documentElement.lang.startsWith("en") ? "en" : "vi")

  useEffect(() => {
    if (!param || !areas) return
    const key = new URLSearchParams(window.location.search).get(param)?.toLowerCase()
    if (!key || !areas[key]) return
    // Đọc địa chỉ một lần khi vào trang; trạng thái ngoài React nên đặt trong effect là đúng chỗ.
    /* eslint-disable react-hooks/set-state-in-effect */
    setLang(pageLang())
    setFocus(key)
    setOpen(true)
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [param, areas])

  const area = focus && areas ? areas[focus] : null
  return (
    <Dialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o)
        if (!o) setFocus(null)
      }}
    >
      <DialogTrigger asChild>
        <button
          /* shadcn-ok: cả ảnh là nút phóng to, kiểu Button (cao 32px, chữ) không hợp */
          type="button"
          onClick={() => setLang(pageLang())}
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
          <div className="relative mx-auto w-fit">
            <Image
              src={src}
              alt={alt}
              width={width}
              height={height}
              sizes="(max-width: 639px) 56rem, 96vw"
              className="block h-auto max-h-[calc(100dvh-6rem)] w-auto max-w-full rounded-block max-sm:w-[56rem] max-sm:max-w-none max-sm:max-h-none"
            />
            {area && (
              <span
                aria-hidden="true"
                // Màn hẹp ảnh rộng hơn khung: cuộn tới vùng được khoanh.
                ref={(el) => el?.scrollIntoView({ block: "center", inline: "center" })}
                className="pointer-events-none absolute rounded-block ring-4 ring-ring ring-offset-2 ring-offset-background"
                style={{ left: `${area[0]}%`, top: `${area[1]}%`, width: `${area[2]}%`, height: `${area[3]}%` }}
              />
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
