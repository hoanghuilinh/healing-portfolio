import { z } from "zod"

export const SERVICES = ["web", "app", "research", "system", "content", "other"] as const
export const BUDGETS = ["s", "m", "l", "unsure"] as const

/** Dùng chung cho form (client) và server action. Lỗi trả về là khoá, dịch ở client. */
export const ContactSchema = z.object({
  name: z.string().trim().min(1, "name").max(120),
  email: z.email("email").max(200),
  company: z.string().trim().max(200).optional().default(""),
  services: z.array(z.enum(SERVICES)).default([]),
  budget: z.enum(BUDGETS).optional(),
  message: z.string().trim().min(20, "message").max(5000),
  link: z.union([z.literal(""), z.url("link")]).optional().default(""),
  locale: z.enum(["vi", "en"]).default("vi"),
})

export type ContactInput = z.infer<typeof ContactSchema>
export type ContactResult = { ok: true; delivered: boolean } | { ok: false; fields?: Partial<Record<"name" | "email" | "message" | "link", true>>; server?: boolean }
