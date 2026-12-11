import { Geist_Mono } from "next/font/google"
import localFont from "next/font/local"

// Inter tự host: một file biến thể (đậm 400 đến 700) chỉ gồm chữ Latin, tiếng Việt và vài ký hiệu
// (khoảng 38 KB). Bản Google tách 3 file và trang tiếng Việt kéo cả latin-ext (tổng khoảng 140 KB).
// Tạo lại bằng scripts/build-font.sh khi cần thêm ký tự.
export const inter = localFont({
  src: "../assets/fonts/inter-latin-vi.woff2",
  variable: "--font-inter",
  weight: "400 700",
  display: "swap",
})
// Mono chỉ dùng cho nhãn nhỏ: không tải trước để nhường băng thông cho Inter và ảnh LCP.
export const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap", preload: false })
