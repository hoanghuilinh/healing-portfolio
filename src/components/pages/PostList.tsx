import { getPosts, readingTime } from "@/lib/content"
import { getDict, pick } from "@/i18n"
import { type Locale } from "@/lib/routes"
import { CONTAINER } from "@/lib/site"
import { FilterGrid } from "@/components/FilterGrid"
import { PageHeader } from "@/components/PageHeader"
import { PostRow } from "@/components/cards"
import { BellPlusIcon } from "@healing-icons/react"
import { rssPath } from "@/lib/rss"

// Trang danh sách để riêng file với PostDetail: nếu chung file, bundler gộp JS phía client của
// trang chi tiết (video, ảnh phóng to trong MDX) vào trang danh sách.
export async function PostsPage({ locale }: { locale: Locale }) {
  const t = getDict(locale)
  const posts = await getPosts(locale)
  const cats = [...new Set(posts.map((p) => p.category))]
  return (
    <div className={`${CONTAINER} pb-8`}>
      <PageHeader title={t.posts.title} lead={t.posts.lead}>
        {/* Bộ Healing Icons chưa có icon RSS: dùng chuông có dấu cộng (theo dõi). */}
        <a
          href={rssPath(locale)}
          type="application/rss+xml"
          className="inline-flex w-fit items-center gap-1.5 rounded-md text-sm text-muted-foreground underline-offset-4 outline-none hover:text-foreground hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          <BellPlusIcon size={16} aria-hidden />
          {t.posts.rss}
        </a>
      </PageHeader>
      {posts.length === 0 ? (
        <p className="text-muted-foreground">{t.ui.empty}</p>
      ) : (
        <FilterGrid
          label={t.posts.filter}
          allLabel={t.ui.all}
          options={cats.map((v) => ({ value: v, label: t.enums.postCategory[v] }))}
          cats={posts.map((p) => [p.category])}
          unit={t.posts.unit}
          className="gap-0"
        >
          {posts.map((p) => (
            <PostRow key={p.slug} p={p} locale={locale} minutes={readingTime(pick(p.body, locale))} />
          ))}
        </FilterGrid>
      )}
    </div>
  )
}
