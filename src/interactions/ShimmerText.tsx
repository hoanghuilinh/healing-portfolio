"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { RefreshIcon } from "@healing-icons/react"

/** Chữ chuyển màu quét một lần, giống tên trên trang chủ. Bấm để chạy lại. */
export default function ShimmerText() {
  const [run, setRun] = useState(0)
  return (
    <div className="flex flex-col items-center gap-6 text-center">
      <p key={run} className="text-4xl font-semibold tracking-tight sm:text-5xl">
        Healing <span className="text-shimmer">Portfolio</span>
      </p>
      <Button variant="outline" className="rounded-full" onClick={() => setRun((n) => n + 1)}>
        <RefreshIcon size={16} />
        Replay
      </Button>
    </div>
  )
}
