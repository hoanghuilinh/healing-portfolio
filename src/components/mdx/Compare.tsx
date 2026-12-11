"use client"

import Image from "next/image"
import { useId, useState } from "react"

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
  const id = useId()
  return (
    <figure className="not-prose lg:-mx-16">
      <div className="relative aspect-[16/10] overflow-hidden rounded-block border border-border bg-muted select-none has-[input:focus-visible]:ring-2 has-[input:focus-visible]:ring-ring has-[input:focus-visible]:ring-offset-2 has-[input:focus-visible]:ring-offset-background">
        <Image src={after} alt={`${alt} (${afterLabel})`} fill sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
        <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - pos}% 0 0)` }}>
          <Image src={before} alt={`${alt} (${beforeLabel})`} fill sizes="(min-width: 1024px) 896px, 100vw" className="object-cover" />
        </div>
        <div aria-hidden className="pointer-events-none absolute inset-y-0 w-0.5 bg-background shadow" style={{ left: `${pos}%` }}>
          <span className="absolute top-1/2 left-1/2 size-8 -translate-1/2 rounded-full border border-border bg-background shadow-md" />
        </div>
        <span className="absolute top-3 left-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium">{beforeLabel}</span>
        <span className="absolute top-3 right-3 rounded-full bg-background/90 px-2.5 py-1 text-xs font-medium">{afterLabel}</span>
        <label htmlFor={id} className="sr-only">
          {beforeLabel} / {afterLabel}
        </label>
        <input
          id={id}
          type="range"
          min={0}
          max={100}
          value={pos}
          onChange={(e) => setPos(Number(e.target.value))}
          className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0 focus-visible:opacity-0"
        />
      </div>
      <figcaption className="mt-3 text-center text-sm text-muted-foreground">{alt}</figcaption>
    </figure>
  )
}
