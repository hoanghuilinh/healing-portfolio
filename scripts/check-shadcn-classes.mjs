#!/usr/bin/env node
// Component shadcn giữ style gốc (docs/ui-rules.md): ngoài src/components/ui không chèn bo góc, nền, padding,
// cỡ chữ, độ đậm, bóng lên thẻ shadcn (chỉ class bố cục, sr-only, xuống dòng). Đọc cả thẻ JSX viết nhiều dòng
// và chuỗi trong cn(...). Ngoại lệ có lý do: /* shadcn-ok: lý do */ trong thẻ. In ra file:dòng vi phạm.
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"

const COMPONENTS =
  /<(Button|Badge|Card[A-Za-z]*|Item[A-Za-z]*|Alert[A-Za-z]*|Input|Textarea|Toggle|ToggleGroup|ToggleGroupItem|Separator|Slider|Progress|TooltipContent|DialogContent|SheetContent|Kbd|Checkbox|Label|Field[A-Za-z]*)\b/g
const BANNED = /(^|[\s:"'`])(rounded|bg-|p[xytblrse]?-\d|text-(xs|sm|base|lg|\d?xl)\b|shadow|font-(normal|medium|semibold|bold)\b)/

function files(dir) {
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    if (statSync(p).isDirectory()) return p.endsWith("/ui") || p === "src/components/ui" ? [] : files(p)
    return p.endsWith(".tsx") ? [p] : []
  })
}

/** Cắt thẻ mở từ vị trí `<` tới `>` đóng ở cấp ngoài cùng (bỏ qua > trong {...} và chuỗi). */
function tagAt(src, i) {
  let depth = 0
  let quote = ""
  for (let j = i + 1; j < src.length; j++) {
    const c = src[j]
    if (quote) {
      if (c === quote && src[j - 1] !== "\\") quote = ""
    } else if (c === '"' || c === "'" || c === "`") quote = c
    else if (c === "{") depth++
    else if (c === "}") depth--
    else if (c === ">" && depth === 0) return src.slice(i, j + 1)
  }
  return src.slice(i)
}

const out = []
for (const f of files("src")) {
  const src = readFileSync(f, "utf8")
  for (const m of src.matchAll(COMPONENTS)) {
    const tag = tagAt(src, m.index)
    if (tag.includes("shadcn-ok")) continue
    const cls = tag.match(/className=(\{[\s\S]*\}|"[^"]*")/)
    if (!cls) continue
    const strings = [...cls[1].matchAll(/"([^"]*)"|'([^']*)'|`([^`]*)`/g)].map((s) => s[1] ?? s[2] ?? s[3])
    const bad = strings.flatMap((s) => s.split(/\s+/)).filter((c) => BANNED.test(" " + c))
    if (bad.length) {
      const line = src.slice(0, m.index).split("\n").length
      out.push(`${f}:${line}: <${m[1]}> ${bad.join(" ")}`)
    }
  }
}
if (out.length) console.log(out.join("\n"))
