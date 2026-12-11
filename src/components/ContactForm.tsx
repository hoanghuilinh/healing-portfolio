"use client"

import { useRef, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { BUDGETS, SERVICES, type ContactResult } from "@/lib/contact-schema"
import { sendContact } from "@/lib/actions/contact"
import type { Dict } from "@/i18n/vi"
import type { Locale } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { CircleCheckIcon, LoaderIcon, PaperPlaneIcon } from "@healing-icons/react"

type Field = "name" | "email" | "message" | "link"

/** Kiểm tra nhanh ở client cho phản hồi tức thì; server kiểm tra lại bằng zod. */
function validate(fd: FormData) {
  const errs: Partial<Record<Field, true>> = {}
  if (!String(fd.get("name") ?? "").trim()) errs.name = true
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(fd.get("email") ?? ""))) errs.email = true
  if (String(fd.get("message") ?? "").trim().length < 20) errs.message = true
  const link = String(fd.get("link") ?? "").trim()
  if (link && !/^https?:\/\/\S+\.\S+/.test(link)) errs.link = true
  return errs
}

export function ContactForm({ locale, t }: { locale: Locale; t: Dict["contact"] }) {
  const [errors, setErrors] = useState<Partial<Record<Field, true>>>({})
  const [result, setResult] = useState<ContactResult | null>(null)
  const [pending, start] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const errs = validate(fd)
    setErrors(errs)
    setResult(null)
    const first = Object.keys(errs)[0]
    if (first) {
      formRef.current?.querySelector<HTMLElement>(`[name="${first}"]`)?.focus()
      return
    }
    start(async () => {
      const res = await sendContact(fd)
      setResult(res)
      if (!res.ok && res.fields) setErrors(res.fields)
      if (res.ok) formRef.current?.reset()
    })
  }

  if (result?.ok) {
    return (
      <div role="status" className="flex flex-col items-start gap-3 rounded-[20px] bg-brand-soft p-6 sm:p-8">
        <CircleCheckIcon size={28} className="text-brand-foreground" />
        <p className="text-xl font-semibold">{t.successTitle}</p>
        <p className="text-muted-foreground">{t.successText}</p>
        <Button variant="outline" className="mt-2 rounded-full" onClick={() => setResult(null)}>
          {t.submit}
        </Button>
      </div>
    )
  }

  const err = (f: Field) => (errors[f] ? { "aria-invalid": true as const, "aria-describedby": `${f}-error` } : {})
  const msg = (f: Field) =>
    errors[f] && (
      <p id={`${f}-error`} className="text-sm text-destructive">
        {t.errors[f]}
      </p>
    )
  const optional = <span className="font-normal text-muted-foreground">({t.optional})</span>

  return (
    <form ref={formRef} onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {Object.keys(errors).length > 0 && (
        <p role="alert" className="rounded-xl border border-destructive/40 px-4 py-3 text-sm text-destructive">
          {t.error}
        </p>
      )}
      {result && !result.ok && result.server && (
        <p role="alert" className="rounded-xl border border-destructive/40 px-4 py-3 text-sm text-destructive">
          {t.serverError}
        </p>
      )}

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-2">
          <Label htmlFor="name">{t.name} *</Label>
          <Input id="name" name="name" autoComplete="name" required {...err("name")} />
          {msg("name")}
        </div>
        <div className="flex flex-col gap-2">
          <Label htmlFor="email">{t.email} *</Label>
          <Input id="email" name="email" type="email" autoComplete="email" required {...err("email")} />
          {msg("email")}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="company">
          {t.company} {optional}
        </Label>
        <Input id="company" name="company" autoComplete="organization" />
      </div>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-medium">
          {t.services} <span className="font-normal text-muted-foreground">({t.servicesHint})</span>
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {SERVICES.map((s) => (
            <label
              key={s}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-border px-3 py-2.5 text-sm has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-brand-soft"
            >
              <Checkbox name="services" value={s} />
              {t.serviceOptions[s]}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="flex flex-col gap-2.5">
        <legend className="mb-2.5 text-sm font-medium">
          {t.budget} {optional}
        </legend>
        <div className="flex flex-wrap gap-2">
          {BUDGETS.map((b) => (
            <label key={b} className="cursor-pointer">
              <input type="radio" name="budget" value={b} className="peer sr-only" />
              <span className="inline-flex rounded-full border border-border px-3.5 py-1.5 text-sm peer-checked:border-primary peer-checked:bg-primary peer-checked:text-primary-foreground peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background">
                {t.budgetOptions[b]}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <Label htmlFor="message">{t.message} *</Label>
        <Textarea id="message" name="message" rows={6} required placeholder={t.messageHint} {...err("message")} />
        {msg("message")}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="link">
          {t.link} {optional}
        </Label>
        <Input id="link" name="link" type="url" inputMode="url" placeholder="https://" {...err("link")} />
        {msg("link")}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-muted-foreground">{t.privacy}</p>
        <Button type="submit" size="lg" disabled={pending} className={cn("rounded-full px-6")}>
          {pending ? <LoaderIcon size={16} className="animate-spin" /> : <PaperPlaneIcon size={16} />}
          {pending ? t.sending : t.submit}
        </Button>
      </div>
    </form>
  )
}
