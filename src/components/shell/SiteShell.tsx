import { ViewTransition } from "react"
import { getDict } from "@/i18n"
import type { Locale } from "@/lib/routes"
import { SidebarNav } from "@/components/shell/SidebarNav"
import { TopBar } from "@/components/shell/TopBar"
import { SiteFooter } from "@/components/shell/SiteFooter"
import { PanelScroll } from "@/components/shell/PanelScroll"
import { RevealOnScroll } from "@/components/shell/RevealOnScroll"

/**
 * Khung lấy từ Framer: sidebar tối cố định bên trái, ánh xanh ở đáy.
 * Từ lg: tấm nền trắng cố định (cách mép 8px, bo 20px), header đứng yên,
 * chỉ nội dung trong tấm nền cuộn. Dưới lg: cuộn cả trang như bình thường,
 * header dính trên cùng (cuộn trong khung trên điện thoại làm hỏng thanh địa chỉ
 * và kéo để tải lại).
 */
export function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = getDict(locale)
  const labels = { nav: t.nav, theme: t.ui.theme, switchTo: t.ui.switchTo, detail: t.ui.detail, search: t.search }

  return (
    <div className="min-h-dvh">
      <div aria-hidden className="shell-glow fixed inset-0 -z-10 hidden lg:block print:hidden" />
      <a
        href="#main"
        className="fixed top-2 left-2 z-50 -translate-y-20 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:translate-y-0"
      >
        {t.nav.skip}
      </a>
      <aside aria-label={t.meta.siteName} className="fixed inset-y-0 left-0 hidden w-64 text-sidebar-foreground lg:block print:hidden">
        <SidebarNav locale={locale} nav={t.nav} />
      </aside>
      <div className="flex min-h-dvh flex-col bg-background lg:fixed lg:inset-y-2 lg:right-2 lg:left-64 lg:min-h-0 lg:overflow-hidden lg:rounded-panel lg:shadow-sm print:static print:block">
        <TopBar locale={locale} labels={labels} />
        <PanelScroll>
          <ViewTransition update="page-fade" default="none">
            <main id="main" tabIndex={-1} className="flex-1 outline-none">
              {children}
            </main>
          </ViewTransition>
          <SiteFooter locale={locale} />
          <RevealOnScroll />
        </PanelScroll>
      </div>
    </div>
  )
}
