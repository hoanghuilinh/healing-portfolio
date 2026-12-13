"use client"

import { useEffect, useRef, useState, useTransition } from "react"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Field as FormField, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from "@/components/ui/field"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Textarea } from "@/components/ui/textarea"
import { BUDGETS, SERVICES, type ContactResult } from "@/lib/contact-schema"
import { sendContact } from "@/lib/actions/contact"
import type { Dict } from "@/i18n/vi"
import type { Locale } from "@/lib/routes"
import { cn } from "@/lib/utils"
import { CircleCheckIcon, ClockIcon, LoaderIcon, PaperPlaneIcon } from "@healing-icons/react"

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

export function ContactForm({ locale, t, email }: { locale: Locale; t: Dict["contact"]; email: string }) {
  const [errors, setErrors] = useState<Partial<Record<Field, true>>>({})
  const [result, setResult] = useState<ContactResult | null>(null)
  const [pending, start] = useTransition()
  const formRef = useRef<HTMLFormElement>(null)
  const successRef = useRef<HTMLDivElement>(null)
  // Nút Gửi biến mất khi gửi xong (và hiện lại khi bấm Gửi thêm): chuyển focus theo để không rơi về đầu trang.
  const returning = useRef(false)
  useEffect(() => {
    if (result?.ok) successRef.current?.focus()
    else if (returning.current) {
      returning.current = false
      formRef.current?.querySelector<HTMLElement>('[name="name"]')?.focus()
    }
  }, [result])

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

  // Sau lần gửi lỗi đầu tiên: sửa đúng ô nào thì lỗi ô đó tự mất (không báo thêm lỗi mới khi đang gõ).
  function onInput(e: React.FormEvent<HTMLFormElement>) {
    if (!Object.keys(errors).length) return
    const now = validate(new FormData(e.currentTarget))
    const kept = Object.fromEntries(
      Object.keys(errors)
        .filter((f) => now[f as Field])
        .map((f) => [f, true]),
    ) as Partial<Record<Field, true>>
    if (Object.keys(kept).length !== Object.keys(errors).length) setErrors(kept)
  }

  if (result?.ok) {
    return (
      <div
        ref={successRef}
        tabIndex={-1}
        role="status"
        className="flex flex-col items-start gap-3 rounded-block bg-brand-soft p-6 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 sm:p-8"
      >
        <CircleCheckIcon size={28} className="text-brand-foreground" />
        <p className="text-xl font-semibold">{t.successTitle}</p>
        <p className="text-muted-foreground">{t.successText}</p>
        <Button
          variant="outline"
          className="mt-2 rounded-full"
          onClick={() => {
            returning.current = true
            setResult(null)
          }}
        >
          {t.another}
        </Button>
      </div>
    )
  }

  const err = (f: Field) => (errors[f] ? { "aria-invalid": true as const, "aria-describedby": `${f}-error` } : {})
  const msg = (f: Field) =>
    errors[f] && (
      <FieldError id={`${f}-error`} role={undefined} className="text-sm">
        {t.errors[f]}
      </FieldError>
    )
  const optional = <span className="font-normal text-muted-foreground">({t.optional})</span>

  return (
    <form ref={formRef} onSubmit={onSubmit} onInput={onInput} noValidate aria-busy={pending || undefined} className="flex flex-col gap-5">
      <input type="hidden" name="locale" value={locale} />
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Website
          <input /* shadcn-ok: ô bẫy spam, ẩn với người dùng */ type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {Object.keys(errors).length > 0 && (
        <p role="alert" className="rounded-lg border border-destructive/40 px-4 py-3 text-sm text-destructive">
          {t.error}
        </p>
      )}
      {result && !result.ok && result.server && (
        <p role="alert" className="rounded-lg border border-destructive/40 px-4 py-3 text-sm text-destructive">
          {t.serverError}{" "}
          <a href={`mailto:${email}`} className="font-medium underline underline-offset-4">
            {email}
          </a>
        </p>
      )}

      <FieldGroup className="grid gap-5 sm:grid-cols-2">
        <FormField data-invalid={errors.name ? true : undefined}>
          <FieldLabel htmlFor="name">{t.name} *</FieldLabel>
          <Input id="name" name="name" autoComplete="name" required {...err("name")} />
          {msg("name")}
        </FormField>
        <FormField data-invalid={errors.email ? true : undefined}>
          <FieldLabel htmlFor="email">{t.email} *</FieldLabel>
          <Input id="email" name="email" type="email" autoComplete="email" required {...err("email")} />
          {msg("email")}
        </FormField>
      </FieldGroup>

      <FormField>
        <FieldLabel htmlFor="company">
          {t.company} {optional}
        </FieldLabel>
        <Input id="company" name="company" autoComplete="organization" />
      </FormField>

      <FieldSet className="gap-2.5">
        <FieldLegend variant="label" className="mb-2.5">
          {t.services} <span className="font-normal text-muted-foreground">({t.servicesHint})</span>
        </FieldLegend>
        <div className="grid gap-2 sm:grid-cols-2">
          {SERVICES.map((s) => (
            <label
              key={s}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-brand-soft"
            >
              <Checkbox name="services" value={s} />
              {t.serviceOptions[s]}
            </label>
          ))}
        </div>
      </FieldSet>

      <FieldSet className="gap-2.5">
        <FieldLegend variant="label" className="mb-2.5">
          {t.budget} {optional}
        </FieldLegend>
        <RadioGroup name="budget" aria-label={t.budget} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BUDGETS.map((b) => (
            <label
              key={b}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border px-3 py-2.5 text-sm has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-brand-soft"
            >
              <RadioGroupItem value={b} />
              {t.budgetOptions[b]}
            </label>
          ))}
        </RadioGroup>
      </FieldSet>

      <FormField data-invalid={errors.message ? true : undefined}>
        <FieldLabel htmlFor="message">{t.message} *</FieldLabel>
        <Textarea id="message" name="message" rows={6} required placeholder={t.messageHint} {...err("message")} />
        {msg("message")}
      </FormField>

      <FormField data-invalid={errors.link ? true : undefined}>
        <FieldLabel htmlFor="link">
          {t.link} {optional}
        </FieldLabel>
        <Input id="link" name="link" type="url" inputMode="url" placeholder="https://" {...err("link")} />
        {msg("link")}
      </FormField>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-col gap-1 text-xs text-muted-foreground">
          <p className="inline-flex items-center gap-1.5 font-medium text-foreground">
            <ClockIcon size={14} />
            {t.response}
          </p>
          <p>{t.privacy}</p>
        </div>
        <Button type="submit" size="lg" disabled={pending} className={cn("rounded-full px-6")}>
          {pending ? <LoaderIcon size={16} className="animate-spin" /> : <PaperPlaneIcon size={16} />}
          {pending ? t.sending : t.submit}
        </Button>
      </div>
    </form>
  )
}
