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
  // Mục Lab: đường dẫn cũ (11/12 đến 13/12/2026) chuyển sang /lab, /en/lab
  async redirects() {
    return [
      { source: "/du-an-ca-nhan", destination: "/lab", permanent: true },
      { source: "/en/side-projects", destination: "/en/lab", permanent: true },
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
