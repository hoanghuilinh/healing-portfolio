// Kiểm tra mọi ảnh của dự án NDA (confidentiality: anonymized) đã qua npm run nda:blur.
// Ảnh gồm: thư mục public/images/projects/<slug>/, ảnh bìa, ảnh nhắc trong body-*.mdx,
// và ảnh của các khoảnh khắc gắn với dự án đó. Chạy trong CI.
import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"
import { parse } from "yaml"
// Dấu ghi vào EXIF để biết ảnh đã làm mờ (giữ giống nhau ở nda-blur.ts và check-nda.ts).
const NDA_MARK = "healing:nda-blurred"

const root = process.cwd()
const files = new Set<string>()
const nda: string[] = []
for (const slug of await readdir(path.join(root, "content/projects"))) {
  const dir = path.join(root, "content/projects", slug)
  const data = parse(await readFile(path.join(dir, "index.yaml"), "utf8"))
  if (data.confidentiality !== "anonymized") continue
  nda.push(slug)
  const imgDir = path.join(root, "public/images/projects", slug)
  for (const f of await readdir(imgDir).catch(() => [])) if (/\.(webp|png|jpe?g)$/i.test(f)) files.add(path.join(imgDir, f))
  if (data.cover) files.add(path.join(root, "public", data.cover))
  for (const b of ["body-vi.mdx", "body-en.mdx"]) {
    const text = await readFile(path.join(dir, b), "utf8").catch(() => "")
    for (const m of text.matchAll(/["'](\/images\/[^"']+\.(?:webp|png|jpe?g))["']/gi)) files.add(path.join(root, "public", m[1]))
  }
}
for (const slug of await readdir(path.join(root, "content/shots"))) {
  const data = parse(await readFile(path.join(root, "content/shots", slug, "index.yaml"), "utf8"))
  if (nda.includes(data.project)) for (const m of data.media ?? []) files.add(path.join(root, "public", m.image))
}

const missing: string[] = []
for (const f of files) {
  const { exif } = await sharp(f).metadata()
  if (!exif?.includes(NDA_MARK)) missing.push(path.relative(root, f))
}
if (missing.length) {
  console.error("LỖI: ảnh của dự án NDA chưa làm mờ (chạy npm run nda:blur -- <đường dẫn>):")
  for (const f of missing) console.error("  " + f)
  process.exit(1)
}
console.log(`OK: ${files.size} ảnh của ${nda.length} dự án NDA đã làm mờ.`)
