"use client"

import { useState } from "react"
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group"
import { cn } from "@/lib/utils"

/**
 * Lưới có bộ lọc. Thẻ được dựng sẵn ở server (children), client chỉ ẩn hiện.
 * Bộ lọc là `ToggleGroup` chọn một của shadcn (Radix: vai trò radiogroup và radio).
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
  const visible = cats.map((c) => value === "all" || c.includes(value))
  const count = visible.filter(Boolean).length
  return (
    <div className="flex flex-col gap-6">
      <h2 className="sr-only">{label}</h2>
      {options.length > 1 && (
        <ToggleGroup
          type="single"
          variant="outline"
          spacing={1.5}
          value={value}
          onValueChange={(v) => v && setValue(v)}
          aria-label={label}
          className="flex-wrap"
        >
          {[{ value: "all", label: allLabel }, ...options].map((o) => (
            <ToggleGroupItem
              key={o.value}
              value={o.value}
              onFocus={() => setValue(o.value)}
              className="rounded-full border-border px-3.5 data-[state=on]:border-primary data-[state=on]:bg-primary data-[state=on]:text-primary-foreground data-[state=on]:hover:bg-primary data-[state=on]:hover:text-primary-foreground"
            >
              {o.label}
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
      )}
      <p className="sr-only" aria-live="polite">
        {count} {count === 1 ? unit[0] : unit[1]}
      </p>
      <ul className={cn("grid gap-4", className)}>
        {children.map((child, i) => (
          <li key={i} hidden={!visible[i]} className="[&>*]:h-full">
            {child}
          </li>
        ))}
      </ul>
    </div>
  )
}
