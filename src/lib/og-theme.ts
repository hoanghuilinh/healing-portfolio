/**
 * Màu cho ảnh OG. Ảnh vẽ bằng Satori (next/og) nên không đọc được biến CSS;
 * đây là bản rgb của token trong globals.css (--sidebar, --chart-1, --chart-2,
 * --chart-3, --primary bản tối). Đổi token thì đổi luôn ở đây.
 */
export const OG = {
  bg: "rgb(10, 10, 10)",
  fg: "rgb(250, 250, 250)",
  mute: "rgb(161, 161, 161)",
  brand: "rgb(0, 153, 102)",
  brand2: "rgb(0, 150, 137)",
  brand3: "rgb(0, 97, 176)",
  accent: "rgb(0, 212, 146)",
  line: "rgba(255, 255, 255, 0.12)",
}
