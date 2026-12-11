import { cn } from "@/lib/utils"

export function PageHeader({ title, lead, children, className }: { title: string; lead?: string; children?: React.ReactNode; className?: string }) {
  return (
    <header className={cn("flex flex-col gap-3 pt-10 pb-8 sm:pt-14", className)}>
      <h1 className="text-3xl font-semibold tracking-tight text-balance sm:text-4xl">{title}</h1>
      {lead && <p className="max-w-2xl text-base leading-relaxed text-pretty text-muted-foreground sm:text-lg">{lead}</p>}
      {children}
    </header>
  )
}

export function SectionTitle({ children, action, id }: { children: React.ReactNode; action?: React.ReactNode; id?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 id={id} className="text-sm font-medium text-muted-foreground">
        {children}
      </h2>
      {action}
    </div>
  )
}

export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-0.5 text-xs text-muted-foreground", className)}>
      {children}
    </span>
  )
}

/** Nhãn "Nội dung mẫu": hiện khi mục đang là dữ liệu giả, nhắc thay trước khi công khai. */
export function SampleBadge({ locale }: { locale: "vi" | "en" }) {
  return (
    <span className="inline-flex items-center rounded-full bg-muted px-2 py-0.5 text-[10px] font-medium tracking-wide tabular-nums text-muted-foreground uppercase">
      {locale === "vi" ? "Mẫu" : "Sample"}
    </span>
  )
}
