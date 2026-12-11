import "server-only"
import path from "node:path"
import sharp from "sharp"

/** Kích thước thật của ảnh trong public/, để next/image không giật layout. */
export async function imageSize(src: string) {
  "use cache"
  try {
    const meta = await sharp(path.join(process.cwd(), "public", src)).metadata()
    return { width: meta.width ?? 1600, height: meta.height ?? 1000 }
  } catch {
    return { width: 1600, height: 1000 }
  }
}
