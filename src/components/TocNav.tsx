"use client"

import { useEffect, useState } from "react"
import { cn } from "@/lib/utils"
import { Progress } from "@/components/ui/progress"

type Item = { id: string; text: string }

/**
 * Mục lục dính bên phải case study (từ xl): sáng mục đang đọc.
 * Nghe sự kiện cuộn ở pha capture nên chạy cả khi nội dung cuộn trong tấm nền.
 */
export function TocNav({ items, label }: { items: Item[]; label: string }) {
  const [active, setActive] = useState(items[0]?.id)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const els = items.map((i) => document.getElementById(i.id)).filter((e): e is HTMLElement => !!e)
      // Mục đang đọc: tiêu đề cuối cùng đã qua 35% chiều cao khung nhìn
      const passed = els.filter((el) => el.getBoundingClientRect().top < window.innerHeight * 0.35)
      const cur = passed.at(-1) ?? els[0]
      if (cur) setActive(cur.id)
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    // capture: bắt cả sự kiện cuộn của vùng cuộn trong tấm nền
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    update()
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true })
      cancelAnimationFrame(raf)
    }
  }, [items])

  return (
    <nav aria-label={label} className="sticky top-8 flex flex-col gap-3 text-sm">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <ol className="flex flex-col gap-1 border-l border-border">
        {items.map((h) => (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              aria-current={active === h.id ? "location" : undefined}
              className={cn(
                "-ml-px block border-l-2 border-transparent py-1 pl-3 text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:text-foreground focus-visible:underline motion-reduce:transition-none",
                active === h.id && "border-primary font-medium text-foreground",
              )}
            >
              {h.text}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  )
}

/** Thanh tiến độ đọc mảnh, dính ngay dưới header (cuộn cả trang hoặc trong tấm nền đều chạy). */
export function ReadingProgress({ targetId }: { targetId: string }) {
  const [value, setValue] = useState(0)
  useEffect(() => {
    let raf = 0
    const update = () => {
      raf = 0
      const el = document.getElementById(targetId)
      if (!el) return
      const r = el.getBoundingClientRect()
      const scroller = document.querySelector<HTMLElement>("[data-panel-scroll]")
      const panel = scroller && scroller.scrollHeight > scroller.clientHeight ? scroller : null
      // Đo từ mép trên vùng cuộn (tấm nền ở desktop cách mép cửa sổ một khoảng), cuối vùng cuộn luôn là 100%.
      const view = panel ? panel.clientHeight : window.innerHeight
      const top = r.top - (panel ? panel.getBoundingClientRect().top : 0)
      const atEnd = panel
        ? panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2
        : window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
      const p = atEnd ? 1 : Math.min(1, Math.max(0, -top / Math.max(1, r.height - view * 0.6)))
      setValue(Math.round(100 * p))
    }
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update)
    }
    document.addEventListener("scroll", onScroll, { capture: true, passive: true })
    window.addEventListener("resize", onScroll)
    update()
    return () => {
      document.removeEventListener("scroll", onScroll, { capture: true })
      window.removeEventListener("resize", onScroll)
      cancelAnimationFrame(raf)
    }
  }, [targetId])
  // `Progress` gốc của shadcn; ẩn khỏi trình đọc màn hình vì chỉ là chỉ báo thị giác (mục lục đã cho biết đang đọc tới đâu).
  return (
    <div aria-hidden className="sticky top-14 z-20 lg:top-0">
      <Progress size="thin" value={value} />
    </div>
  )
}
