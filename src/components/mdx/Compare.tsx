"use client"

import Image from "next/image"
import { useState } from "react"
import { Badge } from "@/components/ui/badge"
import { Slider } from "@/components/ui/slider"

/** So sánh trước và sau: kéo thanh trượt (chuột, chạm hoặc phím mũi tên). */
export function Compare({
  before,
  after,
  alt,
  beforeLabel = "Before",
  afterLabel = "After",
}: {
  before: string
  after: string
  alt: string
  beforeLabel?: string
  afterLabel?: string
}) {
  const [pos, setPos] = useState(50)
  return (
    <figure className="not-prose lg:-mx-16">
      <div className="relative aspect-[16/10] overflow-hidden rounded-block border border-border bg-muted select-none">
        <Image src={after} alt={`${alt} (${afterLabel})`} fill sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={before} alt={`${alt} (${beforeLabel})`} fill sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-background shadow" style={{ left: `${pos}%` }} />
        <Badge variant="secondary" className="absolute top-3 left-3">{beforeLabel}</Badge>
        <Badge variant="secondary" className="absolute top-3 right-3">{afterLabel}</Badge>
      </div>
      {/* Slider gốc của shadcn đặt dưới ảnh: kéo, bấm hoặc dùng phím mũi tên để đổi chỗ chia. */}
      <Slider value={[pos]} onValueChange={([v]) => setPos(v)} min={0} max={100} step={1} thumbLabel={`${beforeLabel} / ${afterLabel}`} className="mt-4" />
      <figcaption className="mt-3 text-center text-sm text-muted-foreground">{alt}</figcaption>
    </figure>
  )
}
