// Tự kiểm tra check:content: chạy trên nội dung lỗi mẫu, so danh sách lỗi với file expected.
// Dùng: npm run check:content:test (thêm --update để ghi lại file expected sau khi đổi luật)
import { spawnSync } from "node:child_process"
import { readFileSync, writeFileSync } from "node:fs"

const FIXTURES = "scripts/fixtures/content-bad"
const EXPECTED = `${FIXTURES}.expected.txt`
const run = spawnSync(process.execPath, ["scripts/check-content.mjs", FIXTURES], {
  encoding: "utf8",
  env: { ...process.env, GITHUB_ACTIONS: "" },
})
const actual = (run.stdout + run.stderr)
  .split("\n")
  .filter((l) => l.startsWith("  "))
  .map((l) => l.trim())
  .sort()
  .join("\n")

if (process.argv.includes("--update")) {
  writeFileSync(EXPECTED, actual + "\n")
  console.log(`Đã ghi ${EXPECTED} (${actual.split("\n").length} lỗi).`)
  process.exit(0)
}

const expected = readFileSync(EXPECTED, "utf8").trim()
if (run.status !== 1 || actual !== expected) {
  const a = new Set(actual.split("\n"))
  const e = new Set(expected.split("\n"))
  console.error("check:content không bắt đúng lỗi mẫu.")
  for (const l of e) if (!a.has(l)) console.error(`  thiếu: ${l}`)
  for (const l of a) if (!e.has(l)) console.error(`  thừa:  ${l}`)
  process.exit(1)
}
console.log(`OK: check:content bắt đủ ${expected.split("\n").length} lỗi và cảnh báo mẫu.`)
