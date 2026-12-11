export const LOCALES = ["vi", "en"] as const
export type Locale = (typeof LOCALES)[number]

/** Mỗi mục có đường dẫn riêng theo ngôn ngữ; slug nội dung dùng chung. */
export const SECTIONS = {
  home: { vi: "/", en: "/en" },
  projects: { vi: "/du-an", en: "/en/projects" },
  shots: { vi: "/khoanh-khac", en: "/en/moments" },
  interactions: { vi: "/hieu-ung", en: "/en/interactions" },
  posts: { vi: "/bai-viet", en: "/en/writing" },
  resources: { vi: "/tai-nguyen", en: "/en/resources" },
  lab: { vi: "/lab", en: "/en/lab" },
  about: { vi: "/gioi-thieu", en: "/en/about" },
  cv: { vi: "/cv", en: "/en/cv" },
  contact: { vi: "/cong-tac", en: "/en/work-with-me" },
} as const satisfies Record<string, Record<Locale, string>>

export type SectionKey = keyof typeof SECTIONS

export function href(locale: Locale, section: SectionKey, slug?: string) {
  const base = SECTIONS[section][locale]
  return slug ? `${base}/${slug}` : base
}

/** Tìm mục và slug từ một đường dẫn, để đổi ngôn ngữ đúng trang. */
export function parsePath(pathname: string): { locale: Locale; section: SectionKey; slug?: string } {
  const clean = pathname.replace(/\/+$/, "") || "/"
  const locale: Locale = clean === "/en" || clean.startsWith("/en/") ? "en" : "vi"
  let best: { section: SectionKey; base: string } | null = null
  for (const key of Object.keys(SECTIONS) as SectionKey[]) {
    const base = SECTIONS[key][locale]
    if (key === "home") continue
    if (clean === base || clean.startsWith(base + "/")) {
      if (!best || base.length > best.base.length) best = { section: key, base }
    }
  }
  if (!best) return { locale, section: "home" }
  const rest = clean.slice(best.base.length + 1)
  return { locale, section: best.section, slug: rest || undefined }
}

export function switchLocale(pathname: string, to: Locale) {
  const { section, slug } = parsePath(pathname)
  return href(to, section, slug)
}
