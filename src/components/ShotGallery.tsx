import type { Entry } from "@/lib/content"
import type { Shot } from "@/lib/schema"
import { imageSize } from "@/lib/image-size"
import { getDict, pick } from "@/i18n"
import { href, type Locale } from "@/lib/routes"
import { ShotLightbox } from "@/components/ShotLightbox"

/** Gom dữ liệu ảnh (kích thước thật) ở server rồi giao cho hộp xem ảnh phía client. */
export async function ShotGallery({ shots, locale, children }: { shots: Entry<Shot>[]; locale: Locale; children: React.ReactNode }) {
  const t = getDict(locale)
  const items = await Promise.all(
    shots.map(async (s) => ({
      href: href(locale, "shots", s.slug),
      title: pick(s.title, locale)!,
      kind: t.enums.shotKind[s.kind],
      note: s.note ? pick(s.note, locale) : undefined,
      media: await Promise.all(
        s.media.map(async (m) => ({ src: m.image, alt: pick(m.alt, locale)!, ...(await imageSize(m.image)) })),
      ),
    })),
  )
  const { previous, next, close, openPage, of } = t.ui
  return (
    <ShotLightbox shots={items} labels={{ previous, next, close, openPage, of }}>
      {children}
    </ShotLightbox>
  )
}
