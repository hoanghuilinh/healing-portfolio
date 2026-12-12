"use client"

import dynamic from "next/dynamic"
import { useRef, useState } from "react"

// Hộp xem ảnh (và Radix Dialog) chỉ tải khi cần: trang chủ và Khoảnh khắc không phải tải sẵn.
const loadDialog = () => import("@/components/ShotDialog")
const ShotDialog = dynamic(loadDialog, { ssr: false })

export type LightboxShot = {
  href: string
  title: string
  kind: string
  note?: string
  media: { src: string; alt: string; width: number; height: number }[]
}

export type LightboxLabels = { previous: string; next: string; close: string; openPage: string; of: string }

/**
 * Bấm thẻ Khoảnh khắc thì mở ảnh lớn ngay tại chỗ (Dialog), ←/→ chuyển ảnh, Esc đóng.
 * Thẻ vẫn là link thật: Ctrl/Cmd + bấm, bấm giữa, hoặc không có JS thì mở trang riêng.
 * Chỉ chuyển giữa các thẻ đang hiện (bộ lọc ẩn thẻ bằng thuộc tính hidden).
 */
export function ShotLightbox({ shots, labels, children }: { shots: LightboxShot[]; labels: LightboxLabels; children: React.ReactNode }) {
  const root = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState<number | null>(null)
  const [open, setOpen] = useState(false)
  // Đã mở lần nào chưa: chưa thì không gắn ShotDialog.
  const [used, setUsed] = useState(false)
  // Danh sách thẻ đang hiện, chụp lúc mở (Dialog là modal nên bộ lọc không đổi khi đang xem).
  const [list, setList] = useState<number[]>([])

  const onClick = (e: React.MouseEvent) => {
    const el = (e.target as HTMLElement).closest<HTMLElement>("[data-shot]")
    if (!el || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    const links = [...e.currentTarget.querySelectorAll<HTMLElement>("[data-shot]")]
    setList(links.filter((a) => !a.closest("[hidden]")).map((a) => Number(a.dataset.shot)))
    setIndex(Number(el.dataset.shot))
    setUsed(true)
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
    // Rê chuột hoặc focus vào thẻ thì tải trước hộp, để bấm là mở ngay.
    <div ref={root} onClickCapture={onClick} onPointerOverCapture={loadDialog} onFocusCapture={loadDialog}>
      {children}
      {used && <ShotDialog shot={shot} index={index} list={list} open={open} setOpen={setOpen} step={step} labels={labels} root={root} />}
    </div>
  )
}
