import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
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
