import { ImageResponse } from "next/og"
import { readFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"
import { getDict } from "@/i18n"
import { LOCALES, SECTIONS, type Locale, type SectionKey } from "@/lib/routes"
import { detailItems, listInfo, type Detail } from "@/components/pages/meta"
import { OG } from "@/lib/og-theme"

const DETAILS: Detail[] = ["projects", "shots", "interactions", "posts"]
const LISTS = Object.keys(SECTIONS) as SectionKey[]

const root = process.cwd()

/** Ảnh trong public/ đổi sang PNG base64 (Satori không đọc WebP). */
async function dataUri(src: string, width: number) {
  const buf = await sharp(path.join(root, "public", src)).resize({ width }).png().toBuffer()
  return `data:image/png;base64,${buf.toString("base64")}`
}

/** Vẽ sẵn lúc build: mọi trang danh sách (slug "index") và mọi trang chi tiết, cả hai ngôn ngữ. */
export async function generateStaticParams() {
  const out: { locale: string; section: string; slug: string }[] = []
  for (const locale of LOCALES) {
    for (const section of LISTS) out.push({ locale, section, slug: "index" })
    for (const section of DETAILS) for (const i of await detailItems(locale, section)) out.push({ locale, section, slug: i.slug })
  }
  return out
}

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string; section: string; slug: string }> }) {
  const { locale, section, slug } = await params
  const png = await renderOg(locale, section, slug)
  if (!png) return new Response(null, { status: 404 })
  return new Response(png as BodyInit, { headers: { "Content-Type": "image/png", "Cache-Control": "public, max-age=31536000, immutable" } })
}

/** Đọc file và vẽ ảnh trong hàm có "use cache" để route được dựng sẵn lúc build. */
async function renderOg(l: string, s: string, slug: string): Promise<Uint8Array | null> {
  "use cache"
  if (!(LOCALES as readonly string[]).includes(l) || !(s in SECTIONS)) return null
  const locale = l as Locale
  const section = s as SectionKey
  const t = getDict(locale)

  let kicker: string | undefined
  let title: string
  let lead: string | undefined
  let image: string | undefined
  if (slug === "index") {
    ;({ title, lead } = listInfo(locale, section))
  } else {
    if (!DETAILS.includes(section as Detail)) return null
    const item = (await detailItems(locale, section as Detail)).find((i) => i.slug === slug)
    if (!item) return null
    kicker = t.nav[section as keyof typeof t.nav] as string
    title = item.title
    lead = item.lead
    image = item.image ? await dataUri(item.image, 880) : undefined
  }
  const [regular, semibold] = await Promise.all([
    readFile(path.join(root, "src/assets/fonts/Inter-Regular.ttf")),
    readFile(path.join(root, "src/assets/fonts/Inter-SemiBold.ttf")),
  ])
  const logo = await dataUri("/images/brand/logo-orange.png", 96)

  const res = new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          padding: 64,
          gap: 48,
          color: OG.fg,
          backgroundColor: OG.bg,
          backgroundImage: `radial-gradient(75% 65% at 12% 108%, ${OG.brand}, transparent 72%), radial-gradient(60% 55% at 62% 112%, ${OG.brand2}, transparent 72%), radial-gradient(55% 50% at 102% 108%, ${OG.brand3}, transparent 72%)`,
          fontFamily: "Inter",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logo} width={48} height={48} alt="" />
            <div style={{ fontSize: 30, fontWeight: 600 }}>Healing</div>
            <div style={{ fontSize: 26, color: OG.mute }}>· Hoàng Huy Linh</div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: "auto", gap: 20 }}>
            {kicker && <div style={{ fontSize: 28, fontWeight: 600, color: OG.accent }}>{kicker}</div>}
            <div style={{ fontSize: image ? 54 : 68, fontWeight: 600, lineHeight: 1.12, letterSpacing: -1.5, lineClamp: 3, display: "block" }}>{title}</div>
            {lead && (
              <div style={{ fontSize: 26, lineHeight: 1.4, color: OG.mute, lineClamp: 2, display: "block" }}>{lead}</div>
            )}
          </div>
        </div>
        {image && (
          <div style={{ display: "flex", width: 440, alignSelf: "center", borderRadius: 20, overflow: "hidden", border: `1px solid ${OG.line}` }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} width={440} height={330} alt="" style={{ objectFit: "cover" }} />
          </div>
        )}
      </div>
    ),
    {
      width: 1200,
      height: 630,
      fonts: [
        { name: "Inter", data: regular, weight: 400, style: "normal" },
        { name: "Inter", data: semibold, weight: 600, style: "normal" },
      ],
    },
  )
  return new Uint8Array(await res.arrayBuffer())
}
