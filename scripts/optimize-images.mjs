// Nén ảnh quá 350 KB trong public/images (thường là ảnh vừa tải lên qua Keystatic).
//   - Đổi sang WebP, thu chiều ngang về tối đa 2400px, giảm chất lượng dần tới khi dưới 350 KB.
//   - Ảnh gốc không phải WebP (png, jpg): xoá bản gốc và sửa mọi đường dẫn tới nó trong content/.
// CI chạy lệnh này trên mỗi lần push vào main rồi tự commit kết quả (xem .github/workflows/ci.yml).
// Dùng: npm run images:optimize
import { existsSync, readdirSync, readFileSync, statSync, unlinkSync, writeFileSync } from "node:fs"
import path from "node:path"
import sharp from "sharp"

const DIR = "public/images"
const CONTENT = "content"
const MAX_BYTES = 350 * 1024
const MAX_WIDTH = 2400
const QUALITIES = [82, 74, 66, 58, 50]
const EXT = /\.(png|jpe?g|webp|avif|tiff?)$/i

const walk = (dir, test) =>
  readdirSync(dir).flatMap((name) => {
    const p = path.join(dir, name)
    return statSync(p).isDirectory() ? walk(p, test) : test(p) ? [p] : []
  })

async function encode(file) {
  const meta = await sharp(file).metadata()
  let width = Math.min(meta.width ?? MAX_WIDTH, MAX_WIDTH)
  for (;;) {
    for (const quality of QUALITIES) {
      const buf = await sharp(file).rotate().resize({ width, withoutEnlargement: true }).webp({ quality, effort: 6 }).toBuffer()
      if (buf.length <= MAX_BYTES) return { buf, width, quality }
    }
    width = Math.round(width * 0.8)
  }
}

const big = walk(DIR, (p) => EXT.test(p) && statSync(p).size > MAX_BYTES)
const contentFiles = walk(CONTENT, (p) => /\.(ya?ml|mdx)$/.test(p))
const done = []

for (const file of big) {
  const before = statSync(file).size
  const { buf, width, quality } = await encode(file)
  let out = file.replace(EXT, ".webp")
  if (out !== file && existsSync(out)) out = file.replace(EXT, "-opt.webp")
  writeFileSync(out, buf)
  if (out !== file) {
    unlinkSync(file)
    const from = "/" + path.relative("public", file).split(path.sep).join("/")
    const to = "/" + path.relative("public", out).split(path.sep).join("/")
    for (const c of contentFiles) {
      const text = readFileSync(c, "utf8")
      if (text.includes(from)) writeFileSync(c, text.replaceAll(from, to))
    }
  }
  done.push(`${file} (${Math.round(before / 1024)} KB) -> ${out} (${Math.round(buf.length / 1024)} KB, ${width}px, q${quality})`)
}

console.log(done.length ? `Đã nén ${done.length} ảnh:\n` + done.map((d) => `  ${d}`).join("\n") : "Không có ảnh nào trên 350 KB.")
