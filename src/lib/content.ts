import "server-only"
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { parse } from "yaml"
import type { z } from "zod"
import type { Locale } from "@/lib/routes"
import { slugify } from "@/lib/text"
import { isPreview } from "@/lib/preview"
import {
  CvSchema,
  EducationSchema,
  ExperienceSchema,
  InteractionSchema,
  LabSchema,
  PostSchema,
  ProfileSchema,
  ProjectSchema,
  ShotSchema,
} from "@/lib/schema"

const ROOT = path.join(process.cwd(), "content")

export type Entry<T> = T & { slug: string; body: { vi?: string; en?: string } }

async function readOptional(file: string) {
  try {
    return await readFile(file, "utf8")
  } catch {
    return undefined
  }
}

/**
 * Keystatic ghi field để trống thành "" (và object song ngữ trống thành { vi: "", en: "" }).
 * Bỏ chúng trước khi kiểm bằng zod để "trống" nghĩa là "không có".
 */
function clean(v: unknown): unknown {
  if (v === "" || v === null) return undefined
  if (Array.isArray(v)) return v.map(clean).filter((x) => x !== undefined)
  if (typeof v === "object") {
    const out = Object.fromEntries(Object.entries(v as object).map(([k, x]) => [k, clean(x)]).filter(([, x]) => x !== undefined))
    return Object.keys(out).length ? out : undefined
  }
  return v
}

async function loadCollection<S extends z.ZodType>(name: string, schema: S): Promise<Entry<z.infer<S>>[]> {
  const dir = path.join(ROOT, name)
  const slugs = (await readdir(dir, { withFileTypes: true })).filter((d) => d.isDirectory() && !d.name.startsWith("_"))
  const out: Entry<z.infer<S>>[] = []
  // Mục Nháp chỉ hiện khi đang xem trước từ Keystatic (Draft Mode bỏ qua cache, đọc lại mỗi lần).
  const drafts = await isPreview()
  for (const d of slugs) {
    const base = path.join(dir, d.name)
    const raw = clean(parse(await readFile(path.join(base, "index.yaml"), "utf8")))
    const result = schema.safeParse(raw)
    if (!result.success) {
      throw new Error(`content/${name}/${d.name}/index.yaml: ${result.error.message}`)
    }
    const data = result.data as z.infer<S> & { status?: string }
    if (data.status === "draft" && !drafts) continue
    out.push({
      ...data,
      slug: d.name,
      body: {
        vi: await readOptional(path.join(base, "body-vi.mdx")),
        en: await readOptional(path.join(base, "body-en.mdx")),
      },
    })
  }
  return out
}

async function loadSingleton<S extends z.ZodType>(name: string, schema: S): Promise<z.infer<S>> {
  const raw = clean(parse(await readFile(path.join(ROOT, "singletons", `${name}.yaml`), "utf8")))
  const result = schema.safeParse(raw)
  if (!result.success) throw new Error(`content/singletons/${name}.yaml: ${result.error.message}`)
  return result.data
}

const byOrder = <T extends { order: number }>(a: T, b: T) => a.order - b.order
const byDate = <T extends { date: string }>(a: T, b: T) => b.date.localeCompare(a.date)

/** Mục có bản EN thì mới hiện ở EN. */
function hasLocale(entry: { title?: { en?: string }; name?: string }, locale: Locale) {
  if (locale === "vi") return true
  if (entry.name) return true
  return Boolean(entry.title?.en)
}

export async function getProjects(locale: Locale) {
  "use cache"
  return (await loadCollection("projects", ProjectSchema))
    .filter((p) => locale === "vi" || p.body.en)
    .sort((a, b) => byOrder(a, b) || b.start.localeCompare(a.start))
}

export async function getProject(locale: Locale, slug: string) {
  "use cache"
  return (await getProjects(locale)).find((p) => p.slug === slug) ?? null
}

export async function getShots(locale: Locale) {
  "use cache"
  return (await loadCollection("shots", ShotSchema)).filter((s) => hasLocale(s, locale)).sort(byDate)
}

export async function getInteractions(locale: Locale) {
  "use cache"
  return (await loadCollection("interactions", InteractionSchema)).filter((s) => hasLocale(s, locale)).sort(byDate)
}

export async function getPosts(locale: Locale) {
  "use cache"
  return (await loadCollection("posts", PostSchema))
    .filter((p) => locale === "vi" || (p.title.en && p.body.en))
    .sort(byDate)
}

export async function getLab() {
  "use cache"
  return (await loadCollection("lab", LabSchema)).sort(byOrder)
}

export async function getProfile() {
  "use cache"
  const profile = await loadSingleton("profile", ProfileSchema)
  return {
    ...profile,
    about: {
      vi: await readOptional(path.join(ROOT, "singletons", "about-vi.mdx")),
      en: await readOptional(path.join(ROOT, "singletons", "about-en.mdx")),
    },
  }
}

export async function getExperience() {
  "use cache"
  return loadSingleton("experience", ExperienceSchema)
}

export async function getEducation() {
  "use cache"
  return loadSingleton("education", EducationSchema)
}

export async function getCv() {
  "use cache"
  return loadSingleton("cv", CvSchema)
}

export function readingTime(source: string | undefined) {
  if (!source) return 1
  const words = source.replace(/<[^>]+>/g, " ").split(/\s+/).filter(Boolean).length
  return Math.max(1, Math.round(words / 220))
}

export function headings(source: string | undefined) {
  if (!source) return []
  return [...source.matchAll(/^## (.+)$/gm)].map((m) => ({ text: m[1].trim(), id: slugify(m[1]) }))
}
