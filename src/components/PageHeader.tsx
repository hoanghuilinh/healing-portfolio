import { Badge } from "@/components/ui/badge"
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

/** Nhãn nhỏ (thẻ, kỹ năng, tag): `Badge` outline của shadcn, chữ nhạt. */
export function Chip({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <Badge variant="outline" className={cn("h-auto min-h-5 max-w-full px-2.5 font-normal whitespace-normal wrap-anywhere text-muted-foreground", className)}>
      {children}
    </Badge>
  )
}

/** Nhãn "Nội dung mẫu": hiện khi mục đang là dữ liệu giả, nhắc thay trước khi công khai. */
export function SampleBadge({ locale }: { locale: "vi" | "en" }) {
  return (
    <Badge variant="secondary" className="bg-muted text-[10px] tracking-wide text-muted-foreground uppercase">
      {locale === "vi" ? "Mẫu" : "Sample"}
    </Badge>
  )
}
