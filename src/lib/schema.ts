import { z } from "zod"

/** Chuỗi song ngữ: VI bắt buộc, EN có thể trống (thì nội dung không hiện ở EN). */
export const Text = z.strictObject({ vi: z.string().min(1), en: z.string().optional() })
/** Chuỗi song ngữ bắt buộc cả hai. */
export const Text2 = z.strictObject({ vi: z.string().min(1), en: z.string().min(1) })
const Month = z.string().regex(/^\d{4}-\d{2}$/, "YYYY-MM")
const Day = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "YYYY-MM-DD")
const Status = z.enum(["draft", "published"]).default("published")
const Img = z.string().startsWith("/images/")

export const ProjectSchema = z
  .object({
    title: Text2,
    lead: Text2,
    confidentiality: z.enum(["public", "anonymized"]).default("public"),
    client: z.string().min(1),
    clientAlias: Text2.optional(),
    role: Text2,
    team: Text.optional(),
    start: Month,
    end: Month.optional(),
    platforms: z.array(z.enum(["web", "ios", "android", "desktop", "design-system"])).min(1),
    industry: z.enum(["fintech", "ecommerce", "education", "health", "entertainment", "saas", "marketing", "other"]),
    services: z.array(z.enum(["research", "ux", "ui", "design-system", "prototype", "motion", "frontend"])).min(1),
    tools: z.array(z.string()).default([]),
    cover: Img,
    coverAlt: Text2,
    metrics: z.array(z.object({ value: z.string(), label: Text2 })).max(3).default([]),
    links: z.array(z.object({ label: Text2, url: z.url() })).default([]),
    featured: z.boolean().default(false),
    order: z.number().int().default(100),
    status: Status,
    sample: z.boolean().default(false),
  })
  .refine((p) => p.confidentiality === "public" || p.clientAlias, {
    message: "clientAlias bắt buộc khi confidentiality là anonymized",
  })

export const ShotSchema = z.object({
  title: Text,
  kind: z.enum(["shot", "screen", "idea", "motion"]),
  note: Text.optional(),
  media: z.array(z.object({ image: Img, alt: Text })).min(1),
  date: Day,
  tags: z.array(z.string()).default([]),
  project: z.string().optional(),
  sourceUrl: z.url().optional(),
  featured: z.boolean().default(false),
  status: Status,
  sample: z.boolean().default(false),
})

export const InteractionSchema = z.object({
  title: Text2,
  lead: Text2,
  demo: z.string().min(1),
  thumbnail: Img,
  tech: z.array(z.enum(["css", "react", "canvas", "svg", "webgl", "view-transitions"])).min(1),
  sourceUrl: z.url().optional(),
  date: Day,
  featured: z.boolean().default(false),
  status: Status,
  sample: z.boolean().default(false),
})

export const PostSchema = z.object({
  title: Text,
  lead: Text,
  category: z.enum(["su-nghiep", "cuoc-song", "thiet-ke", "code"]),
  tags: z.array(z.string()).default([]),
  cover: Img.optional(),
  coverAlt: Text.optional(),
  date: Day,
  updated: Day.optional(),
  featured: z.boolean().default(false),
  status: Status,
  sample: z.boolean().default(false),
})

export const ResourceSchema = z.object({
  title: Text2,
  lead: Text2,
  type: z.enum(["icons", "ui-kit", "background", "template", "other"]),
  cover: Img,
  coverAlt: Text2,
  downloads: z
    .array(
      z.object({
        label: Text2,
        file: z.string().startsWith("/downloads/").optional(),
        url: z.url().optional(),
        format: z.string(),
        size: z.string(),
      }),
    )
    .min(1),
  license: z.enum(["free-commercial", "free-personal", "cc-by-4"]),
  externalUrl: z.url().optional(),
  date: Day,
  tags: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  status: Status,
  sample: z.boolean().default(false),
})

export const LabSchema = z.object({
  name: z.string().min(1),
  tagline: Text2,
  url: z.url(),
  repoUrl: z.url().optional(),
  thumbnail: Img,
  thumbnailAlt: Text2,
  logo: Img.optional(),
  category: z.enum(["icons", "design-system", "components", "learning", "prompts", "tools"]),
  state: z.enum(["live", "beta", "building"]),
  launchedAt: Month,
  tech: z.array(z.string()).default([]),
  featured: z.boolean().default(false),
  order: z.number().int().default(100),
  status: Status,
  sample: z.boolean().default(false),
})

export const ProfileSchema = z.object({
  name: z.string(),
  firstName: Text2,
  headline: Text2,
  intro: Text2,
  values: z.array(Text2).default([]),
  avatar: Img,
  avatarAlt: Text2,
  location: Text2,
  availability: z.enum(["open", "limited", "busy"]),
  email: z.email(),
  socials: z.array(z.object({ platform: z.enum(["linkedin", "behance", "dribbble", "github", "x", "threads", "facebook"]), url: z.url() })),
  stats: z.array(z.object({ value: z.string(), label: Text2 })),
  process: z.array(z.object({ title: Text2, text: Text2 })),
  skills: z.array(z.object({ group: Text2, items: z.array(z.string()) })),
  sample: z.boolean().default(false),
})

export const ExperienceSchema = z.object({
  items: z.array(
    z.object({
      company: z.string(),
      logo: Img.optional(),
      companyUrl: z.url().optional(),
      role: Text2,
      start: Month,
      end: Month.optional(),
      location: Text2.optional(),
      summary: Text2,
      highlights: z.array(Text2).default([]),
    }),
  ),
  sample: z.boolean().default(false),
})

export const EducationSchema = z.object({
  schools: z.array(z.object({ school: Text2, degree: Text2, start: Month, end: Month, note: Text2.optional() })),
  certifications: z.array(z.object({ name: z.string(), issuer: z.string(), date: Month, url: z.url().optional() })),
  sample: z.boolean().default(false),
})

export const CvSchema = z.object({
  pdfVi: z.string().startsWith("/cv/"),
  pdfEn: z.string().startsWith("/cv/"),
  updatedAt: Day,
  summary: Text2,
})

export type Project = z.infer<typeof ProjectSchema>
export type Shot = z.infer<typeof ShotSchema>
export type Interaction = z.infer<typeof InteractionSchema>
export type Post = z.infer<typeof PostSchema>
export type Resource = z.infer<typeof ResourceSchema>
export type LabItem = z.infer<typeof LabSchema>
export type Profile = z.infer<typeof ProfileSchema>
export type Experience = z.infer<typeof ExperienceSchema>
export type Education = z.infer<typeof EducationSchema>
export type Cv = z.infer<typeof CvSchema>
