import { FigureZoom } from "@/components/mdx/FigureZoom"
import { VideoPlayer } from "@/components/mdx/VideoPlayer"
import Image from "next/image"
import { cn } from "@/lib/utils"
import { imageSize } from "@/lib/image-size"
import { slugify } from "@/lib/text"
import { CircleInfoIcon, LightbulbIcon, QuoteIcon } from "@healing-icons/react"
import { Compare } from "@/components/mdx/Compare"
import { Alert, AlertDescription } from "@/components/ui/alert"

const TONES = {
  insight: { icon: LightbulbIcon, cls: "border-brand/30 bg-brand-soft" },
  note: { icon: CircleInfoIcon, cls: "border-border bg-muted" },
} as const

export function Callout({ tone = "note", children }: { tone?: keyof typeof TONES; children: React.ReactNode }) {
  const t = TONES[tone] ?? TONES.note
  const Icon = t.icon
  return (
    <Alert role="note" className={cn("not-prose rounded-block p-4 text-[0.95rem] leading-relaxed sm:p-5", t.cls)}>
      <Icon size={20} className="text-brand-foreground" />
      <AlertDescription className="!text-pretty text-[0.95rem] leading-relaxed text-foreground [&>p+p]:mt-2">{children}</AlertDescription>
    </Alert>
  )
}

export async function Figure({
  src,
  alt,
  caption,
  size = "normal",
  frame = "soft",
  zoomParam,
  zoomAreas,
}: {
  src: string
  alt: string
  caption?: string
  size?: "normal" | "wide"
  frame?: "soft" | "none"
  /** Tên tham số địa chỉ mở sẵn ảnh lớn, ví dụ "brand" cho `?brand=violet`. */
  zoomParam?: string
  /** Vùng khoanh theo khoá: [x, y, rộng, cao] tính bằng % ảnh. */
  zoomAreas?: Record<string, [number, number, number, number]>
}) {
  const { width, height } = await imageSize(src)
  return (
    <figure className={cn("not-prose", size === "wide" && "lg:-mx-16")}>
      <FigureZoom
        param={zoomParam}
        areas={zoomAreas}
        src={src}
        alt={alt}
        width={width}
        height={height}
        className={cn("h-auto w-full rounded-block", frame === "soft" && "border border-border bg-muted")}
      />
      {caption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}

/** Video ngắn không tiếng (mp4, thêm webm nếu có); kích thước lấy theo ảnh poster. */
/** Phụ đề dạng data URL WebVTT: không cần file .vtt riêng, câu chữ nằm cùng bài. */
function toVttDataUrl(cues: { start: number; end: number; text: string }[]) {
  const time = (s: number) => {
    const m = Math.floor(s / 60)
    return `${String(m).padStart(2, "0")}:${(s - m * 60).toFixed(3).padStart(6, "0")}`
  }
  const body = cues.map((c, i) => `${i + 1}\n${time(c.start)} --> ${time(c.end)}\n${c.text}`).join("\n\n")
  return `data:text/vtt;charset=utf-8,${encodeURIComponent(`WEBVTT\n\n${body}\n`)}`
}

export async function Video({
  src,
  webm,
  poster,
  label,
  caption,
  cues,
}: {
  src: string
  /** Phụ đề theo giây, viết ngay trong bài (sửa được trong Keystatic); đổi thành WebVTT khi dựng trang. */
  cues?: { start: number; end: number; text: string }[]
  webm?: string
  poster: string
  /** Mô tả nội dung video cho trình đọc màn hình. */
  label: string
  caption?: string
}) {
  const { width, height } = await imageSize(poster)
  const portrait = height > width
  const captions = cues?.length ? toVttDataUrl(cues) : undefined
  return (
    <figure className="not-prose">
      <div className={cn("mx-auto", portrait ? "max-w-72" : "w-full")}>
        {/* Video dọc là màn điện thoại: bo góc theo màn hình máy thay vì 12px. */}
        <VideoPlayer
          src={src}
          webm={webm}
          poster={poster}
          label={label}
          captions={captions}
          zoomable={!portrait}
          width={width}
          height={height}
          className={cn("block h-auto w-full border border-border bg-muted", portrait ? "rounded-[2rem]" : "rounded-block")}
        />
      </div>
      {caption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}

export function Quote({ who, role, children }: { who: string; role?: string; children: React.ReactNode }) {
  return (
    <figure className="not-prose rounded-block border border-border p-5 sm:p-6">
      <QuoteIcon size={22} className="text-brand-foreground" />
      <blockquote className="mt-3 text-lg leading-relaxed font-medium tracking-tight text-balance">{children}</blockquote>
      <figcaption className="mt-4 text-sm text-muted-foreground">
        <span className="font-medium text-foreground">{who}</span>
        {role && <span>, {role}</span>}
      </figcaption>
    </figure>
  )
}

export function Steps({ items }: { items: { title: string; text: string }[] }) {
  return (
    <ol className="not-prose grid gap-3 sm:grid-cols-2">
      {items.map((s, i) => (
        <li key={i} className="rounded-block border border-border p-4">
          <span className="text-xs font-semibold text-brand-foreground tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          <p className="mt-1 font-semibold">{s.title}</p>
          <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{s.text}</p>
        </li>
      ))}
    </ol>
  )
}

export function Metrics({ items }: { items: { value: string; label: string }[] }) {
  return (
    <dl className="not-prose grid gap-3 sm:grid-cols-3">
      {items.map((m, i) => (
        <div key={i} className="rounded-block bg-brand-soft p-4">
          <dt className="sr-only">{m.label}</dt>
          <dd className="text-2xl font-semibold tracking-tight text-brand-foreground">{m.value}</dd>
          <dd className="mt-1 text-sm text-muted-foreground">{m.label}</dd>
        </div>
      ))}
    </dl>
  )
}

export async function Gallery({
  items,
  columns = 2,
  caption,
}: {
  items: { src: string; alt: string }[]
  /** Keystatic ghi dạng chuỗi ("3"), MDX viết tay dạng số. */
  columns?: 2 | 3 | "2" | "3"
  caption?: string
}) {
  const sizes = await Promise.all(items.map((i) => imageSize(i.src)))
  const single = items.length === 1
  return (
    <figure className="not-prose lg:-mx-16">
      <div className={cn("grid gap-3", !single && (Number(columns) === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2"))}>
        {items.map((it, i) => (
          <Image
            key={it.src}
            src={it.src}
            alt={it.alt}
            width={sizes[i].width}
            height={sizes[i].height}
            sizes={single ? "(min-width: 1024px) 896px, 100vw" : "(min-width: 640px) 33vw, 100vw"}
            className="h-auto w-full rounded-block border border-border bg-muted"
          />
        ))}
      </div>
      {caption && <figcaption className="mt-3 text-center text-sm text-muted-foreground">{caption}</figcaption>}
    </figure>
  )
}

function H2({ children }: { children?: React.ReactNode }) {
  const text = typeof children === "string" ? children : String(children ?? "")
  return <h2 id={slugify(text)}>{children}</h2>
}

function A(props: React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  const external = props.href?.startsWith("http")
  return <a {...props} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})} />
}

export const mdxComponents = { Callout, Figure, Video, Quote, Steps, Metrics, Gallery, Compare, h2: H2, a: A }
