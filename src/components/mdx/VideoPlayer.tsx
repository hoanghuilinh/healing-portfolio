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
const captionLang = (file: string) => (file.includes(".en.") ? "en" : "vi")

export function VideoPlayer({
  src,
  webm,
  poster,
  label,
  width,
  height,
  captions,
  zoomable,
  className,
}: {
  src: string
  webm?: string
  poster: string
  label: string
  width: number
  height: number
  /** File phụ đề WebVTT (một file mỗi ngôn ngữ, tên có .vi. hoặc .en.). Câu hiện phía trên video theo thời điểm. */
  captions?: string
  /** Có nút xem cỡ lớn trong Dialog (video ngang, nhiều chi tiết nhỏ trên màn hẹp). */
  zoomable?: boolean
  className?: string
}) {
  const ref = useRef<HTMLVideoElement>(null)
  const [playing, setPlaying] = useState(false)
  const [lang, setLang] = useState<"vi" | "en">("vi")
  // Người xem tự bấm tạm dừng thì không tự phát lại khi cuộn.
  const userPaused = useRef(false)
  const [caption, setCaption] = useState("")
  const trackRef = useRef<HTMLTrackElement>(null)
  const [reduced, setReduced] = useState(false)
  // Poster và dữ liệu video chỉ tải khi sắp cuộn tới, để không tranh băng thông với ảnh bìa (LCP).
  const [near, setNear] = useState(false)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    setLang(document.documentElement.lang === "en" ? "en" : "vi")
    // Phụ đề: giữ track ẩn (không vẽ đè lên video), tự đọc câu đang chạy để hiện phía trên.
    const el = trackRef.current
    if (el) {
      el.track.mode = "hidden"
      const show = () => {
        const cue = el.track.activeCues?.[0] ?? el.track.cues?.[0]
        setCaption(cue instanceof VTTCue ? cue.text : "")
      }
      el.addEventListener("load", show)
      el.track.addEventListener("cuechange", show)
      // Track có thể đã tải xong trước khi gắn listener (bộ đệm).
      requestAnimationFrame(show)
    }
    const nearIo = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setNear(true)
        nearIo.disconnect()
      },
      { rootMargin: "600px 0px" },
    )
    nearIo.observe(video)
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => nearIo.disconnect()
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current) video.play().catch(() => {})
        else if (!entry.isIntersecting) video.pause()
      },
      { threshold: 0.4 },
    )
    io.observe(video)
    return () => {
      io.disconnect()
      nearIo.disconnect()
    }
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
      {captions && (
        // Phụ đề đặt trên video để không che nội dung; trình đọc màn hình đã có aria-label của video nên ẩn khỏi cây truy cập.
        <p aria-hidden="true" className="mb-2 flex min-h-12 items-end justify-center">
          {caption && (
            <span className="rounded-full border border-border bg-background px-3 py-1 text-center text-xs font-medium text-pretty text-foreground">
              {caption}
            </span>
          )}
        </p>
      )}
      <div className="relative">
        <video
          ref={ref}
          className={className}
          width={width}
          height={height}
          poster={near ? poster : undefined}
          aria-label={label}
          muted
          loop
          playsInline
          preload={near ? "metadata" : "none"}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
        >
          {webm && <source src={webm} type="video/webm" />}
          <source src={src} type="video/mp4" />
          {captions && (
            <track
              ref={trackRef}
              kind="captions"
              src={captions}
              srcLang={captionLang(captions)}
              label={captionLang(captions).toUpperCase()}
            />
          )}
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
                    {/* Có thanh điều khiển nên dùng phụ đề của trình duyệt, bật sẵn. */}
                    {captions && (
                      <track
                        kind="captions"
                        src={captions}
                        srcLang={captionLang(captions)}
                        label={captionLang(captions).toUpperCase()}
                        default
                      />
                    )}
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
