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
  // Radix giữ nút kéo (32px) trong khung nên tâm nút lệch khỏi pos%: 16px ở 0%, 0 ở giữa, -16px ở 100%.
  // Đường chia và phần cắt ảnh dùng cùng độ lệch để luôn trùng tâm nút.
  const edge = `calc(${pos}% + ${16 - 0.32 * pos}px)`
  return (
    <figure className="not-prose lg:-mx-16">
      <div className="relative aspect-[16/10] overflow-hidden rounded-block border border-border bg-muted select-none">
        <Image src={after} alt={`${alt} (${afterLabel})`} fill sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 calc(100% - ${edge}) 0 0)` }}>
          <Image src={before} alt={`${alt} (${beforeLabel})`} fill sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-background shadow" style={{ left: edge }} />
        <Badge variant="outline" className="absolute top-3 left-3 bg-background/90">{beforeLabel}</Badge>
        <Badge variant="outline" className="absolute top-3 right-3 bg-background/90">{afterLabel}</Badge>
        {/* Slider shadcn phủ cả khung: bấm hay kéo chỗ nào cũng được; nút kéo là vòng tròn trên đường chia. */}
        <Slider
          value={[pos]}
          onValueChange={([v]) => setPos(v)}
          min={0}
          max={100}
          step={1}
          thumbLabel={`${beforeLabel} / ${afterLabel}`}
          className="absolute inset-0 h-full cursor-ew-resize **:data-[slot=slider-range]:bg-transparent **:data-[slot=slider-thumb]:size-8 **:data-[slot=slider-thumb]:border **:data-[slot=slider-thumb]:border-border **:data-[slot=slider-track]:bg-transparent"
        />
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted-foreground">{alt}</figcaption>
    </figure>
  )
}
