"use client"

import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
import { MoonIcon, SunIcon } from "@healing-icons/react"

/** Đổi sáng tối. Icon hiện theo class .dark nên không lệch khi hydrate. Tên nút ở aria-label, Tooltip chỉ để người dùng chuột thấy. */
export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <TooltipProvider delayDuration={300}>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={label} onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}>
            <SunIcon size={18} className="hidden dark:block" />
            <MoonIcon size={18} className="dark:hidden" />
          </Button>
        </TooltipTrigger>
        <TooltipContent sideOffset={6}>{label}</TooltipContent>
      </Tooltip>
    </TooltipProvider>
  )
}
