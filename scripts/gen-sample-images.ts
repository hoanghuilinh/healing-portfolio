/**
 * Sinh ảnh MẪU cho nội dung mẫu (case study, shot, Lab, tài nguyên).
 * Chạy: npm run sample:images
 * Ảnh thật của Linh sẽ thay các file này; xoá script khi không còn nội dung mẫu.
 */
import { mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import sharp from "sharp"
import { createElement } from "react"
import { renderToStaticMarkup } from "react-dom/server"
import * as Icons from "@healing-icons/react"

const OUT = path.join(process.cwd(), "public", "images")

type Theme = { bg1: string; bg2: string; ink: string; soft: string; accent: string; accent2: string; screen: string; card: string; line: string }

const THEMES: Record<string, Theme> = {
  fintech: { bg1: "#0b1f3a", bg2: "#1d4e89", ink: "#0f172a", soft: "#dbeafe", accent: "#2563eb", accent2: "#22c55e", screen: "#f8fafc", card: "#ffffff", line: "#e2e8f0" },
  creator: { bg1: "#2a1146", bg2: "#7c3aed", ink: "#1e1b4b", soft: "#ede9fe", accent: "#8b5cf6", accent2: "#ec4899", screen: "#faf5ff", card: "#ffffff", line: "#e9e3f5" },
  clinic: { bg1: "#053b35", bg2: "#0f766e", ink: "#042f2e", soft: "#ccfbf1", accent: "#0d9488", accent2: "#f59e0b", screen: "#f0fdfa", card: "#ffffff", line: "#d5ece8" },
  healing: { bg1: "#022c22", bg2: "#059669", ink: "#052e16", soft: "#d1fae5", accent: "#059669", accent2: "#0ea5e9", screen: "#f9fafb", card: "#ffffff", line: "#e5e7eb" },
  dusk: { bg1: "#1c1917", bg2: "#9a3412", ink: "#1c1917", soft: "#ffedd5", accent: "#ea580c", accent2: "#0ea5e9", screen: "#fafaf9", card: "#ffffff", line: "#e7e5e4" },
}

const rect = (x: number, y: number, w: number, h: number, r: number, fill: string, extra = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${extra}/>`
const circle = (cx: number, cy: number, r: number, fill: string) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`

function bars(x: number, y: number, widths: number[], t: Theme, h = 10, gap = 18, fill?: string) {
  return widths.map((w, i) => rect(x, y + i * gap, w, h, h / 2, fill ?? t.line)).join("")
}

/** Màn hình điện thoại trừu tượng theo kiểu nội dung. */
function phoneScreen(kind: string, w: number, h: number, t: Theme) {
  let s = rect(0, 0, w, h, 0, t.screen)
  s += rect(24, 22, 40, 8, 4, t.ink, 'opacity="0.8"') + rect(w - 70, 22, 46, 8, 4, t.ink, 'opacity="0.5"')
  if (kind === "home") {
    s += circle(44, 84, 18, t.soft) + bars(72, 74, [110, 70], t, 9, 16)
    s += rect(20, 124, w - 40, 150, 22, `url(#g-${t.accent.slice(1)})`)
    s += rect(40, 150, 90, 10, 5, "#ffffff", 'opacity="0.7"') + rect(40, 176, 170, 26, 8, "#ffffff") + rect(40, 236, 70, 10, 5, "#ffffff", 'opacity="0.6"')
    const q = (w - 40 - 36) / 4
    for (let i = 0; i < 4; i++) s += rect(20 + i * (q + 12), 296, q, q, 18, t.card, `stroke="${t.line}"`) + circle(20 + i * (q + 12) + q / 2, 296 + q / 2, q / 4.5, i === 0 ? t.accent : t.soft)
    s += bars(20, 296 + q + 34, [120], t, 12, 0, t.ink)
    for (let i = 0; i < 3; i++) {
      const y = 296 + q + 64 + i * 74
      s += rect(20, y, w - 40, 62, 16, t.card, `stroke="${t.line}"`) + circle(52, y + 31, 16, i === 1 ? t.accent2 : t.soft) + bars(80, y + 18, [100, 60], t, 9, 18) + rect(w - 100, y + 24, 60, 12, 6, t.ink, 'opacity="0.75"')
    }
  } else if (kind === "transfer") {
    s += bars(24, 70, [140], t, 14, 0, t.ink)
    s += rect(20, 110, w - 40, 70, 18, t.card, `stroke="${t.line}"`) + circle(54, 145, 18, t.soft) + bars(84, 130, [120, 80], t, 9, 18)
    s += rect(20, 200, w - 40, 120, 18, t.card, `stroke="${t.accent}" stroke-width="2"`) + rect(44, 232, 160, 34, 8, t.ink, 'opacity="0.9"') + bars(44, 284, [110], t, 9)
    const k = (w - 40 - 24) / 3
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += rect(20 + c * (k + 12), 350 + r * 64, k, 52, 14, t.card, `stroke="${t.line}"`) + circle(20 + c * (k + 12) + k / 2, 376 + r * 64, 7, t.ink)
    s += rect(20, h - 92, w - 40, 56, 28, t.accent)
  } else if (kind === "confirm") {
    s += circle(w / 2, 170, 54, t.soft) + circle(w / 2, 170, 30, t.accent2)
    s += `<path d="M${w / 2 - 13} 170 l9 9 l17 -19" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`
    s += rect(w / 2 - 90, 254, 180, 30, 8, t.ink, 'opacity="0.9"') + rect(w / 2 - 70, 300, 140, 10, 5, t.line)
    s += rect(20, 350, w - 40, 170, 18, t.card, `stroke="${t.line}"`)
    for (let i = 0; i < 4; i++) s += bars(40, 376 + i * 36, [80], t, 9, 0) + rect(w - 140, 374 + i * 36, 100, 12, 6, t.ink, 'opacity="0.7"')
    s += rect(20, h - 152, w - 40, 52, 26, t.card, `stroke="${t.line}"`) + rect(20, h - 88, w - 40, 52, 26, t.accent)
  } else if (kind === "calendar") {
    s += bars(24, 70, [150, 90], t, 12, 22, t.ink)
    const c = (w - 40 - 6 * 8) / 7
    for (let r = 0; r < 5; r++)
      for (let i = 0; i < 7; i++) {
        const on = r === 2 && i === 3
        s += rect(20 + i * (c + 8), 130 + r * (c + 8), c, c, 10, on ? t.accent : r === 1 && i === 5 ? t.soft : t.card, on ? "" : `stroke="${t.line}"`)
      }
    const y0 = 130 + 5 * (c + 8) + 20
    for (let i = 0; i < 4; i++) s += rect(20 + (i % 2) * ((w - 52) / 2 + 12), y0 + Math.floor(i / 2) * 58, (w - 52) / 2, 46, 14, i === 1 ? t.soft : t.card, `stroke="${i === 1 ? t.accent : t.line}"`)
    s += rect(20, y0 + 130, w - 40, 84, 18, t.card, `stroke="${t.line}"`) + circle(56, y0 + 172, 20, t.soft) + bars(90, y0 + 154, [130, 90], t, 9, 18)
    s += rect(20, h - 88, w - 40, 52, 26, t.accent)
  } else {
    s += bars(24, 70, [160], t, 14, 0, t.ink)
    for (let i = 0; i < 6; i++) {
      const y = 110 + i * 84
      s += rect(20, y, w - 40, 72, 16, t.card, `stroke="${t.line}"`) + rect(36, y + 14, 44, 44, 12, i % 3 === 0 ? t.soft : t.line) + bars(94, y + 20, [120, 70], t, 9, 18) + rect(w - 86, y + 26, 46, 20, 10, i === 1 ? t.accent2 : t.soft)
    }
  }
  return s
}

function phone(x: number, y: number, w: number, kind: string, t: Theme, rot = 0) {
  const h = Math.round(w * 2.05)
  const pad = 12
  const id = `clip-${Math.round(x)}-${Math.round(y)}-${kind}`
  return `<g transform="translate(${x} ${y}) rotate(${rot} ${w / 2} ${h / 2})">
    <rect x="6" y="18" width="${w}" height="${h}" rx="${w * 0.14}" fill="#000" opacity="0.25" filter="url(#blur)"/>
    ${rect(0, 0, w, h, w * 0.14, "#0b0b0c")}
    <clipPath id="${id}"><rect x="${pad}" y="${pad}" width="${w - pad * 2}" height="${h - pad * 2}" rx="${w * 0.11}"/></clipPath>
    <g clip-path="url(#${id})" transform="translate(${pad} ${pad})"><g transform="scale(${(w - pad * 2) / 390})">${phoneScreen(kind, 390, ((h - pad * 2) * 390) / (w - pad * 2), t)}</g></g>
    ${rect(w / 2 - w * 0.14, pad + 8, w * 0.28, 22, 11, "#0b0b0c")}
  </g>`
}

/** Màn hình dashboard web trừu tượng. */
function dashboard(w: number, h: number, t: Theme, variant = 0) {
  let s = rect(0, 0, w, h, 0, t.screen)
  s += rect(0, 0, 220, h, 0, t.card, `stroke="${t.line}"`) + rect(24, 28, 34, 34, 10, t.accent) + bars(70, 38, [90], t, 12, 0, t.ink)
  for (let i = 0; i < 7; i++) s += rect(16, 100 + i * 46, 188, 34, 10, i === 1 ? t.soft : "transparent") + circle(40, 117 + i * 46, 7, i === 1 ? t.accent : t.line) + bars(58, 112 + i * 46, [70 + ((i * 23) % 50)], t, 9, 0)
  s += bars(256, 34, [220], t, 18, 0, t.ink) + rect(w - 190, 26, 150, 38, 19, t.accent)
  const cw = (w - 256 - 40 - 3 * 20) / 4
  for (let i = 0; i < 4; i++) s += rect(256 + i * (cw + 20), 92, cw, 110, 18, t.card, `stroke="${t.line}"`) + bars(276 + i * (cw + 20), 114, [70], t, 9) + rect(276 + i * (cw + 20), 140, 90 + (i % 2) * 30, 26, 8, t.ink, 'opacity="0.88"') + rect(276 + i * (cw + 20), 178, 54, 12, 6, i === 2 ? t.accent2 : t.soft)
  const chartW = (w - 256 - 40) * 0.62
  const cy = 226
  s += rect(256, cy, chartW, h - cy - 30, 18, t.card, `stroke="${t.line}"`) + bars(280, cy + 24, [160], t, 12, 0, t.ink)
  const pts: string[] = []
  const n = 12
  for (let i = 0; i < n; i++) {
    const px = 290 + (i * (chartW - 70)) / (n - 1)
    const py = cy + 90 + (h - cy - 170) * (0.75 - 0.5 * Math.sin((i + variant) / 2.2) * (i / n) - i * 0.03)
    pts.push(`${px.toFixed(1)},${py.toFixed(1)}`)
  }
  s += `<polyline points="${pts.join(" ")}" fill="none" stroke="${t.accent}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
  s += `<polygon points="${pts.join(" ")} ${290 + chartW - 70},${h - 60} 290,${h - 60}" fill="${t.accent}" opacity="0.08"/>`
  const lx = 256 + chartW + 20
  const lw = w - lx - 40
  s += rect(lx, cy, lw, h - cy - 30, 18, t.card, `stroke="${t.line}"`) + bars(lx + 22, cy + 24, [120], t, 12, 0, t.ink)
  for (let i = 0; i < 5; i++) s += circle(lx + 40, cy + 82 + i * 56, 16, [t.soft, t.accent2, t.soft, t.accent, t.soft][i]) + bars(lx + 66, cy + 72 + i * 56, [Math.min(lw - 150, 110), 60], t, 8, 16) + rect(lx + lw - 70, cy + 76 + i * 56, 48, 14, 7, t.line)
  return s
}

function browser(x: number, y: number, w: number, h: number, t: Theme, inner: string) {
  const id = `b-${x}-${y}-${w}`
  return `<g transform="translate(${x} ${y})">
    <rect x="10" y="24" width="${w}" height="${h}" rx="18" fill="#000" opacity="0.28" filter="url(#blur)"/>
    ${rect(0, 0, w, h, 18, "#ffffff")}
    ${rect(0, 0, w, 40, 0, "#f1f1f1", 'clip-path="inset(0 round 18px 18px 0 0)"')}
    ${circle(22, 20, 6, "#ff5f57")}${circle(42, 20, 6, "#febc2e")}${circle(62, 20, 6, "#28c840")}
    ${rect(w / 2 - 140, 10, 280, 20, 10, "#e4e4e4")}
    <clipPath id="${id}"><rect x="0" y="40" width="${w}" height="${h - 40}" rx="0"/></clipPath>
    <g clip-path="url(#${id})" transform="translate(0 40)">${inner}</g>
  </g>`
}

function defs(t: Theme) {
  return `<defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.bg1}"/><stop offset="1" stop-color="${t.bg2}"/></linearGradient>
    <linearGradient id="g-${t.accent.slice(1)}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${t.accent}"/><stop offset="1" stop-color="${t.accent2}"/></linearGradient>
    <radialGradient id="glow" cx="0.8" cy="0.1" r="0.7"><stop offset="0" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/></radialGradient>
    <filter id="blur" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="22"/></filter>
  </defs>`
}

function canvas(w: number, h: number, t: Theme, body: string, plain = false) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs(t)}
  ${plain ? rect(0, 0, w, h, 0, t.soft) : rect(0, 0, w, h, 0, "url(#bg)") + rect(0, 0, w, h, 0, "url(#glow)")}
  ${body}</svg>`
}

async function save(rel: string, svg: string, blur = 0) {
  const file = path.join(OUT, rel)
  mkdirSync(path.dirname(file), { recursive: true })
  let img = sharp(Buffer.from(svg))
  if (blur) img = img.blur(blur)
  await img.webp({ quality: 84 }).toFile(file)
  console.log("  ", rel)
}

function iconGrid(names: string[], cols: number, x: number, y: number, cell: number, color: string, tile: string, tileStroke: string) {
  let s = ""
  names.forEach((n, i) => {
    const comp = (Icons as Record<string, unknown>)[n] as React.ComponentType<{ size: number; color: string }> | undefined
    if (!comp) throw new Error("Thiếu icon " + n)
    const svg = renderToStaticMarkup(createElement(comp, { size: cell * 0.42, color }))
    const cx = x + (i % cols) * cell
    const cy = y + Math.floor(i / cols) * cell
    s += rect(cx + 6, cy + 6, cell - 12, cell - 12, cell * 0.22, tile, `stroke="${tileStroke}"`)
    s += `<g transform="translate(${cx + cell * 0.29} ${cy + cell * 0.29})">${svg}</g>`
  })
  return s
}

const ICONS_A = ["HouseIcon", "MagnifierIcon", "BellIcon", "GearIcon", "UserIcon", "StarIcon", "HeartIcon", "CameraIcon", "CalendarIcon", "EnvelopeIcon", "LockIcon", "RocketIcon", "PaletteIcon", "SparkleIcon", "LayersIcon", "GiftIcon", "WalletIcon", "ChartBarIcon", "MessageIcon", "FolderIcon", "ClockIcon", "GlobeIcon", "DownloadIcon", "ShieldCheckIcon"]

async function main() {
  const W = 1600
  const H = 1000

  // Dự án 1: ví điện tử (NDA)
  const f = THEMES.fintech
  await save("projects/vi-dien-tu-ngan-hang-nhat/cover.webp", canvas(W, H, f, phone(270, 150, 330, "home", f, -6) + phone(640, 90, 340, "transfer", f) + phone(1010, 150, 330, "confirm", f, 6)))
  await save("projects/vi-dien-tu-ngan-hang-nhat/flow.webp", canvas(W, H, f, phone(250, 120, 320, "home", f) + phone(640, 120, 320, "transfer", f) + phone(1030, 120, 320, "confirm", f), true))
  await save("projects/vi-dien-tu-ngan-hang-nhat/before.webp", canvas(W, H, { ...f, accent: "#64748b", accent2: "#94a3b8", soft: "#e2e8f0" }, phone(560, 70, 400, "list", { ...f, accent: "#64748b", accent2: "#94a3b8", soft: "#e2e8f0" }), true))
  await save("projects/vi-dien-tu-ngan-hang-nhat/after.webp", canvas(W, H, f, phone(560, 70, 400, "transfer", f), true))
  await save("projects/vi-dien-tu-ngan-hang-nhat/research.webp", canvas(W, H, f, (() => {
    let s = ""
    const colors = ["#fef08a", "#bbf7d0", "#bfdbfe", "#fecaca", "#e9d5ff"]
    for (let c = 0; c < 4; c++) {
      s += rect(120 + c * 350, 120, 320, 760, 24, "#ffffff", 'opacity="0.12"') + rect(150 + c * 350, 150, 160, 18, 9, "#ffffff", 'opacity="0.8"')
      for (let r = 0; r < 4 + (c % 2); r++) s += rect(150 + c * 350 + (r % 2) * 20, 200 + r * 130, 240, 110, 10, colors[(c + r) % 5], `transform="rotate(${((c + r) % 3) - 1} ${270 + c * 350} ${255 + r * 130})"`) + bars(170 + c * 350 + (r % 2) * 20, 225 + r * 130, [180, 140, 90], f, 9, 20, "#00000030")
    }
    return s
  })()), 0)

  // Dự án 2: Creator Hub (web)
  const c = THEMES.creator
  await save("projects/creator-hub/cover.webp", canvas(W, H, c, browser(140, 120, 1180, 740, c, dashboard(1180, 700, c)) + phone(1160, 300, 280, "list", c)))
  await save("projects/creator-hub/dashboard.webp", canvas(W, H, c, browser(80, 80, 1440, 840, c, dashboard(1440, 800, c, 2)), true))
  await save("projects/creator-hub/flow.webp", canvas(W, H, c, phone(250, 120, 320, "list", c) + phone(640, 120, 320, "calendar", c) + phone(1030, 120, 320, "confirm", c), true))
  await save("projects/creator-hub/before.webp", canvas(W, H, { ...c, accent: "#737373", accent2: "#a3a3a3", soft: "#e5e5e5" }, browser(160, 120, 1280, 760, c, dashboard(1280, 720, { ...c, accent: "#737373", accent2: "#a3a3a3", soft: "#e5e5e5" }, 5)), true))
  await save("projects/creator-hub/after.webp", canvas(W, H, c, browser(160, 120, 1280, 760, c, dashboard(1280, 720, c, 1)), true))

  // Dự án 3: phòng khám
  const k = THEMES.clinic
  await save("projects/dat-lich-phong-kham/cover.webp", canvas(W, H, k, browser(120, 160, 980, 660, k, dashboard(980, 620, k, 3)) + phone(980, 110, 330, "calendar", k, 4)))
  await save("projects/dat-lich-phong-kham/flow.webp", canvas(W, H, k, phone(250, 120, 320, "list", k) + phone(640, 120, 320, "calendar", k) + phone(1030, 120, 320, "confirm", k), true))
  await save("projects/dat-lich-phong-kham/dashboard.webp", canvas(W, H, k, browser(80, 80, 1440, 840, k, dashboard(1440, 800, k, 4)), true))
  await save("projects/dat-lich-phong-kham/before.webp", canvas(W, H, { ...k, accent: "#737373", accent2: "#a3a3a3", soft: "#e5e5e5" }, phone(560, 70, 400, "list", { ...k, accent: "#737373", accent2: "#a3a3a3", soft: "#e5e5e5" }), true))
  await save("projects/dat-lich-phong-kham/after.webp", canvas(W, H, k, phone(560, 70, 400, "calendar", k), true))

  // Khoảnh khắc (shot), 1200x900
  const S = { w: 1200, h: 900 }
  await save("shots/the-vi-gradient/1.webp", canvas(S.w, S.h, THEMES.fintech, (() => {
    let s = ""
    for (let i = 0; i < 3; i++) s += `<g transform="rotate(${-12 + i * 10} 600 450)">${rect(330, 300 - i * 20, 540, 330, 34, `url(#g-${THEMES.fintech.accent.slice(1)})`, `opacity="${0.55 + i * 0.2}"`)}${rect(380, 360 - i * 20, 90, 64, 12, "#ffffff", 'opacity="0.55"')}${rect(380, 520 - i * 20, 260, 26, 13, "#ffffff", 'opacity="0.7"')}${circle(810, 560 - i * 20, 28, "#ffffff")}</g>`
    return s
  })()))
  await save("shots/dashboard-toi/1.webp", canvas(S.w, S.h, { ...THEMES.healing, screen: "#0a0a0a", card: "#171717", line: "#262626", ink: "#fafafa", soft: "#064e3b" }, browser(60, 80, 1080, 740, THEMES.healing, dashboard(1080, 700, { ...THEMES.healing, screen: "#0a0a0a", card: "#171717", line: "#262626", ink: "#fafafa", soft: "#064e3b" }, 6))))
  await save("shots/luoi-icon/1.webp", canvas(S.w, S.h, THEMES.healing, iconGrid(ICONS_A, 6, 150, 150, 150, "#052e16", "#ffffff", "#d1fae5"), true))
  await save("shots/lich-hen/1.webp", canvas(S.w, S.h, THEMES.clinic, phone(280, 60, 300, "calendar", THEMES.clinic, -4) + phone(640, 90, 300, "confirm", THEMES.clinic, 4)))
  await save("shots/onboarding/1.webp", canvas(S.w, S.h, THEMES.dusk, (() => {
    let s = circle(600, 400, 230, "#ffffff22") + circle(600, 400, 160, "#ffffff33") + circle(600, 400, 90, THEMES.dusk.accent)
    for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; s += circle(600 + Math.cos(a) * 300, 400 + Math.sin(a) * 300, 18 + (i % 3) * 8, i % 2 ? "#fed7aa" : "#ffffff55") }
    s += rect(420, 730, 360, 22, 11, "#ffffff", 'opacity="0.85"') + rect(480, 770, 240, 14, 7, "#ffffff", 'opacity="0.5"')
    return s
  })()))
  await save("shots/the-gia/1.webp", canvas(S.w, S.h, THEMES.creator, (() => {
    let s = ""
    for (let i = 0; i < 3; i++) { const x = 130 + i * 330; const hi = i === 1; s += rect(x, hi ? 150 : 190, 290, hi ? 600 : 520, 28, hi ? "#ffffff" : "#ffffff26", hi ? "" : 'stroke="#ffffff40"') + rect(x + 30, (hi ? 150 : 190) + 40, 100, 14, 7, hi ? THEMES.creator.accent : "#ffffffaa") + rect(x + 30, (hi ? 150 : 190) + 76, 150, 40, 10, hi ? THEMES.creator.ink : "#ffffff") + bars(x + 30, (hi ? 150 : 190) + 160, [200, 170, 190, 140], { ...THEMES.creator, line: hi ? "#e9e3f5" : "#ffffff40" }, 10, 34) + rect(x + 30, (hi ? 150 : 190) + (hi ? 520 : 440), 230, 48, 24, hi ? THEMES.creator.accent : "#ffffff40") }
    return s
  })()))

  // Hiệu ứng tương tác, 1200x750
  const I = { w: 1200, h: 750 }
  const dark = { ...THEMES.healing, bg1: "#0a0a0a", bg2: "#1f2937" }
  await save("interactions/spotlight-card/thumb.webp", canvas(I.w, I.h, dark, (() => {
    let s = `<radialGradient id="sp" cx="0.38" cy="0.35" r="0.35"><stop offset="0" stop-color="#34d399" stop-opacity="0.45"/><stop offset="1" stop-color="#34d399" stop-opacity="0"/></radialGradient>`
    for (let i = 0; i < 3; i++) s += rect(110 + i * 340, 190, 300, 370, 26, "#171717", 'stroke="#2a2a2a"') + (i === 0 ? rect(110, 190, 300, 370, 26, "url(#sp)") : "") + rect(140 + i * 340, 230, 48, 48, 14, "#262626") + bars(140 + i * 340, 310, [180, 220, 150], { ...dark, line: "#3f3f46" }, 10, 26)
    return s
  })()))
  await save("interactions/magnetic-button/thumb.webp", canvas(I.w, I.h, dark, rect(420, 320, 360, 110, 55, "#34d399") + rect(500, 362, 200, 26, 13, "#052e16") + `<circle cx="790" cy="430" r="160" fill="none" stroke="#34d39955" stroke-dasharray="6 10" stroke-width="3"/>` + `<path d="M880 500 l40 110 l18 -46 l46 -18 z" fill="#ffffff"/>`))
  await save("interactions/shimmer-text/thumb.webp", canvas(I.w, I.h, dark, `<linearGradient id="sh" x1="0" x2="1"><stop offset="0" stop-color="#fafafa"/><stop offset="0.45" stop-color="#fafafa"/><stop offset="0.6" stop-color="#34d399"/><stop offset="0.75" stop-color="#22d3ee"/><stop offset="0.9" stop-color="#6366f1"/></linearGradient>` + rect(170, 300, 860, 70, 35, "url(#sh)") + rect(300, 420, 600, 24, 12, "#ffffff", 'opacity="0.3"')))

  // Lab, 1200x750
  const L = { w: 1200, h: 750 }
  const lab = (theme: Theme, inner: string) => canvas(L.w, L.h, theme, browser(80, 70, 1040, 640, theme, inner))
  const site = (t: Theme, content: string) => rect(0, 0, 1040, 600, 0, t.screen) + rect(40, 30, 36, 36, 10, t.accent) + bars(90, 42, [120], t, 12, 0, t.ink) + content
  await save("lab/healing-icons/thumb.webp", lab(THEMES.healing, site(THEMES.healing, iconGrid(ICONS_A.slice(0, 18), 9, 60, 110, 102, "#111827", "#ffffff", "#e5e7eb"))))
  await save("lab/healing-ui/thumb.webp", lab(THEMES.fintech, site(THEMES.fintech, (() => {
    let s = ""
    const sw = ["#2563eb", "#22c55e", "#0f172a", "#dbeafe", "#f59e0b", "#ef4444"]
    sw.forEach((col, i) => (s += rect(60 + i * 150, 110, 130, 130, 20, col)))
    s += rect(60, 280, 200, 52, 26, "#2563eb") + rect(280, 280, 200, 52, 26, "#ffffff", 'stroke="#cbd5e1"') + rect(500, 280, 52, 52, 26, "#0f172a")
    s += rect(60, 370, 440, 160, 20, "#ffffff", 'stroke="#e2e8f0"') + bars(90, 400, [200, 300, 260], THEMES.fintech, 12, 30) + rect(540, 370, 440, 160, 20, "#ffffff", 'stroke="#e2e8f0"') + rect(570, 400, 380, 44, 12, "#f8fafc", 'stroke="#cbd5e1"') + rect(570, 460, 380, 44, 12, "#f8fafc", 'stroke="#2563eb" stroke-width="2"')
    return s
  })())))
  await save("lab/component-lab/thumb.webp", lab(THEMES.dusk, site(THEMES.dusk, (() => {
    let s = ""
    for (let i = 0; i < 6; i++) s += rect(60 + (i % 3) * 320, 110 + Math.floor(i / 3) * 230, 290, 200, 20, "#ffffff", 'stroke="#e7e5e4"') + rect(90 + (i % 3) * 320, 150 + Math.floor(i / 3) * 230, 120 + (i % 2) * 60, 40, 20, i % 2 ? "#ea580c" : "#1c1917") + bars(90 + (i % 3) * 320, 230 + Math.floor(i / 3) * 230, [180, 120], THEMES.dusk, 9, 20)
    return s
  })())))
  await save("lab/claude-cert-prep/thumb.webp", lab(THEMES.dusk, site({ ...THEMES.dusk, accent: "#d97757" }, (() => {
    let s = rect(60, 110, 920, 60, 14, "#ffffff", 'stroke="#e7e5e4"') + rect(60, 110, 560, 60, 14, "#fed7aa")
    s += bars(60, 210, [700, 520], THEMES.dusk, 16, 32, "#1c1917")
    for (let i = 0; i < 4; i++) s += rect(60, 290 + i * 70, 920, 56, 14, i === 1 ? "#ecfdf5" : "#ffffff", `stroke="${i === 1 ? "#10b981" : "#e7e5e4"}" stroke-width="2"`) + circle(92, 318 + i * 70, 10, i === 1 ? "#10b981" : "#d6d3d1") + bars(120, 312 + i * 70, [300 + (i % 2) * 120], THEMES.dusk, 12, 0)
    return s
  })())))
  await save("lab/prompt-studio/thumb.webp", lab(THEMES.creator, site(THEMES.creator, (() => {
    let s = rect(60, 100, 920, 70, 35, "#ffffff", 'stroke="#e9e3f5"') + rect(820, 112, 146, 46, 23, "#8b5cf6")
    const grads = [["#f472b6", "#8b5cf6"], ["#22d3ee", "#6366f1"], ["#fbbf24", "#f43f5e"], ["#34d399", "#0ea5e9"]]
    grads.forEach((g, i) => {
      s += `<linearGradient id="pg${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="1" stop-color="${g[1]}"/></linearGradient>`
      s += rect(60 + i * 235, 200, 215, 300, 18, `url(#pg${i})`) + rect(80 + i * 235, 460, 120, 14, 7, "#ffffff", 'opacity="0.8"')
    })
    return s
  })())))
  await save("lab/gradient-maker/thumb.webp", lab(THEMES.dusk, site(THEMES.dusk, (() => {
    let s = `<linearGradient id="gm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f97316"/><stop offset="0.5" stop-color="#ec4899"/><stop offset="1" stop-color="#6366f1"/></linearGradient>`
    s += rect(60, 100, 620, 440, 20, "url(#gm)") + rect(720, 100, 260, 440, 20, "#ffffff", 'stroke="#e7e5e4"')
    ;["#f97316", "#ec4899", "#6366f1"].forEach((col, i) => (s += circle(760, 150 + i * 60, 16, col) + bars(790, 144 + i * 60, [140], THEMES.dusk, 12, 0)))
    s += rect(740, 360, 220, 10, 5, "#e7e5e4") + circle(840, 365, 12, "#1c1917") + rect(740, 470, 220, 48, 24, "#1c1917")
    return s
  })())))

  // Tài nguyên, 1600x1000
  await save("resources/healing-icons-figma/cover.webp", canvas(W, H, THEMES.healing, iconGrid(ICONS_A, 8, 180, 140, 155, "#052e16", "#ffffff", "#a7f3d0")))
  const gradientPack = [["#059669", "#0ea5e9", "#6366f1"], ["#f97316", "#ec4899", "#8b5cf6"], ["#0f172a", "#1d4ed8", "#22d3ee"], ["#fef3c7", "#fda4af", "#c4b5fd"]]
  await save("resources/gradient-backgrounds/cover.webp", canvas(W, H, THEMES.dusk, gradientPack.map((g, i) => `<linearGradient id="gp${i}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="0.5" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient>` + rect(130 + (i % 2) * 690, 110 + Math.floor(i / 2) * 400, 650, 370, 24, `url(#gp${i})`)).join("")))
  await save("resources/mau-case-study/cover.webp", canvas(W, H, THEMES.fintech, (() => {
    let s = ""
    for (let i = 0; i < 3; i++) s += rect(170 + i * 440, 140 + (i === 1 ? -30 : 0), 380, 720, 20, "#ffffff") + rect(200 + i * 440, 180 + (i === 1 ? -30 : 0), 320, 180, 12, ["#dbeafe", "#bbf7d0", "#fde68a"][i]) + bars(200 + i * 440, 400 + (i === 1 ? -30 : 0), [240, 300, 280, 200, 260, 150], THEMES.fintech, 12, 30)
    return s
  })()))

  // Bộ gradient để tải (PNG 1920x1080)
  mkdirSync(path.join(process.cwd(), "public", "downloads", "healing-gradients"), { recursive: true })
  for (const [i, g] of gradientPack.entries()) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080"><defs><linearGradient id="a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${g[0]}"/><stop offset="0.5" stop-color="${g[1]}"/><stop offset="1" stop-color="${g[2]}"/></linearGradient></defs><rect width="1920" height="1080" fill="url(#a)"/></svg>`
    await sharp(Buffer.from(svg)).png().toFile(path.join(process.cwd(), "public", "downloads", "healing-gradients", `healing-gradient-${i + 1}.png`))
  }
  writeFileSync(path.join(OUT, ".sample"), "Ảnh trong thư mục này (trừ brand, companies, profile) là ảnh mẫu sinh bởi scripts/gen-sample-images.ts\n")
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
