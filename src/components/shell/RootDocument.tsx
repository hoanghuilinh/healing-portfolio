import { Analytics } from "@vercel/analytics/next"
import { SpeedInsights } from "@vercel/speed-insights/next"
import { ThemeProvider } from "@/components/shell/ThemeProvider"
import { SiteShell } from "@/components/shell/SiteShell"
import { PreviewBar } from "@/components/shell/PreviewBar"
import { geistMono, inter } from "@/lib/fonts"
import { cn } from "@/lib/utils"
import type { Locale } from "@/lib/routes"
import "@/app/globals.css"

export function RootDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} suppressHydrationWarning className={cn("antialiased", inter.variable, geistMono.variable)}>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <ThemeProvider>
          <SiteShell locale={locale}>{children}</SiteShell>
          <PreviewBar locale={locale} />
        </ThemeProvider>
        {/* Chỉ gửi số liệu khi chạy trên Vercel; bật ở tab Analytics và Speed Insights của project.
            Ngoài Vercel (npm start, CI) không gắn: script /_vercel/* trả 404, Lighthouse trừ điểm Best Practices. */}
        {process.env.VERCEL && (
          <>
            <Analytics />
            <SpeedInsights />
          </>
        )}
      </body>
    </html>
  )
}
