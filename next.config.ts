import type { NextConfig } from "next";
import { notFoundRewrites } from "./src/lib/known-slugs";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // 75 mặc định; 60 cho ảnh bìa lớn (ảnh LCP), mắt khó thấy khác ở cỡ hiển thị mà nhẹ hơn khoảng 25%.
  images: { qualities: [60, 75] },
  experimental: {
    globalNotFound: true,
    // CSS Tailwind nhỏ: nhúng thẳng vào HTML để bỏ một lượt tải chặn hiển thị (LCP mobile).
    inlineCss: true,
  },
  // Lab đổi tên thành Dự án cá nhân / Side projects (11/12/2026)
  async redirects() {
    return [
      { source: "/lab", destination: "/du-an-ca-nhan", permanent: true },
      { source: "/en/lab", destination: "/en/side-projects", permanent: true },
    ]
  },
  // Slug lạ ở trang chi tiết trả 404 thật thay vì 200 (xem src/lib/known-slugs.ts).
  async rewrites() {
    return { beforeFiles: notFoundRewrites(), afterFiles: [], fallback: [] }
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
