"use client"

import { useTheme } from "next-themes"
import { Button } from "@/components/ui/button"
import { MoonIcon, SunIcon } from "@healing-icons/react"

/** Đổi sáng tối. Icon hiện theo class .dark nên không lệch khi hydrate. */
export function ThemeToggle({ label }: { label: string }) {
  const { resolvedTheme, setTheme } = useTheme()
  return (
    <Button
      variant="ghost"
      size="icon"
      aria-label={label}
      title={label}
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      <SunIcon size={18} className="hidden dark:block" />
      <MoonIcon size={18} className="dark:hidden" />
    </Button>
  )
}
