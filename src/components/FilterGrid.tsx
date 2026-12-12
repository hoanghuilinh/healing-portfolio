"use client"

import { useId, useState } from "react"
import { cn } from "@/lib/utils"

/**
 * Lưới có bộ lọc. Thẻ được dựng sẵn ở server (children), client chỉ ẩn hiện.
 * Bộ lọc là nhóm radio có sẵn của trình duyệt (phím mũi tên, Tab, trình đọc màn hình
 * đều sẵn), không dùng Radix ToggleGroup để bớt khoảng 10 KB JS.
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
  const name = useId()
  const visible = cats.map((c) => value === "all" || c.includes(value))
  const count = visible.filter(Boolean).length
  return (
    <div className="flex flex-col gap-6">
      <h2 className="sr-only">{label}</h2>
      {options.length > 1 && (
        <div role="radiogroup" aria-label={label} className="flex flex-wrap justify-start gap-1.5">
          {[{ value: "all", label: allLabel }, ...options].map((o) => (
            <label
              key={o.value}
              className="relative inline-flex h-8 min-w-8 cursor-pointer items-center justify-center rounded-full border border-border px-3.5 text-sm font-medium whitespace-nowrap transition-colors hover:not-has-checked:bg-muted hover:not-has-checked:text-foreground has-checked:border-primary has-checked:bg-primary has-checked:text-primary-foreground has-focus-visible:border-ring has-focus-visible:ring-[3px] has-focus-visible:ring-ring/30 motion-reduce:transition-none"
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={value === o.value}
                onChange={() => setValue(o.value)}
                className="sr-only"
              />
              {o.label}
            </label>
          ))}
        </div>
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
