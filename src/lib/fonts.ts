import { Geist_Mono, Inter } from "next/font/google"

export const inter = Inter({ subsets: ["latin", "vietnamese"], variable: "--font-inter", display: "swap" })
// Mono chỉ dùng cho nhãn nhỏ: không tải trước để nhường băng thông cho Inter và ảnh LCP.
export const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono", display: "swap", preload: false })
