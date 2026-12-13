import { ViewTransition } from "react"
import { getDict } from "@/i18n"
import { getProfile } from "@/lib/content"
import type { Locale } from "@/lib/routes"
import { SidebarNav, type SidebarLabels } from "@/components/shell/SidebarNav"
import { TopBar } from "@/components/shell/TopBar"
import { SiteFooter } from "@/components/shell/SiteFooter"
import { PanelScroll } from "@/components/shell/PanelScroll"
import { RevealOnScroll } from "@/components/shell/RevealOnScroll"
import { SearchProvider } from "@/components/shell/SearchCommand"
import { Sidebar, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"

/**
 * Khung lấy từ Framer: sidebar tối bên trái (shadcn `Sidebar`, `inset`, thu gọn còn icon bằng nút cạnh
 * breadcrumb hoặc Ctrl+B / ⌘B), ánh xanh ở đáy. Từ lg: tấm nền cố định (cách mép 8px), header đứng yên,
 * chỉ nội dung trong tấm nền cuộn; mép trái tấm nền theo bề rộng thanh bên (`peer-data-[state=collapsed]`).
 * Dưới lg: không có thanh bên (menu trượt ở header), cuộn cả trang, header dính trên cùng.
 */
export async function SiteShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const t = getDict(locale)
  const profile = await getProfile()
  const labels: SidebarLabels = {
    nav: t.nav,
    theme: t.ui.theme,
    themeLight: t.ui.themeLight,
    themeDark: t.ui.themeDark,
    switchTo: t.ui.switchTo,
  }
  const sidebarProfile = { name: profile.name, avatar: profile.avatar, available: profile.availability !== "busy" }

  return (
    <SearchProvider locale={locale} labels={t.search}>
      <TooltipProvider delayDuration={300}>
        <SidebarProvider className="min-h-dvh">
          <div aria-hidden className="shell-glow fixed inset-0 -z-10 hidden lg:block print:hidden" />
          <a
            href="#main"
            className="fixed top-2 left-2 z-50 -translate-y-20 rounded-xl bg-primary px-4 py-2 text-sm font-medium text-primary-foreground focus:translate-y-0"
          >
            {t.nav.skip}
          </a>
          <Sidebar variant="inset" collapsible="icon" role="complementary" aria-label={t.meta.siteName} className="print:hidden">
            <SidebarNav locale={locale} labels={labels} profile={sidebarProfile} />
          </Sidebar>
          <div data-shell-panel className="flex min-h-dvh w-full min-w-0 flex-col bg-background lg:fixed lg:w-auto lg:inset-y-2 lg:right-2 lg:left-(--sidebar-width) lg:min-h-0 lg:overflow-hidden lg:rounded-lg lg:shadow-sm lg:peer-data-[state=collapsed]:left-[calc(var(--sidebar-width-icon)+(--spacing(4)))] print:static print:block">
            <TopBar locale={locale} labels={labels} detail={t.ui.detail} profile={sidebarProfile} />
            {/* Đổi trang mờ dần trên cả vùng cuộn: từ lg vùng này đúng bằng khung nhìn nên ảnh chụp
                trang cũ là đúng đoạn đang đọc và khối không trượt khi đổi trang (gắn vào main thì
                main cao cả trang, trình duyệt cho nó trượt từ vị trí đã cuộn về đầu, trông như tự cuộn). */}
            <ViewTransition update="page-fade" default="none">
              <PanelScroll>
                <main id="main" tabIndex={-1} className="flex-1 outline-none">
                  {children}
                </main>
                <SiteFooter locale={locale} />
                <RevealOnScroll />
              </PanelScroll>
            </ViewTransition>
          </div>
        </SidebarProvider>
      </TooltipProvider>
    </SearchProvider>
  )
}
