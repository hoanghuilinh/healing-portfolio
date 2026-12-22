// Hình minh hoạ vẽ bằng SVG trong bài viết: màu lấy từ token (fill-primary, stroke-border...), nên tự đổi theo sáng tối.
// Chữ trong hình truyền từ MDX để bản VI và EN tự viết lời của mình. Đây là sơ đồ minh hoạ ý, không phải số đo.
import { cn } from "@/lib/utils"

function Frame({ alt, caption, children, className }: { alt: string; caption?: string; children: React.ReactNode; className?: string }) {
  return (
    <figure className="not-prose">
      <div role="img" aria-label={alt} className={cn("rounded-lg border border-border bg-muted/40 p-4 sm:p-6", className)}>
        {children}
      </div>
      {caption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}

/** Bảng giá ba gói xếp theo hai thứ tự: gói nhìn thấy đầu tiên (viền đậm) làm thước đo cho gói giữa. */
export function PricingAnchor({
  alt,
  caption,
  a,
  b,
  aNote,
  bNote,
  prices,
  first,
}: {
  alt: string
  caption?: string
  /** Tên hai cách xếp. */
  a: string
  b: string
  /** Cảm nhận về gói giữa ở mỗi cách xếp. */
  aNote: string
  bNote: string
  /** Giá gói thấp, giữa, cao. */
  prices: [string, string, string]
  /** Nhãn đánh dấu gói nhìn thấy đầu tiên. */
  first: string
}) {
  const [low, mid, high] = prices
  const groups = [
    { title: a, note: aNote, order: [low, mid, high] },
    { title: b, note: bNote, order: [high, mid, low] },
  ]
  return (
    <Frame alt={alt} caption={caption} className="grid gap-6 sm:grid-cols-2">
      {groups.map((g) => (
        <svg key={g.title} viewBox="0 0 300 210" className="h-auto w-full" aria-hidden="true">
          <text x="150" y="18" textAnchor="middle" className="fill-foreground text-[15px] font-semibold">
            {g.title}
          </text>
          {g.order.map((price, i) => {
            const x = 6 + i * 98
            const isFirst = i === 0
            const isMid = i === 1
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="40"
                  width="90"
                  height="110"
                  rx="10"
                  className={cn(isMid ? "fill-primary/10" : "fill-card", isFirst ? "stroke-primary" : "stroke-border")}
                  strokeWidth={isFirst ? 3 : 1.5}
                />
                <rect x={x + 18} y="60" width="54" height="6" rx="3" className="fill-muted-foreground/40" />
                <text x={x + 45} y="104" textAnchor="middle" className={cn("text-[18px] font-semibold tabular-nums", isMid ? "fill-primary" : "fill-foreground")}>
                  {price}
                </text>
                <rect x={x + 22} y="124" width="46" height="6" rx="3" className="fill-muted-foreground/25" />
                {isFirst && (
                  <text x={x + 45} y="170" textAnchor="middle" className="fill-primary text-[13px] font-semibold">
                    {first}
                  </text>
                )}
              </g>
            )
          })}
          <text x="150" y="200" textAnchor="middle" className="fill-muted-foreground text-[14px]">
            {g.note}
          </text>
        </svg>
      ))}
    </Frame>
  )
}

/** Thời gian quyết định theo số lựa chọn: luật Hick (log₂(n + 1)) so với dò từng mục (đường thẳng). */
export function HickCurve({
  alt,
  caption,
  x,
  y,
  hick,
  linear,
}: {
  alt: string
  caption?: string
  /** Tên trục ngang, trục dọc. */
  x: string
  y: string
  /** Nhãn hai đường, đặt ở cuối đường. */
  hick: string
  linear: string
}) {
  const W = 440
  const H = 280
  const L = 36
  const R = 120
  const T = 16
  const B = 44
  const N = 32
  const YMAX = 8
  const px = (n: number) => L + (n / N) * (W - L - R)
  const py = (v: number) => H - B - (v / YMAX) * (H - T - B)
  const hickPts = Array.from({ length: N + 1 }, (_, n) => `${px(n).toFixed(1)},${py(Math.log2(n + 1)).toFixed(1)}`).join(" ")
  const lin = (n: number) => n / 4
  const ticks = [1, 8, 16, 24, 32]
  return (
    <Frame alt={alt} caption={caption}>
      <svg viewBox={`0 0 ${W} ${H}`} className="mx-auto h-auto w-full max-w-[520px]" aria-hidden="true">
        {/* Trục: nét mảnh, màu viền */}
        <line x1={L} y1={T} x2={L} y2={H - B} className="stroke-border" strokeWidth="1.5" />
        <line x1={L} y1={H - B} x2={W - R} y2={H - B} className="stroke-border" strokeWidth="1.5" />
        {ticks.map((n) => (
          <text key={n} x={px(n)} y={H - B + 18} textAnchor="middle" className="fill-muted-foreground text-[12px] tabular-nums">
            {n}
          </text>
        ))}
        <text x={(L + W - R) / 2} y={H - 6} textAnchor="middle" className="fill-muted-foreground text-[13px]">
          {x}
        </text>
        <text x={14} y={(T + H - B) / 2} textAnchor="middle" transform={`rotate(-90 14 ${(T + H - B) / 2})`} className="fill-muted-foreground text-[13px]">
          {y}
        </text>
        {/* Dò từng mục: đường thẳng, nét đứt */}
        <line x1={px(0)} y1={py(0)} x2={px(N)} y2={py(lin(N))} className="stroke-muted-foreground" strokeWidth="2" strokeDasharray="6 5" strokeLinecap="round" />
        {/* Luật Hick: đường cong log */}
        <polyline points={hickPts} fill="none" className="stroke-primary" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx={px(N)} cy={py(Math.log2(N + 1))} r="4" className="fill-primary stroke-card" strokeWidth="2" />
        <text x={px(N) + 10} y={py(Math.log2(N + 1)) + 4} className="fill-foreground text-[13px] font-semibold">
          {hick}
        </text>
        <text x={px(N) + 10} y={py(lin(N)) + 4} className="fill-muted-foreground text-[13px]">
          {linear}
        </text>
      </svg>
    </Frame>
  )
}

/** Tỉ lệ phần trăm của vài nhóm, thanh ngang có ghi số ở đầu thanh. Số liệu thật, nguồn ghi trong caption. */
export function PercentBars({
  alt,
  caption,
  items,
}: {
  alt: string
  caption?: string
  /** `highlight`: thanh cần chú ý, tô màu nhấn; các thanh còn lại màu trung tính. */
  items: { label: string; value: number; highlight?: boolean }[]
}) {
  return (
    <Frame alt={alt} caption={caption}>
      <div aria-hidden="true" className="mx-auto flex max-w-[520px] flex-col gap-4">
        {items.map((it) => (
          <div key={it.label} className="flex flex-col gap-1.5">
            <span className="text-sm text-muted-foreground">{it.label}</span>
            <div className="flex items-center gap-3">
              <svg viewBox="0 0 100 5" preserveAspectRatio="none" className="h-5 min-w-0 flex-1">
                <rect x="0" y="0" width={it.value} height="5" className={it.highlight ? "fill-primary" : "fill-muted-foreground/50"} />
              </svg>
              <span className="w-12 text-sm font-semibold text-foreground tabular-nums">{it.value}%</span>
            </div>
          </div>
        ))}
      </div>
    </Frame>
  )
}
