# Kế hoạch Healing Portfolio

Phiên bản: v03 (11/12/2026). Trạng thái: **đã duyệt** (Linh: "Duyệt tất cả", 11/12/2026). Bản cũ: `docs/archive/plan_v01.md`, `docs/archive/plan_v02.md`.

**Thay đổi lớn ở v03 (ghi đè các mục bên dưới khi mâu thuẫn):**
- Giao diện bám và nâng cấp từ bản Framer dang dở của Linh: sidebar tối cố định bên trái (logo hoa xanh "Healing", nhóm menu, nút trắng dẫn sang Lab ở chân), ánh xanh ở đáy, nội dung trong tấm nền trắng bo 20px, thanh trên có breadcrumb, VI/EN, sáng tối, CV, nút xanh "Cộng tác". Mobile: thanh trên + menu Sheet cùng nội dung sidebar. Menu mục 2 cũ thay bằng sidebar: Trang chủ; Tác phẩm (Dự án thực tế, Khoảnh khắc thiết kế, Hiệu ứng tương tác); Chia sẻ (Bài viết, Tài nguyên); Lab, Giới thiệu, CV.
- Màu brand: **xanh lá Healing** lấy từ Framer (thay terracotta). `--primary` là xanh đậm để chữ trắng đạt 4.5:1; `--brand`, `--brand-2`, `--brand-3` cho ánh sáng và chữ chuyển màu. Moodboard v01 không còn hiệu lực.
- Tên miền: **chưa mua**, dự kiến khoảng 1 tháng nữa. Mọi việc gắn với tên miền (Resend gửi từ tên miền riêng, mail tự trả lời, Turnstile hostname, Search Console, chuyển hướng) dời tới sau khi mua.
- Cách làm: dựng thẳng toàn bộ giao diện P0 đến P3 với **nội dung mẫu** (khách hư cấu sát lĩnh vực thật, không đặt số liệu giả lên công ty thật), thông tin thật thay sau. Mục nào là mẫu có `sample: true`; `npm run check:sample` liệt kê. Web chặn index (`ALLOW_INDEX` khác `1`) tới khi thay xong.
- Nội dung tạm lưu bằng YAML + MDX trong `content/` (đúng hình dạng schema Keystatic dự kiến). Keystatic gắn vào sau, khi có repo GitHub.
- Kiến trúc i18n thực tế: hai root layout `src/app/(vi)` và `src/app/(en)/en`, không dùng `[locale]` hay `proxy.ts`; `src/lib/routes.ts` là nguồn duy nhất cho đường dẫn.

Changelog
- v01 (11/12/2026): bản đầu, theo brief và 7 quyết định Linh chọn trong phiên.
- v03 (11/12/2026): UI theo Framer (sidebar), brand xanh Healing, tên miền dời khoảng 1 tháng, dựng UI cả dự án bằng nội dung mẫu, i18n bằng route group.
- v02 (11/12/2026): mua tên miền trước P1 (để Resend gửi mail tự trả lời); form thêm trường Dịch vụ lấy từ Framer; P4 rút gọn vì Framer gần như chưa có nội dung (`docs/framer-inventory.md`); P0 lấy token từ moodboard; P1 thử content model bằng case study thật theo `docs/case-study-brief.md`.

## 1. Quyết định đã chốt trong phiên này

| Ngày | Quyết định | Lý do |
|---|---|---|
| 11/12/2026 | Ra mắt bằng `healing-portfolio.vercel.app`; **mua tên miền trước P1**, trỏ web sang ở P4 | Resend cần tên miền đã xác minh mới gửi được mail tự trả lời; link gửi khách ổn định sớm |
| 11/12/2026 | VI và EN ngay từ P1; không làm JA | Khách Nhật đọc tiếng Anh; JA tốn công dịch và duy trì mà lợi ích thấp |
| 11/12/2026 | Màu trung tính + 1 accent ấm (terracotta), font Inter + Geist Mono | Tác phẩm là nhân vật chính; accent chỉ để trang trí nhỏ. Inter đọc tốt tiếng Việt |
| 11/12/2026 | Token shadcn mặc định, không đồng bộ từ [HL] Design System | Nhanh, độc lập với Figma; chỉnh dần trong `globals.css` |
| 11/12/2026 | (Đã bỏ cùng ngày: Linh chỉ đưa dự án được công khai) Dự án NDA: ẩn danh tên khách và làm mờ ảnh, vẫn công khai | Giữ được nhiều case study mà không vi phạm NDA; không cần mật khẩu nên mọi trang vẫn SSG |
| 11/12/2026 | Không làm phần nhận xét (testimonials) | Bỏ khỏi trang chủ và content model |
| 11/12/2026 | CMS Keystatic, GitHub mode khi chạy thật | Theo `CLAUDE.md` |

## 2. Phản biện định hướng ban đầu

**Menu.** Định hướng gốc: Tác phẩm ▾ (Dự án, Khoảnh khắc, Hiệu ứng) | Chia sẻ ▾ (Bài viết, Tài nguyên) | Lab | Giới thiệu | Cộng tác | CV.

Vấn đề: "Dự án" là thứ khách cần nhất nhưng bị giấu trong dropdown (thêm 1 cú bấm, khó thấy trong 10 giây đầu). Trong khi Lab (vibe code, là điểm khác biệt) lại nằm ngoài, nổi hơn Dự án, ngược với định vị.

Đề xuất:

```
Dự án | Sáng tạo ▾ | Chia sẻ ▾ | Giới thiệu          [CV]  [Cộng tác]
         ├ Khoảnh khắc   ├ Bài viết
         ├ Hiệu ứng      └ Tài nguyên
         └ Lab
```

- "Dự án" là link thẳng, luôn đứng đầu.
- "Sáng tạo" gom 3 thứ Linh tự làm ngoài công việc khách hàng (shot, hiệu ứng, web cộng đồng): đúng vai "điểm khác biệt, không lấn át".
- Dropdown dùng NavigationMenu của shadcn, mỗi mục có 1 dòng mô tả ngắn (giúp khách Nhật hiểu "Khoảnh khắc" là gì).
- Mobile: Sheet liệt kê phẳng tất cả mục theo nhóm, CV và Cộng tác ở cuối Sheet; nút Cộng tác vẫn hiện trên header.
- Nút **CV**: một nút duy nhất mở `/cv` (CV dạng web, in được) có nút Tải PDF. Một nút gọn hơn hai nút "Xem" và "Tải"; trang `/cv` còn đếm được lượt xem.

**Trang chủ.** Giữ khung gốc, đổi 3 điểm:

1. Logo công ty và con số đưa lên **ngay dưới Hero** (trước case study): bằng chứng uy tín nằm trong màn hình đầu, đúng mục tiêu 10 giây.
2. Thêm khối **Kinh nghiệm và học vấn** dạng dòng thời gian rút gọn (brief yêu cầu trang chủ có phần này), link sang Giới thiệu.
3. Bỏ khối Nhận xét (đã chốt không làm).

Thứ tự cuối: Hero (Xem dự án, Tải CV) > Logo + con số > 3 đến 4 case study nổi bật > Cách mình làm việc > Kinh nghiệm và học vấn > Lab > Khoảnh khắc và bài viết mới > CTA Cộng tác > Footer.

**Hero CTA.** Giữ "Xem dự án" (chính) và "Tải CV" (phụ). Nút "Tải CV" ở Hero tải PDF thẳng (khách tuyển dụng muốn file ngay), còn nút CV trên header mở trang `/cv`.

**Lab mở web ngoài.** Thẻ Lab mở tab mới, có icon `external-link` và `aria-label` ghi rõ "mở trong tab mới". MVP không có trang chi tiết Lab; khi một sản phẩm Lab cần kể chuyện thì viết thành bài viết và gắn link.

## 3. Sitemap và URL

Nguyên tắc:
- Tiếng Việt ở gốc, tiếng Anh dưới `/en`. Đoạn đường dẫn mục (section) dịch theo ngôn ngữ, slug từng nội dung dùng chung cho cả hai ngôn ngữ (ASCII, không dấu).
- Không có trang thẻ (tag) riêng: lọc bằng query `?tag=` để tránh trang mỏng.
- Mọi trang có `hreflang` VI và EN, `canonical`, và có trong `sitemap.xml`. Nội dung chưa có bản EN thì không xuất hiện ở EN (không sinh trang, không có `hreflang` en).
- Nút đổi ngôn ngữ đưa sang đúng trang tương ứng, không về trang chủ.

| Trang | VI | EN | Giai đoạn |
|---|---|---|---|
| Trang chủ | `/` | `/en` | P1 |
| Danh sách dự án | `/du-an` | `/en/projects` | P1 |
| Case study | `/du-an/[slug]` | `/en/projects/[slug]` | P1 |
| Giới thiệu | `/gioi-thieu` | `/en/about` | P1 |
| CV (web, có nút Tải PDF) | `/cv` | `/en/cv` | P1 |
| File CV | `/cv/hoang-huy-linh-cv-vi.pdf` | `/cv/hoang-huy-linh-cv-en.pdf` | P1 |
| Cộng tác (form) | `/cong-tac` | `/en/work-with-me` | P1 |
| Khoảnh khắc | `/khoanh-khac` | `/en/moments` | P2 |
| Chi tiết khoảnh khắc | `/khoanh-khac/[slug]` | `/en/moments/[slug]` | P2 |
| Bài viết | `/bai-viet` | `/en/writing` | P2 |
| Chi tiết bài viết | `/bai-viet/[slug]` | `/en/writing/[slug]` | P2 |
| Lab | `/lab` | `/en/lab` | P2 |
| Hiệu ứng | `/hieu-ung` | `/en/interactions` | P3 |
| Chi tiết hiệu ứng (demo chạy thật) | `/hieu-ung/[slug]` | `/en/interactions/[slug]` | P3 |
| Tài nguyên | `/tai-nguyen` | `/en/resources` | P3 |
| Chi tiết tài nguyên | `/tai-nguyen/[slug]` | `/en/resources/[slug]` | P3 |
| RSS | `/rss.xml` | `/en/rss.xml` | P3 |
| Ảnh OG | `/og/[locale]/[section]/[slug].png` | | P3 |
| Hệ thống | `/sitemap.xml`, `/robots.txt`, 404 | | P0 / P1 |
| Admin CMS | `/keystatic`, `/api/keystatic/*` | | P1 |

Cài đặt: cây route nội bộ `src/app/[locale]/...` dùng tên đoạn tiếng Việt; EN được ánh xạ bằng bảng `src/lib/routes.ts` (một nguồn cho link, nút đổi ngôn ngữ, sitemap, `hreflang`) và rewrite trong `proxy.ts` (Next 16 đổi tên `middleware`, sẽ đọc `node_modules/next/dist/docs/` để xác nhận). Chuỗi giao diện (menu, nút, nhãn) nằm ở `src/i18n/vi.ts` và `src/i18n/en.ts`, type chung để thiếu khoá là lỗi typecheck.

## 4. Content model Keystatic

Quy ước chung
- Thư mục `content/<collection>/<slug>/`: `index.yaml` chứa field ngắn, mỗi field MDX là một file riêng cạnh nó (`body-vi.mdx`, `body-en.mdx`). Ảnh của entry nằm trong `public/images/<collection>/<slug>/`.
- Field song ngữ viết là `{vi, en}` = `fields.object({ vi, en })`. Cột "Bắt buộc" ghi riêng cho VI và EN khi khác nhau.
- Mọi collection có `status` (`draft` / `published`, mặc định `draft`). Chỉ `published` được build.
- `lead` (đoạn dẫn) 2 đến 3 câu, tự đủ nghĩa: dùng làm excerpt trên thẻ và meta description, nên giới hạn 300 ký tự.
- Ảnh luôn có `alt {vi, en}` bắt buộc (axe 0 lỗi).
- Cần kiểm tra trong P1 (spike nửa ngày): Keystatic chạy với Next 16 / React 19, và cách Keystatic lưu nhiều field MDX trong một entry. Nếu không ổn: phương án B là tách mỗi ngôn ngữ thành một entry (`content/projects/vi/<slug>`, `content/projects/en/<slug>`), giữ nguyên field.

Kiểu viết tắt: `text`, `text*` (nhiều dòng), `slug`, `select`, `multiselect`, `checkbox`, `integer`, `date`, `url`, `image`, `file`, `array<...>`, `relation(collection)`, `mdx`.

### 4.1 Collection `projects` (Dự án, case study)

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `title` | `{vi, en}` text, sinh slug từ `vi` | VI, EN | Tên dự án |
| `slug` | slug | có | ASCII, không đổi sau khi xuất bản (đổi thì thêm redirect) |
| `lead` | `{vi, en}` text* | VI, EN | Đoạn dẫn 2 đến 3 câu |
| `confidentiality` | select `public` / `anonymized` | có, mặc định `public` | `anonymized`: ẩn tên khách, hiện huy hiệu NDA |
| `client` | text | có | Tên thật; chỉ hiện khi `public` |
| `clientAlias` | `{vi, en}` text | khi `anonymized` | "Ứng dụng fintech Nhật Bản" |
| `role` | `{vi, en}` text | VI, EN | "Lead UX/UI Designer" |
| `team` | `{vi, en}` text | không | "2 designer, 6 dev, 1 PM" |
| `start`, `end` | date (tháng) | `start` có | `end` trống = đang làm |
| `platforms` | multiselect: web, ios, android, desktop, design-system | có | |
| `industry` | select: fintech, ecommerce, education, health, entertainment, saas, khác | có | Dùng lọc |
| `services` | multiselect: research, ux, ui, design-system, prototype, motion, frontend | có | |
| `tools` | array text | không | Figma, Next.js... |
| `cover` | image | có | 16:10, ảnh NDA phải làm mờ trước khi tải lên |
| `coverAlt` | `{vi, en}` text | VI, EN | |
| `metrics` | array `{value: text, label: {vi, en}}`, tối đa 3 | không | Hiện ở đầu case study và trên thẻ nổi bật |
| `links` | array `{label: {vi, en}, url}` | không | Bản live, Behance |
| `featured` | checkbox | không | Hiện ở trang chủ |
| `order` | integer | không | Thứ tự trong nhóm nổi bật và danh sách |
| `ogImage` | image | không | Trống thì dùng ảnh OG tự sinh (P3) hoặc `cover` |
| `status` | select | có | |
| `body-vi`, `body-en` | mdx | VI, EN | Thân case study, dùng các block ở 4.9 |

### 4.2 Collection `shots` (Khoảnh khắc thiết kế)

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `title` | `{vi, en}` text | VI; EN không bắt buộc | EN trống thì shot không hiện ở EN |
| `slug` | slug | có | |
| `kind` | select: shot, screen, idea, motion | có | Lọc trên trang |
| `note` | `{vi, en}` text* | không | 1 đến 2 câu ý tưởng |
| `media` | array `{image, alt: {vi, en}}`, ít nhất 1 | có | Ảnh đầu là ảnh thẻ |
| `video` | file (mp4/webm) | không | Cho `motion`; đứng yên khi `prefers-reduced-motion` |
| `date` | date | có | Sắp xếp mới nhất trước |
| `tags` | array text | không | |
| `project` | relation(projects) | không | "Thuộc dự án..." |
| `sourceUrl` | url | không | Dribbble, Behance |
| `featured` | checkbox | không | Hiện ở trang chủ |
| `status` | select | có | |

### 4.3 Collection `interactions` (Hiệu ứng tương tác)

Demo là code, không thể nằm trong CMS. Entry trỏ tới một component đăng ký trong code (`src/interactions/<demo>/`); CMS giữ phần mô tả.

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `title` | `{vi, en}` text | VI, EN | |
| `slug` | slug | có | |
| `lead` | `{vi, en}` text* | VI, EN | |
| `demo` | select từ registry `src/interactions/index.ts` | có | Build lỗi nếu khoá không tồn tại |
| `thumbnail` | image | có | Ảnh tĩnh cho thẻ |
| `preview` | file (webm/mp4 ngắn) | không | Chạy khi hover trên chuột, đứng yên khi giảm chuyển động |
| `tech` | multiselect: css, react, canvas, svg, webgl, view-transitions | có | |
| `sourceUrl` | url | không | GitHub, CodePen |
| `date` | date | có | |
| `featured`, `status` | | | |
| `body-vi`, `body-en` | mdx | không | Cách làm, đoạn code (block `CodeBlock`) |

### 4.4 Collection `posts` (Bài viết)

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `title` | `{vi, en}` text | VI; EN không bắt buộc | Thiếu EN thì bài chỉ có ở VI |
| `slug` | slug | có | |
| `lead` | `{vi, en}` text* | VI | Đoạn dẫn 2 đến 3 câu |
| `category` | select: su-nghiep, cuoc-song, thiet-ke, code | có | Lọc trên trang |
| `tags` | array text | không | |
| `cover`, `coverAlt` | image, `{vi, en}` | không | Có cover thì bắt buộc alt |
| `date` | date | có | |
| `updated` | date | không | |
| `featured`, `status` | | | |
| `body-vi` | mdx | có | |
| `body-en` | mdx | khi có `title.en` | Thời gian đọc tính tự động |

### 4.5 Collection `resources` (Tài nguyên)

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `title`, `lead` | `{vi, en}` | VI, EN | |
| `slug` | slug | có | |
| `type` | select: icons, ui-kit, background, template, khac | có | |
| `cover`, `coverAlt` | image, `{vi, en}` | có | |
| `gallery` | array `{image, alt}` | không | |
| `downloads` | array `{label: {vi, en}, file?: file, url?: url, format: text, size: text}` | ít nhất 1 | File nhỏ nằm trong `public/downloads/`, file lớn dùng `url` |
| `license` | select: free-commercial, free-personal, cc-by-4 | có | Hiện rõ cạnh nút tải |
| `externalUrl` | url | không | Figma Community |
| `date`, `tags`, `featured`, `status` | | | |
| `body-vi`, `body-en` | mdx | không | Hướng dẫn dùng |

### 4.6 Collection `lab` (sản phẩm vibe code cho cộng đồng)

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `name` | text | có | Tên riêng, không dịch |
| `slug` | slug | có | Chỉ dùng làm khoá và sự kiện analytics |
| `tagline` | `{vi, en}` text | VI, EN | 1 câu, tối đa 90 ký tự |
| `url` | url | có | Mở tab mới |
| `repoUrl` | url | không | |
| `thumbnail`, `thumbnailAlt` | image, `{vi, en}` | có | 16:10, ảnh chụp web |
| `logo` | image (SVG) | không | |
| `category` | select: icons, design-system, components, learning, prompts, tools | có | Lọc |
| `state` | select: live, beta, building | có | Huy hiệu trên thẻ |
| `launchedAt` | date | có | |
| `tech` | array text | không | |
| `featured`, `order`, `status` | | | |

### 4.7 Singleton

**`profile`** (dùng cho trang chủ, Giới thiệu, CV, footer)

| Field | Kiểu | Bắt buộc | Ghi chú |
|---|---|---|---|
| `name` | text | có | Hoàng Huy Linh |
| `headline` | `{vi, en}` text | VI, EN | H1 trang chủ |
| `intro` | `{vi, en}` text* | VI, EN | 2 đến 3 câu dưới H1, cũng là meta description trang chủ |
| `avatar`, `avatarAlt` | image, `{vi, en}` | có | |
| `location` | `{vi, en}` text | có | |
| `availability` | select: open, limited, busy; `availabilityNote {vi, en}` | có | Chấm trạng thái ở Hero và trang Cộng tác |
| `email` | text | có | Hiện ở footer, form gửi về đây |
| `socials` | array `{platform: select linkedin, behance, dribbble, github, x, threads, facebook; url}` | không | Footer, Giới thiệu |
| `stats` | array `{value: text, label: {vi, en}}`, 3 đến 4 | có | "10+ năm", "50+ dự án" |
| `clients` | array `{name, logo: image SVG đơn sắc, url?}` | không | Dải logo; khách NDA không đưa vào |
| `process` | array `{title: {vi, en}, text: {vi, en}}`, 3 đến 5 | có | Khối "Cách mình làm việc" |
| `skills` | array `{group: {vi, en}, items: array text}` | có | CV, Giới thiệu |
| `about-vi`, `about-en` | mdx | VI, EN | Thân trang Giới thiệu |

**`experience`**: `items` array, mỗi mục:

| Field | Kiểu | Bắt buộc |
|---|---|---|
| `company` | text | có |
| `companyUrl` | url | không |
| `role` | `{vi, en}` text | có |
| `start`, `end` | date (tháng); `end` trống = hiện tại | `start` có |
| `location` | `{vi, en}` text | không |
| `summary` | `{vi, en}` text* | có |
| `highlights` | array `{vi, en}` text | không (dùng cho CV) |

**`education`**: `schools` array `{school, degree: {vi, en}, start, end, note?: {vi, en}}`; `certifications` array `{name, issuer, date, url?}`.

**`cv`**: `pdfVi` file (có), `pdfEn` file (có), `updatedAt` date (có), `note {vi, en}` (không). Trang `/cv` dựng từ `profile` + `experience` + `education`, có CSS in; PDF là file Linh xuất từ Figma (đúng nhận diện hơn PDF tự sinh).

**`site`**: `title {vi, en}`, `description {vi, en}`, `ogImage` (mặc định), `contactTypes` array `{value, label: {vi, en}}` (dùng cho form).

### 4.8 Form Cộng tác (không nằm trong CMS)

| Field | Bắt buộc | Ghi chú |
|---|---|---|
| Tên | có | |
| Email | có | Kiểm tra định dạng |
| Công ty / tổ chức | không | |
| Loại hợp tác | có | Từ `site.contactTypes`: dự án freelance, tuyển dụng, tư vấn, nói chuyện / khác |
| Dịch vụ cần | không, chọn nhiều | Lấy từ form Framer: thiết kế website / app, nghiên cứu người dùng, content / UX writing, design system, khác. Ẩn khi Loại hợp tác là tuyển dụng |
| Ngân sách | không | Khoảng chọn sẵn |
| Thời gian mong muốn | không | |
| Nội dung | có | Tối thiểu 20 ký tự |
| Link tham khảo | không | |
| Honeypot (ẩn) | | Có giá trị thì bỏ qua im lặng |
| Cloudflare Turnstile | có | Xác minh ở server action |

Server action: kiểm tra dữ liệu (zod), xác minh Turnstile, gửi 2 mail qua Resend (mail về Linh có `reply-to` là khách; mail tự trả lời theo ngôn ngữ trang). Thành công hiện trạng thái cảm ơn tại chỗ, lỗi có thông báo và vẫn giữ dữ liệu đã nhập.

Lưu ý: Resend chỉ gửi được cho người lạ khi đã xác minh tên miền riêng. Vì vậy tên miền được mua trước P1 và xác minh trên Resend ngay (gửi mail từ tên miền, kể cả khi web vẫn chạy ở `.vercel.app`). Xem mục 7.

### 4.9 Block MDX cho case study (và bài viết)

Cấu trúc gợi ý cho case study (template có sẵn khi tạo entry): Bối cảnh, Vấn đề, Mục tiêu, Quy trình, Giải pháp, Kết quả, Bài học. Mỗi mục là `##`, mục lục bên trái (desktop) tự sinh từ `##`.

| Block | Props | Dùng khi |
|---|---|---|
| `Figure` | `src`, `alt {vi, en}` (theo file), `caption?`, `size: content / wide / full`, `frame: none / browser / phone` | Một ảnh màn hình |
| `Gallery` | `items[{src, alt}]`, `columns: 2 / 3`, `caption?` | Nhiều màn hình cùng luồng |
| `Compare` | `before`, `after`, `alt`, `labels?` | Trước và sau redesign (thanh kéo, dùng được bàn phím) |
| `Callout` | `tone: insight / note / nda`, nội dung | Phát hiện quan trọng, ghi chú NDA |
| `Metrics` | `items[{value, label}]` | Kết quả có số |
| `Quote` | `text`, `who`, `role?` | Trích lời người dùng từ research |
| `Steps` | `items[{title, text}]` | Quy trình, luồng người dùng |
| `Columns` | 2 cột nội dung tự do | Chữ cạnh ảnh |
| `Video` | `src`, `poster`, `caption?` | Prototype quay màn hình; tự phát chỉ khi không giảm chuyển động, luôn có nút dừng |
| `Embed` | `url` (Figma, YouTube), `title`, `ratio` | Bấm mới tải (giữ Lighthouse 95+) |
| `CodeBlock` | `lang`, `code`, `title?` | Bài viết, hiệu ứng |

Đầu case study tự dựng từ field (không phải block): tiêu đề, đoạn dẫn, ảnh cover, bảng tóm tắt (Khách hàng hoặc tên ẩn danh, Vai trò, Thời gian, Nhóm, Nền tảng, Dịch vụ), `metrics`. Cuối trang: Dự án tiếp theo + CTA Cộng tác.

## 5. Kế hoạch theo giai đoạn

Tiêu chí chất lượng chung cho mọi giai đoạn (gọi tắt **QA chuẩn**): Lighthouse từ 95 trở lên ở cả 4 mục trên trang đại diện; axe 0 lỗi; chụp 375px và 1280px, sáng và tối; `prefers-reduced-motion` đứng yên; 4 lệnh kiểm tra trước commit không ra kết quả; CI xanh.

### P0 Nền móng

Việc:
- Repo GitHub, Next 16 (App Router, Turbopack), TypeScript, Tailwind 4, shadcn (style `radix-rhea`, base `neutral`, như Healing Icons), `cn`, tw-animate-css, next-themes, sonner, `@healing-icons/react`.
- Token: shadcn theo nền Linh chọn ở moodboard (đề xuất `stone`), chỉnh `--muted-foreground` đạt 4.5:1, thêm `--brand` theo accent đã chọn (sáng và tối) chỉ cho trang trí nhỏ. Thang chữ theo moodboard (đề xuất S2). Font Inter (`latin` + `vietnamese`) + Geist Mono.
- Khung i18n: `[locale]`, `src/lib/routes.ts`, `proxy.ts`, `src/i18n/{vi,en}.ts`, nút đổi ngôn ngữ đúng trang.
- Layout: `CONTAINER`, SiteHeader (menu như mục 2, NavigationMenu, Sheet trên mobile), SiteFooter, ThemeToggle, 404 hai ngôn ngữ, trang chủ tạm.
- `docs/ui-rules.md`, `docs/HANDOFF.md`, `README.md`, mục Lệnh trong `CLAUDE.md`.
- CI GitHub Actions: lint, typecheck (`next typegen && tsc --noEmit`), build, `npm run check:rules` (gói 4 lệnh grep).
- Vercel: nối repo, preview mỗi PR, `@vercel/analytics`.

Xong khi:
- `healing-portfolio.vercel.app` chạy trang chủ tạm ở `/` và `/en`, header, footer, đổi sáng / tối, đổi VI / EN đúng trang.
- Menu dùng được bằng bàn phím, Sheet mobile đóng bằng Esc và trả focus.
- CI và Vercel preview xanh trên PR đầu tiên. QA chuẩn đạt.

### P1 MVP thay Framer

Việc:
- Trước khi dựng schema: viết 1 case study thật theo `docs/case-study-brief.md` thành file MDX, sửa content model nếu lệch.
- Spike Keystatic với Next 16 (mục 4); dựng schema `projects` + singleton `profile`, `experience`, `education`, `cv`, `site`. Local mode khi dev, GitHub mode khi chạy thật.
- Block MDX mục 4.9 (trừ `CodeBlock` nếu chưa cần).
- Trang chủ đủ các khối của mục 2, trừ Lab, Khoảnh khắc, Bài viết (ẩn khi collection rỗng, tự hiện khi có).
- Dự án: danh sách lọc theo `industry` / `services`, case study, huy hiệu NDA.
- Giới thiệu, CV web + PDF, Cộng tác (server action + Resend + Turnstile + honeypot).
- SEO: metadata, `hreflang`, canonical, `sitemap.xml`, `robots.txt`, dữ liệu cấu trúc `Person` và `CreativeWork`.
- Analytics: `cv_download`, `cv_view`, `contact_submit`, `project_open`, `lab_open`, `resource_download` (snake_case).
- Nội dung: Linh cung cấp 3 đến 4 case study nổi bật (VI + EN), profile, kinh nghiệm, học vấn, 2 file PDF CV.

Xong khi:
- Mail tự trả lời gửi từ tên miền riêng đã xác minh trên Resend.
- Linh sửa một case study ở `/keystatic` trên bản chạy thật, Keystatic commit vào `main`, Vercel build lại và thay đổi hiện trên web.
- Gửi form ở VI và EN: mail về Linh và mail tự trả lời đều đến nơi; spam thử (honeypot có giá trị, thiếu Turnstile) bị chặn.
- Ít nhất 3 case study đủ VI và EN, 1 dự án NDA hiển thị đúng ẩn danh.
- Không còn trang nào thiếu bản EN trong menu. QA chuẩn đạt trên trang chủ, case study, Cộng tác.

### P2 Khoảnh khắc, Bài viết, Lab

Việc:
- Collection `shots`, `posts`, `lab` + trang danh sách và chi tiết theo sitemap.
- Khoảnh khắc: lưới ảnh, lọc `kind`, mở chi tiết dạng Dialog (vẫn có URL riêng để chia sẻ).
- Bài viết: danh sách lọc `category`, chi tiết có thời gian đọc, mục lục, bài liên quan.
- Lab: lưới thẻ, lọc `category`, huy hiệu `state`, mở tab mới.
- Trang chủ bật khối Lab và "Mới nhất" (shot + bài viết).

Xong khi:
- Linh thêm 1 shot, 1 bài viết, 1 sản phẩm Lab chỉ qua `/keystatic`, không sửa code, và cả ba hiện trên web lẫn trang chủ.
- Bài thiếu EN không xuất hiện ở `/en/writing` và không có link `hreflang` hỏng. QA chuẩn đạt.

### P3 Hiệu ứng, Tài nguyên, tìm kiếm, RSS, OG

Việc:
- `interactions` + registry demo trong `src/interactions/`, mỗi demo tải lười (dynamic import), có nút tạm dừng, đứng yên khi giảm chuyển động.
- `resources` + nút tải, giấy phép, đếm `resource_download`.
- Tìm kiếm ⌘K (shadcn Command): chỉ mục tĩnh sinh lúc build, theo ngôn ngữ, phím tắt ⌘K / Ctrl K, có nút mở trên mobile.
- RSS VI và EN (bài viết + shot).
- Ảnh OG tự sinh cho mọi trang chi tiết (`/og/...png`, nén lúc sinh).

Xong khi:
- Mỗi demo chạy thật ở 375px và 1280px, không làm Lighthouse trang đó dưới 95.
- ⌘K tìm được dự án, bài viết, shot, Lab theo tiêu đề và tag; dùng hết bằng bàn phím.
- RSS hợp lệ (W3C Feed Validator); ảnh OG đúng `image/png` khi dán link vào LinkedIn Post Inspector. QA chuẩn đạt.

### P4 Chuyển nhà

Việc:
- Framer gần như chưa có nội dung (`docs/framer-inventory.md`): chỉ chuyển lời giới thiệu, danh sách công ty và form, phần lớn đã làm ở P1.
- Trỏ tên miền (đã mua trước P1) về Vercel, Turnstile thêm hostname mới, Search Console.
- Cập nhật link trên LinkedIn, Behance, Dribbble, chữ ký email, CV PDF.
- Framer: để 2 tuần trang thông báo đã chuyển (link sang web mới), rồi tắt.

Xong khi:
- Tên miền mới chạy HTTPS, `.vercel.app` chuyển hướng 308 sang tên miền mới.
- Không còn link nào trỏ về `framer.website` (kiểm tra bằng script quét link).
- Search Console đã nhận sitemap; Framer đã tắt.

## 6. Ảnh và dung lượng

- Giai đoạn đầu ảnh trong repo, `next/image` tối ưu (AVIF / WebP). Ảnh gốc tối đa 2400px cạnh dài, chạy script nén trước commit.
- Chuyển sang Cloudinary hoặc Cloudflare R2 khi một trong các điều xảy ra: repo vượt 500 MB, build Vercel quá 10 phút, hoặc vượt hạn mức tối ưu ảnh của Vercel Hobby.

## 7. Rủi ro và việc cần xác minh

| Rủi ro | Cách xử lý |
|---|---|
| Keystatic chưa chạy ổn với Next 16 / React 19 | Spike đầu P1; phương án B: Keystatic chạy ở route riêng hoặc chuyển sang sửa MDX qua GitHub + Claude |
| Lưu nhiều field MDX song ngữ trong một entry | Spike; phương án B ở mục 4 |
| Resend cần tên miền để gửi mail tự trả lời | Đã chốt: mua tên miền trước P1 |
| Tên `healing-portfolio.vercel.app` có thể đã có người dùng | Vercel tự thêm hậu tố; chọn tên dự phòng khi tạo project |
| Vercel Hobby chặn deploy khi tác giả commit không phải chủ project | Commit bằng email GitHub của Linh (cần Linh xác nhận email) |
