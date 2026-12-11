"use client"

import Image from "next/image"
import Link from "next/link"
import { useRef, useState } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@healing-icons/react"

export type LightboxShot = {
  href: string
  title: string
  kind: string
  note?: string
  media: { src: string; alt: string; width: number; height: number }[]
}

type Labels = { previous: string; next: string; close: string; openPage: string; of: string }

/**
 * Bấm thẻ Khoảnh khắc thì mở ảnh lớn ngay tại chỗ (Dialog), ←/→ chuyển ảnh, Esc đóng.
 * Thẻ vẫn là link thật: Ctrl/Cmd + bấm, bấm giữa, hoặc không có JS thì mở trang riêng.
 * Chỉ chuyển giữa các thẻ đang hiện (bộ lọc ẩn thẻ bằng thuộc tính hidden).
 */
export function ShotLightbox({ shots, labels, children }: { shots: LightboxShot[]; labels: Labels; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  // Danh sách thẻ đang hiện, chụp lúc mở (Dialog là modal nên bộ lọc không đổi khi đang xem).
  const [list, setList] = useState<number[]>([])

  const onClick = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-shot]")
    if (!el || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const links = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-shot]")]
    setList(links.filter((a) => !a.closest("[hidden]")).map((a) => Number(a.dataset.shot)))
    setIndex(Number(el.dataset.shot))
    setOpen(true)
  }

  const step = (d: number) => {
    if (index === null) return
    const pos = list.indexOf(index)
    if (list.length < 2 || pos < 0) return
    setIndex(list[(pos + d + list.length) % list.length])
  }

  const shot = index === null ? null : shots[index]

  return (
    <div ref={root} onClickCapture={onClick}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        {shot && (
          <DialogContent
            closeLabel={labels.close}
            onCloseAutoFocus={(e) => {
              // Trả focus về thẻ của ảnh đang xem (có thể khác thẻ đã bấm sau khi dùng ←/→).
              const link = root.current?.querySelector<HTMLElement>(`[data-shot="${index}"]`)
              if (link) {
                e.preventDefault()
                link.focus()
              }
            }}
            className="flex max-h-[calc(100dvh-2rem)] flex-col gap-4 overflow-hidden p-4 sm:max-w-5xl sm:p-6"
            onKeyDown={(e) => {
              if (e.key === "ArrowRight") step(1)
              if (e.key === "ArrowLeft") step(-1)
            }}
          >
            <div className="flex items-start justify-between gap-4 pr-10">
              <div className="min-w-0">
                <DialogTitle className="text-lg font-semibold tracking-tight">{shot.title}</DialogTitle>
                <DialogDescription>
                  {shot.kind}
                  {list.length > 1 && ` · ${list.indexOf(index!) + 1} ${labels.of} ${list.length}`}
                </DialogDescription>
              </div>
            </div>
            <div className="-mx-4 flex min-h-0 flex-col gap-3 overflow-y-auto px-4 sm:-mx-6 sm:px-6" tabIndex={0}>
              {shot.media.map((m) => (
                <Image
                  key={m.src}
                  src={m.src}
                  alt={m.alt}
                  width={m.width}
                  height={m.height}
                  sizes="(min-width: 1024px) 960px, 100vw"
                  className="mx-auto h-auto max-h-[calc(100dvh-15rem)] w-auto max-w-full rounded-block border border-border bg-muted"
                />
              ))}
              {shot.note && <p className="text-sm leading-relaxed text-muted-foreground">{shot.note}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {list.length > 1 && (
                <>
                  <Button variant="outline" size="icon" className="rounded-full" onClick={() => step(-1)} aria-label={labels.previous}>
                    <ArrowLeftIcon size={16} />
                  </Button>
                  <Button variant="outline" size="icon" className="rounded-full" onClick={() => step(1)} aria-label={labels.next}>
                    <ArrowRightIcon size={16} />
                  </Button>
                </>
              )}
              <Button asChild variant="ghost" className="ml-auto rounded-full">
                <Link href={shot.href}>
                  {labels.openPage}
                  <ArrowUpRightIcon size={16} />
                </Link>
              </Button>
            </div>
          </DialogContent>
        )}
      </Dialog>
    </div>
  )
}
