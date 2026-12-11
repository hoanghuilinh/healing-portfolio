"use client"

import { useEffect, useRef, useState } from "react"
import { ArrowsExpandDiagonalIcon, MediaPauseIcon, MediaPlayIcon } from "@healing-icons/react"
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog"

const LABELS = {
  vi: { play: "Phát video", pause: "Tạm dừng video", zoom: "Xem video cỡ lớn", close: "Đóng" },
  en: { play: "Play video", pause: "Pause video", zoom: "View larger video", close: "Close" },
}

/**
 * Video ngắn không tiếng, lặp lại. Tự phát khi lọt vào màn hình, trừ khi máy bật
 * giảm chuyển động; luôn có nút tạm dừng (WCAG 2.2.2).
 */
export function VideoPlayer({
  src,
  webm,
  poster,
  label,
  width,
  height,
  chapters,
  zoomable,
  className,
}: {
  src: string
  webm?: string
  poster: string
  label: string
  width: number
  height: number
  /** Nhãn hiện ở góc trên theo thời điểm (giây), ví dụ đổi từ phía nghệ sĩ sang phía fan. */
  chapters?: { at: number; label: string }[]
  /** Có nút xem cỡ lớn trong Dialog (video ngang, nhiều chi tiết nhỏ trên màn hẹp). */
  zoomable?: boolean
  className?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [lang, setLang] = useState<"vi" | "en">("vi")
  // Người xem tự bấm tạm dừng thì không tự phát lại khi cuộn.
  const userPaused = useRef(false)
  const [chapter, setChapter] = useState(0)
  const [reduced, setReduced] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    setLang(document.documentElement.lang === "en" ? "en" : "vi")
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) video.play().catch(() => {})
        else if (!entry.isIntersecting) video.pause()
      },
      { threshold: 0.4 },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [])

  function toggle() {
    const video = ref.current
    if (!video) return
    if (video.paused) {
      userPaused.current = false
      video.play().catch(() => {})
    } else {
      userPaused.current = true
      video.pause()
    }
  }

  const t = LABELS[lang]
  const Icon = playing ? MediaPauseIcon : MediaPlayIcon

  const ROUND =
    "grid size-10 place-items-center rounded-full border border-border bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"

  return (
    <div>
      {chapters && chapters.length > 0 && (
        // Đặt trên video để không che nội dung; chỉ để nhìn, nội dung từng đoạn đã nằm trong aria-label của video.
        <p aria-hidden="true" className="mb-2 flex justify-center">
          <span className="rounded-full border border-border bg-background px-3 py-1 text-xs font-medium whitespace-nowrap text-foreground">
            {chapters[chapter]?.label}
          </span>
        </p>
      )}
      <div className="relative">
        <video
          ref={ref}
          className={className}
          width={width}
          height={height}
          poster={poster}
          aria-label={label}
          muted
          loop
          playsInline
          preload="metadata"
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onTimeUpdate={
            chapters
              ? (e) => {
                  const now = e.currentTarget.currentTime
                  const i = chapters.findLastIndex((c) => now >= c.at)
                  setChapter(Math.max(0, i))
                }
              : undefined
          }
        >
          {webm && <source src={webm} type="video/webm" />}
          <source src={src} type="video/mp4" />
        </video>
        <div className="absolute right-3 bottom-3 flex gap-2">
          {zoomable && (
            <Dialog
              onOpenChange={(o) => {
                if (!o) return
                ref.current?.pause()
                setReduced(window.matchMedia("(prefers-reduced-motion: reduce)").matches)
              }}
            >
              <DialogTrigger asChild>
                <button type="button" aria-label={t.zoom} className={ROUND}>
                  <ArrowsExpandDiagonalIcon size={18} aria-hidden="true" />
                </button>
              </DialogTrigger>
              <DialogContent
                closeLabel={t.close}
                className="flex w-[calc(100vw-2rem)] max-w-none flex-col gap-3 p-3 sm:max-w-[min(96vw,1600px)] sm:p-4"
              >
                <DialogTitle className="sr-only">{t.zoom}</DialogTitle>
                <DialogDescription className="sr-only">{label}</DialogDescription>
                {/* Trong Dialog có thanh điều khiển của trình duyệt; tự phát vì người xem đã chủ động bấm, trừ khi máy bật giảm chuyển động. */}
                {/* Màn hẹp: video rộng hơn khung, cuộn ngang để đọc chi tiết (giống ảnh phóng to). */}
                <div className="mt-8 min-h-0 overflow-auto" tabIndex={0}>
                  <video
                    className="block h-auto max-h-[calc(100dvh-7rem)] w-full rounded-block max-sm:w-[56rem] max-sm:max-w-none max-sm:max-h-none"
                    width={width}
                    height={height}
                    poster={poster}
                    aria-label={label}
                    muted
                    loop
                    playsInline
                    autoPlay={!reduced}
                    controls
                  >
                    <source src={src} type="video/mp4" />
                  </video>
                </div>
              </DialogContent>
            </Dialog>
          )}
          <button type="button" onClick={toggle} aria-label={playing ? t.pause : t.play} className={ROUND}>
            <Icon size={20} aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  )
}
