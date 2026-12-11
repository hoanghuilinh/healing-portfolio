import type { NextConfig } from "next";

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
