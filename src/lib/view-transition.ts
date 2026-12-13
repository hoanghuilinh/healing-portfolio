import { flushSync } from "react-dom"

/**
 * View Transition cục bộ cho một thay đổi trong trang (E3 bộ lọc, E4 thanh bên), ngoài
 * chuyển trang của React. `prepare` đặt view-transition-name trước khi chụp và trả hàm dọn,
 * để các tên này không lọt vào lần đổi trang sau. Trình duyệt không hỗ trợ hoặc máy giảm
 * chuyển động thì đổi tức thì.
 */
export function scopedViewTransition(update: () => void, prepare?: () => () => void) {
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update()
    return
  }
  const cleanup = prepare?.()
  const vt = document.startViewTransition(() => flushSync(update))
  vt.finished.finally(() => cleanup?.())
}
