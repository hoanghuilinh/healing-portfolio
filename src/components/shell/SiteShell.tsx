import { getLab } from "@/lib/content"
import { getDict } from "@/i18n"
import type { Locale } from "@/lib/routes"
import { SidebarNav } from "@/components/shell/SidebarNav"
import { TopBar } from "@/components/shell/TopBar"
import { SiteFooter } from "@/components/shell/SiteFooter"

/**
 * Khung lấy từ Framer: sidebar tối cố định bên trái, ánh xanh ở đáy,
 * nội dung nằm trong tấm nền bo góc 20px.
 */
export async function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = getDict(locale)
  const lab = await getLab()
  const labLinks = lab.filter((l) => l.featured).slice(0, 2).map((l) => ({ name: l.name, url: l.url }))
  const labels = { nav: t.nav, newTab: t.ui.newTab, theme: t.ui.theme, switchTo: t.ui.switchTo, detail: t.ui.detail }

  return (
    <div className="min-h-dvh">
      <div aria-hidden className="shell-glow fixed inset-0 -z-10 hidden lg:block" />
      <a
        href="#main"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <aside aria-label={t.meta.siteName} className="fixed inset-y-0 left-0 hidden w-64 text-sidebar-foreground lg:block">
        <SidebarNav locale={locale} nav={t.nav} newTab={t.ui.newTab} labLinks={labLinks} />
      </aside>
      <div className="lg:py-2 lg:pr-2 lg:pl-64">
        <div className="min-h-dvh bg-background lg:min-h-[calc(100dvh-1rem)] lg:rounded-[20px] lg:shadow-sm">
          <TopBar locale={locale} labels={labels} labLinks={labLinks} />
          <main id="main" tabIndex={-1} className="outline-none">
            {children}
          </main>
          <SiteFooter locale={locale} />
        </div>
      </div>
    </div>
  )
}
