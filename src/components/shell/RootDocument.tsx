import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { ThemeProvider } from "@/components/shell/ThemeProvider"
import { SiteShell } from "@/components/shell/SiteShell"
import { geistMono, inter } from "@/lib/fonts"
import { cn } from "@/lib/utils"
import type { Locale } from "@/lib/routes"
import "@/app/globals.css"

export function RootDocument({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  return (
    <html lang={locale} suppressHydrationWarning className={cn("antialiased", inter.variable, geistMono.variable)}>
      <body className="min-h-dvh bg-background font-sans text-foreground">
        <ThemeProvider>
          <TooltipProvider>
            <SiteShell locale={locale}>{children}</SiteShell>
            <Toaster />
          </TooltipProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
