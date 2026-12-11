"use client";

import { useEffect, useRef, useState } from "react";
import { MediaPauseIcon, MediaPlayIcon } from "@healing-icons/react";
import { cn } from "@/lib/utils";

const LABELS = {
  vi: { play: "Phát video", pause: "Tạm dừng video" },
  en: { play: "Play video", pause: "Pause video" },
};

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
  className,
}: {
  src: string;
  webm?: string;
  poster: string;
  label: string;
  width: number;
  height: number;
  /** Nhãn hiện ở góc trên theo thời điểm (giây), ví dụ đổi từ phía nghệ sĩ sang phía fan. */
  chapters?: { at: number; label: string }[];
  className?: string;
}) {
  const ref = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [lang, setLang] = useState<"vi" | "en">("vi");
  // Người xem tự bấm tạm dừng thì không tự phát lại khi cuộn.
  const userPaused = useRef(false);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;
    setLang(document.documentElement.lang === "en" ? "en" : "vi");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !userPaused.current)
          video.play().catch(() => {});
        else if (!entry.isIntersecting) video.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(video);
    return () => io.disconnect();
  }, []);

  function toggle() {
    const video = ref.current;
    if (!video) return;
    if (video.paused) {
      userPaused.current = false;
      video.play().catch(() => {});
    } else {
      userPaused.current = true;
      video.pause();
    }
  }

  const t = LABELS[lang];
  const Icon = playing ? MediaPauseIcon : MediaPlayIcon;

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
                  const now = e.currentTarget.currentTime;
                  const i = chapters.findLastIndex((c) => now >= c.at);
                  setChapter(Math.max(0, i));
                }
              : undefined
          }
        >
          {webm && <source src={webm} type="video/webm" />}
          <source src={src} type="video/mp4" />
        </video>
        <button
          type="button"
          onClick={toggle}
          aria-label={playing ? t.pause : t.play}
          className={cn(
            "absolute right-3 bottom-3 grid size-10 place-items-center rounded-full border border-border bg-background/90 text-foreground shadow-sm backdrop-blur-sm transition-colors hover:bg-background",
            "outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50",
          )}
        >
          <Icon size={20} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
