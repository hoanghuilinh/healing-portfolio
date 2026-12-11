/**
 * Trang quản trị chỉ mở khi chạy dev (lưu thẳng vào ổ đĩa) hoặc khi đã cấu hình
 * GitHub App trên Vercel (KEYSTATIC_GITHUB_CLIENT_ID, KEYSTATIC_GITHUB_CLIENT_SECRET,
 * KEYSTATIC_SECRET). Chưa cấu hình thì /keystatic trả 404.
 */
export const keystaticEnabled =
  process.env.NODE_ENV === "development" ||
  Boolean(process.env.KEYSTATIC_GITHUB_CLIENT_ID && process.env.KEYSTATIC_GITHUB_CLIENT_SECRET && process.env.KEYSTATIC_SECRET)
