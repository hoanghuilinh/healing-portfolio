// Làm mờ ảnh của dự án NDA và đánh dấu đã làm mờ (EXIF), ghi đè tại chỗ.
// Cách dùng:
//   npm run nda:blur -- public/images/projects/<slug>            (cả thư mục, mờ toàn ảnh)
//   npm run nda:blur -- path/anh.webp --region 0,0,100%,12%     (chỉ mờ vùng: x,y,rộng,cao; px hoặc %)
//   thêm --sigma 30 để mờ mạnh hơn (mặc định 24)
// Ảnh gốc KHÔNG được đưa vào repo (repo public): giữ bản gốc ở ngoài thư mục dự án.
import { readdir, readFile, stat, writeFile } from "node:fs/promises"
import path from "node:path"
import sharp from "sharp"
// Dấu ghi vào EXIF để biết ảnh đã làm mờ (giữ giống nhau ở nda-blur.ts và check-nda.ts).
const NDA_MARK = "healing:nda-blurred"

const args = process.argv.slice(2)
const targets: string[] = []
const regions: string[] = []
let sigma = 24
for (let i = 0; i < args.length; i++) {
  if (args[i] === "--region") regions.push(args[++i])
  else if (args[i] === "--sigma") sigma = Number(args[++i])
  else targets.push(args[i])
}
if (!targets.length) {
  console.error("Thiếu đường dẫn. Ví dụ: npm run nda:blur -- public/images/projects/<slug>")
  process.exit(1)
}

const IMG = /\.(webp|png|jpe?g)$/i
async function expand(p: string): Promise<string[]> {
  if ((await stat(p)).isDirectory()) return (await readdir(p)).filter((f) => IMG.test(f)).map((f) => path.join(p, f))
  return [p]
}
const px = (v: string, total: number) => Math.round(v.endsWith("%") ? (parseFloat(v) / 100) * total : parseFloat(v))

for (const file of (await Promise.all(targets.map(expand))).flat()) {
  const buf = await readFile(file)
  const { width = 0, height = 0, format } = await sharp(buf).metadata()
  let img = sharp(buf)
  if (regions.length) {
    const parts = await Promise.all(
      regions.map(async (r) => {
        const [x, y, w, h] = r.split(",")
        const left = Math.max(0, px(x, width))
        const top = Math.max(0, px(y, height))
        const rw = Math.min(width - left, px(w, width))
        const rh = Math.min(height - top, px(h, height))
        const input = await sharp(buf).extract({ left, top, width: rw, height: rh }).blur(sigma).toBuffer()
        return { input, left, top }
      }),
    )
    img = img.composite(parts)
  } else {
    img = img.blur(sigma)
  }
  const out = await img
    .withExif({ IFD0: { ImageDescription: NDA_MARK } })
    .toFormat(format === "jpeg" ? "jpeg" : (format as "webp" | "png"), { quality: 85 })
    .toBuffer()
  await writeFile(file, out)
  console.log(`Đã làm mờ: ${file}${regions.length ? ` (vùng: ${regions.join(" ; ")})` : ""}`)
}
