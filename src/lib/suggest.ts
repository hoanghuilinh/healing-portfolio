/** Khoảng cách Levenshtein: số lần thêm, xoá, đổi một ký tự để biến a thành b. */
export function editDistance(a: string, b: string) {
  const row = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    let prev = row[0]
    row[0] = i
    for (let j = 1; j <= b.length; j++) {
      const tmp = row[j]
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1))
      prev = tmp
    }
  }
  return row[b.length]
}

export type SuggestItem = { href: string; title: string; section: string; slug: string }

/**
 * Tìm trang gần đúng với đường dẫn gõ sai: slug gõ thiếu, gõ nhầm vài chữ, hoặc đúng slug nhưng sai mục.
 * Ưu tiên cùng mục khi điểm bằng nhau. Không đủ gần thì trả null.
 */
export function suggest(path: { section: string; slug?: string }, items: SuggestItem[]): SuggestItem | null {
  const slug = path.slug?.toLowerCase()
  if (!slug) return null
  let best: { item: SuggestItem; score: number } | null = null
  for (const item of items) {
    // Gõ thiếu hoặc thừa đuôi (fanplus, healing-ui-v2); slug quá ngắn thì không tính.
    const contains = slug.length >= 4 && (item.slug.startsWith(slug) || slug.startsWith(item.slug))
    const score = (contains ? 0 : editDistance(slug, item.slug)) + (item.section === path.section ? 0 : 0.5)
    if (!best || score < best.score) best = { item, score }
  }
  if (!best) return null
  const limit = Math.max(2, Math.round(slug.length / 3))
  return best.score <= limit ? best.item : null
}
