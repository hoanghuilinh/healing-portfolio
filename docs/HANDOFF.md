# HANDOFF, Healing Portfolio

Cập nhật: 11/12/2026 (phiên 2, dựng app). Bản phiên 1: `docs/archive/HANDOFF_phien1.md`.

## Trạng thái

- App Next.js 16 chạy được, đủ giao diện mọi trang ở VI và EN với **nội dung mẫu**: Trang chủ, Dự án (danh sách + 3 case study), Khoảnh khắc (6), Hiệu ứng (3 demo chạy thật), Bài viết (3), Tài nguyên (3, có file tải), Lab (6), Giới thiệu, CV (web + 2 PDF), Cộng tác (form), 404, sitemap, robots.
- Giao diện bám bản Framer: sidebar tối, ánh xanh ở đáy, tấm nền bo 20px, tên "Linh" chuyển màu. Brand xanh Healing.
- Đã kiểm tra: `lint`, `typecheck`, `build` (69 trang tĩnh), `check:rules` sạch; axe 0 lỗi trên 14 trang × 375/1280 × sáng/tối; không lỗi console.
- Lighthouse (đo trên máy cloud, bản `npm start`, 11/12/2026): desktop 99 đến 100 hiệu năng; mobile 87 đến 97 (dao động giữa các lần đo); Accessibility 100, Best Practices 100; SEO 69 chỉ vì cố ý chặn index (`is-crawlable`), bật `ALLOW_INDEX=1` thì hết. LCP mobile chậm do chờ 4 file font Inter (khoảng 160 KB); đã bật `inlineCss`, bỏ Toaster và TooltipProvider chưa dùng, không tải trước Geist Mono, favicon 44 KB còn 12 KB. Đo lại trên Vercel trước khi kết luận.
- Healing Icons 1.0.4 đã lên npm (gói React có `"use client"`). Đã bỏ file bọc `src/components/icons.ts`, import thẳng `@healing-icons/react`.
- Địa chỉ production: **https://healing-portfolio-rho.vercel.app** (tên `healing-portfolio.vercel.app` là của người khác; Vercel tự thêm `-rho`).
- Vercel: Linh đã tạo project và deploy production (11/12/2026). `SITE_URL` tự lấy `VERCEL_PROJECT_PRODUCTION_URL`; chỉ đặt `NEXT_PUBLIC_SITE_URL` khi có tên miền riêng.
- Keystatic đã gắn (`/keystatic`): chạy `npm run dev` là sửa nội dung trên giao diện, lưu thẳng vào file. GitHub mode đã chạy trên production (11/12/2026): Linh đăng nhập được https://healing-portfolio-rho.vercel.app/keystatic, thấy đủ các mục. GitHub App `healing-portfolio-cms` (Client ID `Iv23liZQ5mtFwhHorw70`), cài riêng cho repo này. Mỗi lần Save là một commit vào `main`.
- Case study thật đầu tiên: `content/projects/fanplus-live` (FanPlus Live nhiều người phát), viết từ tài liệu và file Figma thật của dự án (fileKey `rJftj3mnYYh99tKvBdRb0N`); 6 ảnh xuất từ Figma 2x. Không có số liệu sau ra mắt (tính năng chưa phát hành), kết quả là phạm vi bàn giao. Chờ Linh xác nhận vai trò, thời gian, tên khách.
- Case study thật thứ hai: `content/projects/healing-icons`, số liệu đếm thẳng từ gói `@healing-icons/react` 1.0.4 (3.505 icon × 4 kiểu, 1.518 icon có keyframe làm tay, 6 preset), ngày phát hành lấy từ npm. 4 ảnh sinh bằng chính SVG của gói (script ở scratchpad, không commit). Hai dự án mẫu `creator-hub` và `dat-lich-phong-kham` đã chuyển `status: draft` (ẩn khỏi web, file vẫn giữ); trang Dự án chỉ còn 2 case study thật.
- Case study thật thứ ba: `content/projects/healing-ui` (Healing UI, [HL] Design System), số liệu đếm thẳng trong file Figma `RCHSdihNFoRAU45jXRv6Jd` ngày 11/12/2026: 1.565 biến trong 16 collection, 80 text style, 82 effect style, Button 576 biến thể, 10 brand × 5 neutral × sáng/tối, audit tự chấm 71 → 102/120, changelog 875 dòng, trang Code sync (316 component lên kế hoạch, token xuất 13 collection 1.344 biến). Ảnh `brands.webp`: 10 thẻ cùng instance Badge, Button, Switch, Checkbox, Progress bar, mỗi thẻ một mode 1. Brand, dựng ở trang 🚧 Playground rồi chuyển sang 🗑 Archive (11/12/2026, Linh duyệt), section `2026-12-11 · 10 brand cho case study portfolio · Claude` (https://www.figma.com/design/RCHSdihNFoRAU45jXRv6Jd/?node-id=19438-9175), là bản nháp theo quy tắc Playground. 3 ảnh: bìa là Thumbnail thật của file, dashboard Analytics desktop + mobile, góc bảng Button (script ghép ở scratchpad, không commit). Ngày bắt đầu đang ghi 10/2026 (bản 2.0.0), chưa có ngày kết thúc.
- Sửa a11y nút Tìm kiếm ở header (từ 1280px chữ hiện "Tìm kiếm ⌘K" lệch tên đọc màn hình, axe `label-content-name-mismatch`): bỏ `aria-label`, chữ chuyển `sr-only` dưới xl, phím tắt `aria-hidden`.
- Ảnh trong bài (Figure) bấm để phóng to (`src/components/mdx/FigureZoom.tsx`, Dialog, Esc đóng, trả focus về ảnh); góc ảnh có nút tròn icon phóng to, hiện khi rê chuột hoặc focus, máy cảm ứng luôn hiện. Lý do: từ xl có cột mục lục nên ảnh `size="wide"` cố ý không tràn lề (`xl:[&_figure]:mx-0`), ảnh nhiều chi tiết bị nhỏ.
- Dự án có field tuỳ chọn `ogImage` (khung 4:3, trống thì dùng ảnh bìa) cho ảnh chia sẻ link; Cả 3 case study có `ogImage.webp` riêng: Healing UI (6 thẻ màu thương hiệu), FanPlus Live (2 màn D2, D4 trên nền xanh đậm), Healing Icons (cắt giữa ảnh bìa). Ảnh `brands.webp` giờ gồm bản sáng và tối (section Figma có thêm khung `10 brand · Dark`, node 19440:235438).
- Video trong MDX: `<Video src="...mp4" poster="...webp" label="..." caption="..." cues={[{ start: 0, end: 1.5, text: "..." }]} />` (file ở `public/videos/`, poster ở `public/images/`, kích thước lấy theo poster; video dọc bo góc như màn điện thoại). Không tiếng, lặp lại, tự phát khi lọt vào màn hình, có nút tạm dừng; máy bật giảm chuyển động thì không tự phát. `cues` là phụ đề viết ngay trong bài (sửa được trong Keystatic: khối Video, mục Phụ đề), dựng thành WebVTT dạng data URL: câu đang chạy hiện phía trên video (giữ chỗ 2 dòng để không giật), trong Dialog xem lớn thì dùng phụ đề của trình duyệt, bật sẵn. Poster là khung đẹp nhất (`posterAt` trong script quay); poster và video chỉ tải khi còn cách màn hình 600px, để không tranh băng thông với ảnh bìa. Có 2 video: FanPlus Live (13 giây, prototype artifact `Givr8GQxXsQpDt3fxignWd`, C1 rồi D4 ở 7,4 giây) và Healing UI (12 giây, trang Colors của repo `healing-ui` chạy ở máy, đổi 10 brand rồi sang tối ở 8,3 giây). Quay lại thì kiểm tra mốc `cues`. Quay lại bằng `npm run video:record` (xem đầu `scripts/record-video.mjs`): CSS zoom cho nét, screencast CDP, ffmpeg cắt và nén H.264. Chỉ dùng mp4 vì webm nặng hơn. `check:rules` chặn video trên 1 MB.
- Video ngang có nút xem cỡ lớn (Dialog, có thanh điều khiển; màn hẹp video rộng 56rem, cuộn ngang). Trang dự án có `<Video>` thì video đầu tiên trong bài thành `og:video` (địa chỉ đầy đủ theo `SITE_URL`), để LinkedIn, Slack có thể phát ngay trong bản xem trước link.
- Phiên bản đã quay: prototype FanPlus là artifact `Givr8GQxXsQpDt3fxignWd` bản `1795342067-927a`; Healing UI là repo `healing-ui` commit `6d5eefe`. Đầu phiên có việc FanPlus: xem phiên bản artifact (`get_artifact`), khác bản này thì tải `index.html` và chạy lại `npm run video:record -- fanplus <file>`, kiểm tra mốc chương rồi cập nhật dòng này.
- Link mở sẵn màu thương hiệu: `/du-an/healing-ui?brand=violet` (hoặc blue, orange, amber, yellow, lime, green, emerald, cyan, rose; cả `/en/...`) mở ảnh lớn và khoanh thẻ đó. Figure nhận `zoomParam`, `zoomAreas` (vùng theo % ảnh). Ảnh 10 thương hiệu đổi tên thành `brands-light-dark.webp` vì ghi đè cùng tên làm bộ đệm ảnh của Next giữ bản cũ: thay ảnh thì đổi tên file.
- `check:rules` báo ảnh trên 350 KB trong `public/images`; CI chạy cả khi Keystatic commit thẳng vào `main`.
- Trang chủ: khối Dự án tiêu biểu hiện đúng 3 case study thật theo `order` (FanPlus Live, Healing Icons, Healing UI) vì 2 dự án mẫu đã là nháp; không cần sửa code.
- Hồ sơ: link GitHub đã đổi sang `github.com/hoanghuilinh`; các link mạng xã hội khác vẫn là `example`.
- Đã bỏ hẳn NDA (Linh chốt: mọi dự án đều công khai): bỏ field `confidentiality`, `clientAlias`, huy hiệu NDA, Callout `nda`, script `nda:blur`, `check:nda` và dự án mẫu ví Nhật.
- Lighthouse bản build trên máy cloud (11/12/2026, sau khi thêm ⌘K, chuyển động, OG): desktop 99 đến 100, mobile 89 đến 97, Accessibility 100; Best Practices 96 chỉ vì script Vercel Analytics 404 khi chạy ngoài Vercel; SEO 69 do cố ý chặn index.
- Font Inter tự host (`src/assets/fonts/inter-latin-vi.woff2`, 38 KB, đậm 400 đến 700, chỉ Latin và tiếng Việt, tạo bằng `scripts/build-font.sh`): bản Google cũ tải 3 file (142 KB) vì trang tiếng Việt kéo cả latin-ext. Ảnh LCP dùng `preload` + `fetchPriority="high"` (Next 16 bỏ `priority`: nó không còn tải trước), ảnh khác trên màn đầu dùng `loading="eager"`. `sizes` ảnh bìa dự án, shot lấy từ `WIDE_IMAGE_SIZES` (tính cả sidebar). Lighthouse mobile trên máy cloud sau đợt này: FanPlus 94 đến 96, Healing Icons 96 đến 98, trang chủ 91 đến 97, Dự án 90 đến 95, Healing UI 89 đến 96 (dao động nhiều; ảnh bìa Healing UI nặng nhất, 53 KB ở 750px); FCP từ khoảng 1,8 giây còn 1,1 đến 1,2 giây.
- Ảnh bìa dự án, bài viết dùng chất lượng 60 (`COVER_QUALITY`, `images.qualities: [60, 75]`): nhẹ hơn khoảng 25%, so mắt không khác; ảnh trong bài giữ 75. Geist Mono chỉ còn cho `code` trong bài; nhãn, chip, số thứ tự dùng Inter `tabular-nums`, nên trang không có code chỉ tải một file font. Lighthouse mobile máy cloud sau đợt này: Healing UI 91 đến 95, FanPlus 92 đến 93, trang chủ 92 đến 96, FCP dưới 1,1 giây.
- `npm run check:content` (chạy trong CI trước build): đường dẫn `/images`, `/videos` trong content phải có file, MDX biên dịch được, `cues` hợp lệ, alt của Figure, Compare, Gallery và label của Video không trống, Metrics (MDX và `metrics` trong index.yaml) tối đa 3, bản VI và EN có cùng ảnh, video theo cùng thứ tự (ảnh riêng theo ngôn ngữ đặt đuôi `-vi`, `-en`), bản EN không còn chữ tiếng Việt có dấu (tên riêng được phép nằm trong `VI_NAMES`), slug chữ thường ASCII, ngày dạng YYYY-MM-DD (chứng chỉ YYYY-MM), `project` của Khoảnh khắc có thật. Cảnh báo (không làm CI đỏ): lead hoặc note dưới 50 ký tự, câu đầu trên 160 ký tự. Trong GitHub Actions lỗi hiện thành annotation đúng dòng trên trang commit.
- Meta description: `metaDescription()` trong `src/lib/seo.ts` lấy trọn câu của lead tới 160 ký tự (lead trên trang vẫn đủ 2 đến 3 câu). Field ảnh trong Keystatic có ghi chú về việc đặt lại tên file khi lưu.
- Keystatic Save trên bản thật chạy đủ (11/12/2026): commit `430eac4` của Linh vào `main`, CI và Vercel xanh. Lần thử sửa nhầm field tên quản trị (`handle`) nên web không đổi; Claude đã hoàn tác và đổi nhãn field thành "Tên trong trang quản trị". Keystatic đổi tên ảnh trong mảng theo vị trí (`1.webp` thành `media/0/image.webp`), web vẫn đúng. Hướng dẫn và bảng "dùng hằng ngày": `docs/keystatic-thu-save.md`.
- Tự nén ảnh: CI (push vào `main`) chạy `npm run images:optimize`: ảnh trên 350 KB trong `public/images` đổi sang WebP (tối đa 2400px, chất lượng giảm dần tới khi dưới 350 KB), sửa đường dẫn trong `content/`, commit lại với tác giả là Linh. Thử: PNG 13,9 MB còn 319 KB. `sharp` thành dependency trực tiếp (trước là phụ thuộc gián tiếp qua Next, `image-size.ts` đã dùng).
- Xem trước Nháp: nút Preview trong Keystatic mở `/api/xem-truoc?section=...&slug=...`; route kiểm token GitHub mà Keystatic đặt (`keystatic-gh-access-token`, phải có quyền push repo), bật Draft Mode, chuyển tới trang. Draft Mode bỏ qua cache nên `loadCollection` đọc lại và giữ mục Nháp. Thanh "Đang xem trước" (`PreviewBar`) đọc cookie `hp-preview` ở trình duyệt nên trang vẫn tĩnh với khách. Thoát: POST `/api/xem-truoc/thoat`. Đã thử: khách 404, không token hoặc token giả 401, xem trước 200, thoát về 404; axe 0 lỗi ở 375 và 1280, sáng và tối.
- Keystatic: ô Đoạn dẫn và Ghi chú có ghi chú "câu đầu nên dưới 160 ký tự".
- 404 thật cho slug lạ: Next 16 gửi khung trang (200) cho slug chưa có sẵn rồi mới biết là không có; `noindex` chỉ được chèn khi kịp, có lúc không. `src/lib/known-slugs.ts` đọc slug lúc build, `next.config.ts` thêm rewrite `beforeFiles`: slug không có trong danh sách chuyển tới `/khong-tim-thay` hoặc `/en/page-not-found` (trang luôn gọi `notFound()`, prerender thành 404). Chạy ở tầng định tuyến, trang hợp lệ không chậm thêm. Bài EN chưa dịch cũng ra 404. Mục Nháp nằm trong danh sách để Preview mở được; khách mở slug Nháp thì trang tự hiện "không tìm thấy" (mã vẫn 200, nội dung không lộ). Đã thử: 24 slug lạ ở 8 mục đều 404, trang hợp lệ 200, 404 đúng ngôn ngữ, axe 0 lỗi. Không dùng được: `ensureStatic`, tắt `partialPrefetching` (vẫn 200), điều kiện `missing` cookie trong rewrite (làm luật không chạy), proxy (chậm mọi trang chi tiết).
- Trang 404 gợi ý "Có phải bạn tìm …?" (`NotFoundSuggest`, `src/lib/suggest.ts`): so đường dẫn đang mở với trang đã xuất bản (gõ thiếu, gõ nhầm vài chữ, đúng slug nhưng sai mục); không đủ gần thì không gợi ý.
- `npm run check:404` (CI chạy sau build): mọi URL trong sitemap trả 200, slug lạ ở 8 trang chi tiết trả 404. Đã thử tắt luật rewrite: lệnh báo đủ 8 lỗi.
- Sitemap: bỏ nội dung mẫu (`sample: true`), thêm `lastModified` (ngày cập nhật hoặc ngày đăng). Hiện 24 URL (18 trang danh sách và 3 case study thật × 2 ngôn ngữ).
- Trang chi tiết là nội dung mẫu (`sample: true`) có `robots: noindex, follow`, kể cả khi đã bật `ALLOW_INDEX=1` (đã thử bằng bản build có biến này).
- `npm run check:launch`: danh sách việc trước khi bật index (nội dung mẫu còn lại, link mạng xã hội `example`, email và số liệu trang chủ, hồ sơ còn tick mẫu, việc trên dịch vụ ngoài kèm link). Ngày 11/12/2026: 5 việc trong repo, 19 mục mẫu.
- Tìm kiếm ⌘K chịu gõ nhầm: từ từ 4 chữ lệch 1 chữ, từ 7 chữ lệch 2 chữ vẫn khớp; khớp nguyên văn xếp trên. Dùng chung `editDistance` với gợi ý trang 404.
- Keystatic: danh sách 5 mục có cột Trạng thái và Nội dung mẫu (Keystatic hiện giá trị thô: `published`/`draft`, `true`/`false`; bấm tiêu đề cột để sắp xếp).
- Ghi từ khoá tìm kiếm không ra kết quả (Vercel Analytics custom events): chưa làm. Chưa xác nhận được gói Hobby có custom events không (mạng phiên cloud chặn vercel.com); nếu chỉ có ở gói Pro thì code sẽ không ghi được gì.
- Keystatic: logo Healing ở góc, menu xếp theo tần suất sửa (Hay cập nhật, Tác phẩm, Hồ sơ ít sửa).
- Email báo lỗi CI: Linh đã bật (GitHub Notifications, Actions: Email, Failed workflows only, 11/12/2026).
- `npm run check:content:test` (chạy trong CI): chạy `check:content` trên nội dung lỗi mẫu `scripts/fixtures/content-bad/`, phải bắt đủ đúng các lỗi trong `content-bad.expected.txt`. Thêm luật mới thì thêm ca sai và chạy `-- --update`.
- Trang duyệt đã chốt (wireframe, moodboard, app v01 đến v05) chuyển vào `reviews/archive/` (mục lục kèm link bản web ở `reviews/archive/README.md`); trang đang chờ duyệt (app v06, UX review v01) để ở `reviews/`.
- Poster video: Linh duyệt theo đề xuất (11/12/2026), giữ khung đang dùng (FanPlus giây 6.5, Healing UI giây 7.4 trong `posterAt` của `scripts/record-video.mjs`). Trang duyệt: `reviews/archive/poster_v01.html` (https://claude.ai/artifact/KrdMitHbnJqwcTHRkWaVrb).
- Keystatic lưu là định dạng lại cả file MDX và YAML (danh sách `*`, mảng JSON một dòng, chuỗi ngoặc đơn, `\[HL]`): nội dung không đổi, chỉ khác cách viết. Field ảnh được đặt lại tên theo tên field (ảnh OG là `ogImage.webp`; các file đã đổi sẵn theo quy ước này). Đã thử lưu khối Video ở local 11/12/2026: phụ đề ghi đúng.
- Lighthouse sau khi có video (11/12/2026, máy cloud, `npm start`): FanPlus Live và Healing UI desktop 99 đến 100, mobile 84 đến 92; trang không có video (Healing Icons) cũng 86 đến 90, nên video không làm giảm điểm. LCP là ảnh bìa, nghẽn vẫn ở font như ghi ở trên. Accessibility 100.
- Chưa thử thật: gửi mail (chưa có Resend). Lighthouse trên bản Vercel chưa đo (mạng phiên cloud chặn `*.vercel.app`).
- Trang duyệt: `reviews/archive/app_v01.html`, bản web https://claude.ai/artifact/TEgXV6hR2aJfHNrmbmmaGe
- Khung cố định như Framer (từ lg: tấm nền cách mép 8px, header đứng yên, nội dung cuộn bên trong, `PanelScroll` nhớ vị trí khi Back / Forward theo Navigation API). Đã bỏ mục Tài nguyên (59 trang) và khối "Từ Lab" ở sidebar.
- Đã làm theo rà soát: C1 trang chủ 6 khối, C2 menu mới (Chia sẻ: Bài viết, Dự án cá nhân), B1 Lab đổi tên Dự án cá nhân / Side projects (`/lab` chuyển hướng 308), tấm nền bo 12px (token `rounded-panel`, `rounded-block`). Trang duyệt app v02: https://claude.ai/artifact/DEYK1gpshCC8NvKF5W7pey
- Đã làm thêm: D1 (component shadcn), D3 (bo góc 12px qua token), C4 (mục lục dính, thanh tiến độ, bỏ số liệu lặp ở đầu case study). Trang duyệt app v03: https://claude.ai/artifact/H7FoR2Vq2Uj6NFuLoaXXVS
- Đã làm thêm: C3 (header hiện tên trang khi cuộn qua tiêu đề), E2 (hover thẻ thống nhất), E4 (đường kẻ dưới header khi cuộn), C5 (xem ảnh Khoảnh khắc tại chỗ, phím ←/→). Trang duyệt app v04: https://claude.ai/artifact/EpgRzJ3uG2rj2U5Njhs5os
- Đã làm thêm: F1 tìm kiếm ⌘K, F3 ảnh OG cho mọi trang, tên trang trên header điện thoại, E1 chuyển trang mờ dần, E3 khối hiện dần khi cuộn tới. Trang duyệt app v05: https://claude.ai/artifact/GJva7Hkz5h4QiXAj4tvsjk
- Đã làm thêm: F2 form Cộng tác, RSS Bài viết, ảnh OG sáng hơn, sửa tương phản nút xanh khi rê chuột; D2 chốt giữ xanh Healing. Rà soát UX/UI v01 đã làm hết 16 mục. Trang duyệt app v06: https://claude.ai/artifact/VG1Sh3s4j8XkPNih3PfUJT
- Rà soát UX/UI v01 (16 đề xuất): `reviews/ux-review_v01.html`, bản web https://claude.ai/artifact/5G5D2qu4YY8HkLQZ42xknB
- Repo GitHub: https://github.com/hoanghuilinh/healing-portfolio (đang public, Linh tạo nhầm; chờ Linh quyết định chuyển private). Đã merge #1 (Analytics, Speed Insights) và #2 (Healing Icons 1.0.4).
- GitHub từ phiên cloud: dùng `env -u GH_TOKEN gh api ...` (REST, không GraphQL); biến `GH_TOKEN` của môi trường bị hỏng. Proxy chặn ghi cài đặt repo, luật bảo vệ nhánh và xoá nhánh: những việc này Linh làm tay.

## Quyết định đã chốt

| Ngày | Quyết định | Lý do |
|---|---|---|
| 11/12/2026 | Keystatic giữ nguyên định dạng `content/` (thêm field `handle` làm tên định danh); trang quản trị chỉ mở khi dev hoặc đã có GitHub App | Không phải chuyển dữ liệu; không lộ trang quản trị trống trên web |
| 11/12/2026 | Không có dự án NDA; bỏ toàn bộ phần ẩn danh và làm mờ ảnh (thay quyết định NDA trước đó) | Linh chỉ chọn dự án được công khai |
| 11/12/2026 | Case study thật chỉ dùng dữ kiện có trong tài liệu dự án; chưa có số liệu thì nêu phạm vi bàn giao, không ước đoán | Portfolio cho khách thật đọc |
| 11/12/2026 | D2: giữ xanh Healing làm màu chủ đạo, không đổi sang teal của preset shadcn `b27Ljdmy`; teal chỉ là màu phụ (`--brand-2`) | Khớp logo và bản Framer; mọi phần khác của preset đã trùng |
| 11/12/2026 | Ảnh OG vẽ lúc build bằng `next/og`, không dùng ảnh bìa thô; font Inter TTF để trong repo | Link chia sẻ có thương hiệu và tiêu đề rõ; không phụ thuộc mạng khi build |
| 11/12/2026 | Khoảnh khắc mở ảnh tại chỗ bằng Dialog nhưng vẫn giữ trang riêng cho từng shot | Xem nhanh không rời lưới; trang riêng để chia sẻ link và cho SEO |
| 11/12/2026 | Lab đổi tên Dự án cá nhân / Side projects; trang chủ 6 khối; tấm nền bo 12px | Theo đề xuất trong rà soát v01, Linh duyệt "theo đề xuất của bạn" (các mục khác của rà soát vẫn chờ duyệt) |
| 11/12/2026 | Bỏ mục Tài nguyên; tài nguyên là các web trong Lab | Linh yêu cầu: trùng với Lab |
| 11/12/2026 | Khung cố định chỉ từ lg; điện thoại cuộn cả trang | Cuộn trong khung trên điện thoại làm hỏng thanh địa chỉ và kéo để tải lại |
| 11/12/2026 | Từ commit 747b4bc, tác giả commit dùng email noreply `87406594+hoanghuilinh@users.noreply.github.com` | Repo public; Vercel Hobby vẫn deploy (đã thử). Commit cũ vẫn mang email Gmail, không viết lại lịch sử |
| 11/12/2026 | Tác giả commit dùng hoanghuilinh123@gmail.com (đổi lại 4 commit trước khi đẩy lần đầu) | Vercel Hobby chặn deploy nếu người commit không phải chủ project, như repo Healing Icons |
| 11/12/2026 | Giữ font Inter `display: swap`, đo lại trên Vercel trước khi đổi | Kiểu chữ quan trọng với portfolio thiết kế |
| 11/12/2026 | UI bám và nâng cấp từ bản Framer dang dở | Linh yêu cầu |
| 11/12/2026 | Brand xanh lá Healing (thay terracotta) | Linh chọn, đúng bản Framer |
| 11/12/2026 | Tên miền mua sau khoảng 1 tháng; việc liên quan tên miền chờ tới lúc đó | Linh chọn |
| 11/12/2026 | Dựng thẳng UI cả dự án bằng nội dung mẫu, thay thông tin thật sau | Linh chọn |
| 11/12/2026 | Case study mẫu: khách hư cấu sát lĩnh vực thật; không đặt số liệu giả lên công ty thật | Tránh gây hiểu nhầm |
| 11/12/2026 | Giữ tạm 4 logo công ty và ảnh chân dung thật từ Framer | Linh xác nhận |
| 11/12/2026 | i18n bằng 2 root layout `(vi)` và `(en)/en`, không `[locale]`, không proxy | Trang tĩnh hết, VI ở gốc `/` |
| 11/12/2026 | Nội dung YAML + MDX trong `content/`, Keystatic gắn sau | Chưa có repo GitHub |
| 11/12/2026 | Ẩn 2 dự án mẫu (`status: draft`), chỉ hiện case study thật | Linh duyệt |
| 11/12/2026 | Thêm `sharp` vào dependencies | Đã dùng ở `image-size.ts` qua Next; script nén ảnh cần nó chạy chắc chắn trong CI |
| 11/12/2026 | CI được quyền ghi repo (`contents: write`) để commit ảnh đã nén | Ảnh tải qua Keystatic không cần nén tay |
| 11/12/2026 | Poster video giữ khung đang dùng (FanPlus 6.5 s, Healing UI 7.4 s) | Linh duyệt theo đề xuất ở poster v01 |
| 11/12/2026 | Web chặn index tới khi đặt `ALLOW_INDEX=1` | Nội dung đang là mẫu |
| (phiên 1) | VI + EN, không JA; token shadcn; NDA ẩn danh + làm mờ; không testimonials; form có Dịch vụ | Xem `docs/plan.md` |

## Việc Linh cần làm

- Duyệt app v06 (https://claude.ai/artifact/VG1Sh3s4j8XkPNih3PfUJT), app v05 (https://claude.ai/artifact/GJva7Hkz5h4QiXAj4tvsjk), app v04 (https://claude.ai/artifact/EpgRzJ3uG2rj2U5Njhs5os), app v03 (https://claude.ai/artifact/H7FoR2Vq2Uj6NFuLoaXXVS) (rà soát UX/UI v01 đã làm hết 16 mục: https://claude.ai/artifact/5G5D2qu4YY8HkLQZ42xknB), bấm Copy kết quả, dán vào chat.
- Quyết định repo public hay private: https://github.com/hoanghuilinh/healing-portfolio/settings (Danger Zone). GitHub Free không áp dụng luật bảo vệ nhánh cho repo private.
- Repo: bật "Automatically delete head branches" ở https://github.com/hoanghuilinh/healing-portfolio/settings
- Bảo vệ `main` (nếu giữ public): https://github.com/hoanghuilinh/healing-portfolio/settings/branches, nhánh `main`, tick "Require status checks to pass", chọn `check`.
- Xoá các nhánh `claude/...` đã merge: https://github.com/hoanghuilinh/healing-portfolio/branches
- Xem Speed Insights sau vài ngày có người truy cập: https://vercel.com/hoanghuilinhs-projects/healing-portfolio/speed-insights
- Đo Lighthouse bản thật ở https://pagespeed.web.dev (mobile và desktop), gửi kết quả.
- Khoảng 1 tháng nữa: mua tên miền, rồi tạo Resend (https://resend.com/signup) và Cloudflare Turnstile (https://dash.cloudflare.com/?to=/:account/turnstile).
- Keystatic trên web: client secret đã đổi (Linh xác nhận 11/12/2026). Khi có tên miền: sửa Homepage URL và Callback URL của app ở https://github.com/settings/apps/healing-portfolio-cms.
- Đọc case study Healing UI (`/du-an/healing-ui`) và xác nhận: thời gian bắt đầu (đang ghi 10/2026), vai trò, có muốn công khai link file Figma hoặc repo `healing-ui` không.
- Đọc case study FanPlus Live (`/du-an/fanplus-live`) và xác nhận: vai trò (đang ghi UX/UI Designer), thời gian (đang ghi 11/2026 đến nay), tên khách (đang ghi FanPlus), quy mô đội (đang bỏ trống), có link công khai nào không.
- Gửi link LinkedIn, Behance, Dribbble (nếu có), email liên hệ muốn hiện trên web, và xác nhận các con số ở trang chủ (năm kinh nghiệm, số dự án, số khách Nhật) để thay `profile.yaml`.
- Dần thay nội dung mẫu: `npm run check:sample` liệt kê file cần thay. Case study gửi theo `docs/case-study-brief.md`.

## Việc tiếp theo

1. Nhận kết quả duyệt app v06 và rà soát UX/UI v01, làm các mục được duyệt.
2. Đọc kết quả Lighthouse và Speed Insights trên bản thật; quyết định có cần tự host hoặc thu nhỏ font Inter không.
3. Bật `ALLOW_INDEX=1` khi `npm run check:launch` không còn việc trong repo (Linh gửi link mạng xã hội, email, số liệu trang chủ; thay nội dung mẫu).
4. Khi repo `healing-ui` có component Stable đầu tiên: thêm phần "Từ Figma tới code" vào case study Healing UI (Linh đã duyệt 11/12/2026). Lúc đó quay lại video Healing UI trên trang docs của component (nút, badge đổi theo brand) thay cho bảng token; không dựng trang Showcase bằng component tạm vì `healing-ui` chốt dựng từng component theo F5, không phát hành bản tạm.
5. Thử ảnh OG thật bằng công cụ xem trước link khi có tên miền.
6. Sau khi có tên miền: Resend, mail tự trả lời, Turnstile, `SITE_URL`, Search Console.
