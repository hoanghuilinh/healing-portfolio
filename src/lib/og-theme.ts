/**
 * Màu cho ảnh OG. Ảnh vẽ bằng Satori (next/og) nên không đọc được biến CSS;
 * đây là bản rgb của token trong globals.css (--sidebar, ánh .shell-glow: --sidebar-primary,
 * --chart-2, --primary, chữ nhấn --sidebar-primary; bản tối, preset b27I2r68). Đổi token thì đổi luôn ở đây.
 */
export const OG = {
  bg: "rgb(10, 10, 10)",
  fg: "rgb(250, 250, 250)",
  mute: "rgb(161, 161, 161)",
  brand: "rgba(43, 127, 255, 0.4)",
  brand2: "rgba(115, 115, 115, 0.35)",
  brand3: "rgba(25, 60, 184, 0.35)",
  accent: "rgb(43, 127, 255)",
  line: "rgba(255, 255, 255, 0.12)",
}
