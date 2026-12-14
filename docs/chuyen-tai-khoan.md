# Chuyển sang tài khoản Claude khác, làm trên máy

Viết 14/12/2026, khi tài khoản cũ sắp hết token. Mọi quyết định, quy tắc và trạng thái nằm trong repo (`CLAUDE.md`, `docs/HANDOFF.md`, `docs/ui-rules.md`), nên tài khoản mới chỉ cần đọc repo là làm tiếp được. File này liệt kê những thứ **không** nằm trong repo và phải làm tay một lần.

## 1. Cài trên máy (một lần)

1. Node 22, Git, clone repo: làm theo `docs/chay-tren-may.md` mục 1 và 2.
2. Claude Code: https://code.claude.com/docs/en/setup (hoặc app Claude Desktop, tab Code, chọn thư mục `~/Projects/healing-portfolio` thay vì Đám mây). Đăng nhập bằng tài khoản mới.
3. GitHub CLI để Claude mở PR và merge: https://cli.github.com, rồi chạy `gh auth login` và đăng nhập tài khoản GitHub **hoanghuilinh** (chủ repo). Không cần token nào khác.
4. Tác giả commit (Vercel Hobby chỉ deploy commit của chủ project), chạy trong thư mục repo:

```bash
git config user.name "Hoàng Huy Linh"
git config user.email "87406594+hoanghuilinh@users.noreply.github.com"
```

5. Công cụ kiểm tra giao diện (không có trong `package.json`, giống CI). Chạy lại sau mỗi lần `npm install`, vì `npm install` gỡ gói `--no-save`:

```bash
npm install --no-save playwright@1.63.0 lighthouse@12.8.2 axe-core@4.14.1 && npx playwright install chromium
```

## 2. Cài trên tài khoản Claude mới (một lần)

### Tuỳ chọn cá nhân

claude.ai, Settings, Profile, ô "What personal preferences should Claude consider in responses?": dán nguyên văn file `tuy-chon-ca-nhan.txt` Claude gửi kèm (giống tài khoản cũ; file không nằm trong repo vì có ký tự gạch ngang dài mà `check:rules` cấm). Nội dung gồm hai ý: mọi sản phẩm có icon dùng [HL] Icons qua skill `hl-icons`, không tự vẽ, không dùng thư viện khác, không tìm thấy skill thì hỏi trước; không bao giờ dùng dấu gạch ngang dài.

### Skill riêng của Linh

Claude gửi kèm file `healing-skills.zip` (7 skill: `hl-icons`, `vietcetera-blog`, `hl-design-system`, `hl-component-doc`, `figma-icon-card-grid`, `mga-live-sync`, `mobbin-flow-tree`). Bộ icon là tài sản riêng của Linh: **không** đưa vào repo này (repo đã riêng tư từ 14/12/2026, nhưng vẫn giữ bộ icon ở nơi riêng của Linh).

- Dùng trong Claude Code trên máy: giải nén từng file con vào `~/.claude/skills/` để có `~/.claude/skills/hl-icons/SKILL.md`, `~/.claude/skills/vietcetera-blog/SKILL.md`... Mac:

```bash
mkdir -p ~/.claude/skills && cd ~/.claude/skills && unzip -o ~/Downloads/healing-skills.zip && for f in *.zip; do unzip -o "$f" && rm "$f"; done
```

- Windows: mở `healing-skills.zip` bằng File Explorer, giải nén từng file con vào `C:\Users\<tên máy>\.claude\skills\` sao cho có `...\.claude\skills\hl-icons\SKILL.md`.
- Dùng cả trên claude.ai (chat, Cowork): Settings, Capabilities, Skills, tải lên từng file `.zip` con.

Trong repo, site dùng gói npm `@healing-icons/react` (công khai), không cần skill. Skill `hl-icons` chỉ cần khi làm trang duyệt HTML (`reviews/`) hoặc tài liệu có icon.

### Connector (nếu cần)

Figma, Google Drive: claude.ai, Settings, Connectors. Repo này không bắt buộc connector nào.

## 3. Khác nhau giữa phiên đám mây cũ và máy

| Việc | Phiên đám mây (cũ) | Trên máy (mới) |
|---|---|---|
| GitHub API | `env -u GH_TOKEN gh api ...` (biến môi trường hỏng) | `gh api ...` bình thường sau `gh auth login` |
| Playwright, axe, Lighthouse | bản riêng ở thư mục nháp của Claude | cài `--no-save` như mục 1.5; `AXE_PATH` không cần |
| Linh xem kết quả | ảnh, video gửi trong app | mở thẳng http://localhost:3000 (`npm run dev`), ảnh `npm run review` ở `shots/review/` |
| Lịch tự kiểm (scheduled task) | có | không mang sang; việc đó ghi ở `docs/HANDOFF.md`, Việc tiếp theo |
| Chặn mạng | proxy chặn ghi cài đặt repo, vercel.com | không chặn; Claude vẫn không tự đổi cài đặt Vercel, GitHub (Linh làm, Claude gửi link) |

## 4. Prompt mở đầu cho tài khoản mới

Mở Claude Code trong thư mục repo rồi dán:

```text
Mình là Linh, chủ dự án Healing Portfolio (repo hoanghuilinh/healing-portfolio). Mình vừa chuyển từ tài khoản Claude khác sang và giờ làm trên máy (môi trường cục bộ), không dùng phiên đám mây nữa.

Hãy:
1. git pull, rồi đọc CLAUDE.md, docs/HANDOFF.md (đặc biệt mục "Bàn giao 14/12/2026" và "Việc tiếp theo"), docs/chuyen-tai-khoan.md, docs/ui-rules.md.
2. Kiểm tra môi trường: node -v, gh auth status, git config user.name và user.email đúng như docs/chuyen-tai-khoan.md, skill hl-icons có trong phiên không. Thiếu gì thì chỉ mình cách cài, đừng tự đoán.
3. npm install, cài công cụ kiểm tra theo docs/chuyen-tai-khoan.md mục 1.5, rồi chạy npm run lint, npm run typecheck, npm run check:rules, npm run check:content, npm run build, npm run check:404 để xác nhận máy chạy được.
4. Báo lại ngắn: môi trường đã sẵn sàng chưa, việc đang dở là gì, và đề xuất làm gì tiếp theo theo HANDOFF.

Quy tắc giữ nguyên như CLAUDE.md: báo cáo tiếng Việt, kết thúc bằng Đề xuất thêm; "Duyệt tất cả theo đề xuất của bạn" nghĩa là làm hết mục Đề xuất thêm gần nhất; không dấu gạch ngang dài; icon chỉ từ [HL] Icons.
```
