"use client"

import { Button } from "@/components/ui/button"
import { PrintIcon } from "@healing-icons/react"

export function PrintButton({ label }: { label: string }) {
  return (
    <Button variant="outline" onClick={() => window.print()}>
      <PrintIcon size={16} />
      {label}
    </Button>
  )
}
