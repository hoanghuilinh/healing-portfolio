/**
 * Màu cho ảnh OG. Ảnh vẽ bằng Satori (next/og) nên không đọc được biến CSS;
 * đây là bản rgb của token trong globals.css (--sidebar, --chart-1, --chart-2,
 * --chart-3, --sidebar-primary bản tối; preset b27I2r68). Đổi token thì đổi luôn ở đây.
 */
export const OG = {
  bg: "rgb(10, 10, 10)",
  fg: "rgb(250, 250, 250)",
  mute: "rgb(161, 161, 161)",
  brand: "rgba(212, 212, 212, 0.55)",
  brand2: "rgba(115, 115, 115, 0.45)",
  brand3: "rgba(82, 82, 82, 0.35)",
  accent: "rgb(43, 127, 255)",
  line: "rgba(255, 255, 255, 0.12)",
}
