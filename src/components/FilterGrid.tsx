"use client"

import { useRef, useState } from "react"
import { scopedViewTransition } from "@/lib/view-transition"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

/**
 * Lưới có bộ lọc. Thẻ được dựng sẵn ở server (children), client chỉ ẩn hiện.
 * Bộ lọc là `ToggleGroup` chọn một của shadcn, giữ nguyên style gốc (`variant="outline"`, `spacing={0}`: các mục dính liền thành một khối,
 * mục đang chọn nền `muted`), không chèn class màu hay bo góc để khỏi trông như một hàng nút rời.
 * Radix: vai trò radiogroup và radio.
 * Luôn có một mục được chọn (bấm lại mục đang chọn không bỏ chọn).
 * Focus vào mục nào thì chọn mục đó (phím mũi tên chuyển và chọn luôn, như nhóm radio chuẩn); Tab vào nhóm rơi đúng mục đang chọn nên không đổi bộ lọc.
 * cats[i] là danh sách nhóm của thẻ thứ i.
 * unit = [số ít, số nhiều]: trình đọc màn hình đọc "6 khoảnh khắc" thay vì số trơn.
 */
export function FilterGrid({
  label,
  allLabel,
  options,
  cats,
  unit,
  className,
  children,
}: {
  label: string
  allLabel: string
  options: { value: string; label: string }[]
  cats: string[][]
  unit: string[]
  className?: string
  children: React.ReactNode[]
}) {
  const [value, setValue] = useState("all")
  const list = useRef<HTMLUListElement>(null)
  // E3 (reviews/animation_v01.html): đổi bộ lọc thì thẻ còn lại trượt về chỗ mới, thẻ ẩn hiện mờ dần.
  // Tên view-transition chỉ đặt trong lúc đổi, để không tách thẻ ra khi chuyển trang.
  const choose = (v: string) => {
    if (v === value) return
    scopedViewTransition(
      () => setValue(v),
      () => {
        const items = [...(list.current?.children ?? [])] as HTMLElement[]
        items.forEach((li, i) => {
          li.style.viewTransitionName = `filter-${i}`
          li.style.setProperty("view-transition-class", "filter-item")
        })
        return () => items.forEach((li) => (li.style.viewTransitionName = ""))
      }
    )
  }
  const visible = cats.map((c) => value === "all" || c.includes(value))
  const count = visible.filter(Boolean).length
  return (
    <div className="flex flex-col gap-6">
      <h2 className="sr-only">{label}</h2>
      {options.length > 1 && (
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={0}
          value={value}
          onValueChange={(v) => v && choose(v)}
          aria-label={label}
          className="flex-wrap"
        >
          {[{ value: "all", label: allLabel }, ...options].map((o) => (
            <ToggleGroupItem
              key={o.value}
              value={o.value}
              onFocus={() => choose(o.value)}
            >
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <p className="sr-only" aria-live="polite">
        {count} {count === 1 ? unit[0] : unit[1]}
      </p>
      <ul ref={list} className={cn("grid gap-4", className)}>
        {children.map((child, i) => (
          <li key={i} hidden={!visible[i]} className="[&>*]:h-full">
            {child}
          </li>
        ))}
      </ul>
    </div>
  )
}
