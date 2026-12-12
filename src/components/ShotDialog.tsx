"use client"

import Image from "next/image"
import Link from "next/link"
import type { RefObject } from "react"
import { Button } from "@/components/ui/button"
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon } from "@healing-icons/react"
import type { LightboxLabels, LightboxShot } from "@/components/ShotLightbox"

/** Hộp xem ảnh của ShotLightbox. Chỉ tải (cùng Radix Dialog) khi người dùng bấm thẻ lần đầu. */
export default function ShotDialog({
  shot,
  index,
  list,
  open,
  setOpen,
  step,
  labels,
  root,
}: {
  shot: LightboxShot | null
  index: number | null
  list: number[]
  open: boolean
  setOpen: (open: boolean) => void
  step: (d: number) => void
  labels: LightboxLabels
  root: RefObject<HTMLDivElement | null>
}) {
  return (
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
  )
}
