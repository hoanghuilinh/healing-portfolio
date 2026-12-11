"use server"

import { ContactSchema, type ContactResult } from "@/lib/contact-schema"

/**
 * Nhận form Cộng tác. Chưa có RESEND_API_KEY và CONTACT_TO thì chỉ kiểm tra
 * và báo thành công (delivered: false) để dựng UI; có khoá thì gửi mail về CONTACT_TO.
 * Mail tự trả lời cho khách làm sau khi có tên miền riêng.
 */
export async function sendContact(formData: FormData): Promise<ContactResult> {
  // Bẫy bot: ô ẩn, người thật không điền.
  if (String(formData.get("website") ?? "") !== "") return { ok: true, delivered: false }

  const parsed = ContactSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    company: formData.get("company") ?? "",
    services: formData.getAll("services"),
    budget: formData.get("budget") || undefined,
    message: formData.get("message"),
    link: formData.get("link") ?? "",
    locale: formData.get("locale") ?? "vi",
  })
  if (!parsed.success) {
    const fields: Record<string, true> = {}
    for (const issue of parsed.error.issues) fields[String(issue.path[0])] = true
    return { ok: false, fields }
  }

  const key = process.env.RESEND_API_KEY
  const to = process.env.CONTACT_TO
  if (!key || !to) return { ok: true, delivered: false }

  const d = parsed.data
  const lines = [
    `Tên: ${d.name}`,
    `Email: ${d.email}`,
    d.company ? `Công ty: ${d.company}` : "",
    d.services.length > 0 ? `Dịch vụ: ${d.services.join(", ")}` : "",
    d.budget ? `Ngân sách: ${d.budget}` : "",
    d.link ? `Link: ${d.link}` : "",
  ].filter(Boolean)

  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.CONTACT_FROM ?? "Healing Portfolio <onboarding@resend.dev>",
        to: [to],
        reply_to: d.email,
        subject: `[Cộng tác] ${d.name}`,
        text: `${lines.join("\n")}\n\n${d.message}`,
      }),
    })
    if (!res.ok) return { ok: false, server: true }
    return { ok: true, delivered: true }
  } catch {
    return { ok: false, server: true }
  }
}
