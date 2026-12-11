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
- Keystatic đã gắn (`/keystatic`): chạy `npm run dev` là sửa nội dung trên giao diện, lưu thẳng vào file. Đã thử: mở được cả 27 mục, lưu thật một case study rồi site đọc lại đúng (Keystatic viết lại định dạng MDX, giữ nguyên nội dung). Bản chạy thật (GitHub mode) chờ Linh tạo GitHub App; chưa có thì `/keystatic` trả 404.
- Case study thật đầu tiên: `content/projects/fanplus-live` (FanPlus Live nhiều người phát), viết từ tài liệu và file Figma thật của dự án (fileKey `rJftj3mnYYh99tKvBdRb0N`); 6 ảnh xuất từ Figma 2x. Không có số liệu sau ra mắt (tính năng chưa phát hành), kết quả là phạm vi bàn giao. Chờ Linh xác nhận vai trò, thời gian, tên khách.
- Case study thật thứ hai: `content/projects/healing-icons`, số liệu đếm thẳng từ gói `@healing-icons/react` 1.0.4 (3.505 icon × 4 kiểu, 1.518 icon có keyframe làm tay, 6 preset), ngày phát hành lấy từ npm. 4 ảnh sinh bằng chính SVG của gói (script ở scratchpad, không commit). Thứ tự dự án: FanPlus Live, Healing Icons, rồi 2 dự án mẫu.
- Hồ sơ: link GitHub đã đổi sang `github.com/hoanghuilinh`; các link mạng xã hội khác vẫn là `example`.
- Đã bỏ hẳn NDA (Linh chốt: mọi dự án đều công khai): bỏ field `confidentiality`, `clientAlias`, huy hiệu NDA, Callout `nda`, script `nda:blur`, `check:nda` và dự án mẫu ví Nhật.
- Lighthouse bản build trên máy cloud (11/12/2026, sau khi thêm ⌘K, chuyển động, OG): desktop 99 đến 100, mobile 89 đến 97, Accessibility 100; Best Practices 96 chỉ vì script Vercel Analytics 404 khi chạy ngoài Vercel; SEO 69 do cố ý chặn index.
- Chưa thử thật: gửi mail (chưa có Resend), Keystatic GitHub mode. Lighthouse trên bản Vercel chưa đo (mạng phiên cloud chặn `*.vercel.app`).
- Trang duyệt: `reviews/app_v01.html`, bản web https://claude.ai/artifact/TEgXV6hR2aJfHNrmbmmaGe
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
| 11/12/2026 | Web chặn index tới khi đặt `ALLOW_INDEX=1` | Nội dung đang là mẫu |
| (phiên 1) | VI + EN, không JA; token shadcn; NDA ẩn danh + làm mờ; không testimonials; form có Dịch vụ | Xem `docs/plan.md` |

## Việc Linh cần làm

- Duyệt app v06 (https://claude.ai/artifact/VG1Sh3s4j8XkPNih3PfUJT), app v05 (https://claude.ai/artifact/GJva7Hkz5h4QiXAj4tvsjk), app v04 (https://claude.ai/artifact/EpgRzJ3uG2rj2U5Njhs5os), app v03 (https://claude.ai/artifact/H7FoR2Vq2Uj6NFuLoaXXVS) (rà soát UX/UI v01 đã làm hết 16 mục: https://claude.ai/artifact/5G5D2qu4YY8HkLQZ42xknB), bấm Copy kết quả, dán vào chat.
- Quyết định repo public hay private: https://github.com/hoanghuilinh/healing-portfolio/settings (Danger Zone). GitHub Free không áp dụng luật bảo vệ nhánh cho repo private.
- Repo: bật "Automatically delete head branches" ở https://github.com/hoanghuilinh/healing-portfolio/settings
- Bảo vệ `main` (nếu giữ public): https://github.com/hoanghuilinh/healing-portfolio/settings/branches, nhánh `main`, tick "Require status checks to pass", chọn `check`.
- Xoá các nhánh `claude/...` đã merge: https://github.com/hoanghuilinh/healing-portfolio/branches
- Bật Analytics và Speed Insights: https://vercel.com/hoanghuilinhs-projects/healing-portfolio/analytics và https://vercel.com/hoanghuilinhs-projects/healing-portfolio/speed-insights
- Đo Lighthouse bản thật ở https://pagespeed.web.dev (mobile và desktop), gửi kết quả.
- Khoảng 1 tháng nữa: mua tên miền, rồi tạo Resend (https://resend.com/signup) và Cloudflare Turnstile (https://dash.cloudflare.com/?to=/:account/turnstile).
- Bật Keystatic trên web (GitHub mode), làm một lần:
  1. Tạo GitHub App: https://github.com/settings/apps/new
     - GitHub App name: `Healing Portfolio CMS` (tên phải duy nhất trên GitHub; trùng thì thêm hậu tố). Mô tả: để trống.
     - Homepage URL: `https://healing-portfolio-rho.vercel.app`
     - Redirect URI (Callback URL): `https://healing-portfolio-rho.vercel.app/api/keystatic/github/oauth/callback`. Không tick "Allow wildcard matching".
     - Giữ tick "Expire user authorization tokens". Không tick "Request user authorization (OAuth) during installation", "Enable Device Flow".
     - Setup URL: để trống. Webhook: **bỏ tick Active** (khi đó ô Webhook URL hết bắt buộc).
     - Permissions, mở Repository permissions: Contents "Read and write" (Metadata tự thành "Read-only"). Các nhóm khác để "No access". Subscribe to events: không tick.
     - Where can this GitHub App be installed: "Only on this account". Bấm Create GitHub App.
     - Trang app vừa tạo: chép Client ID; bấm "Generate a new client secret" và chép ngay (chỉ hiện một lần). Slug của app là phần cuối URL trang app.
     - Menu trái "Install App", Install, chọn "Only select repositories", chọn `healing-portfolio`.
  2. Thêm 4 biến ở https://vercel.com/hoanghuilinhs-projects/healing-portfolio/settings/environment-variables (Production): `KEYSTATIC_GITHUB_CLIENT_ID`, `KEYSTATIC_GITHUB_CLIENT_SECRET`, `KEYSTATIC_SECRET` (chuỗi ngẫu nhiên dài, ví dụ tạo ở https://generate-secret.vercel.app/64), `NEXT_PUBLIC_KEYSTATIC_GITHUB_APP_SLUG` (tên app trong URL của app). Rồi Redeploy.
  3. Mở `https://healing-portfolio-rho.vercel.app/keystatic`, đăng nhập GitHub. Mỗi lần Save là một commit vào `main` và Vercel tự deploy. Khi có tên miền: sửa 2 URL ở bước 1.
- Đọc case study FanPlus Live (`/du-an/fanplus-live`) và xác nhận: vai trò (đang ghi UX/UI Designer), thời gian (đang ghi 11/2026 đến nay), tên khách (đang ghi FanPlus), quy mô đội (đang bỏ trống), có link công khai nào không.
- Gửi link LinkedIn, Behance, Dribbble (nếu có), email liên hệ muốn hiện trên web, và xác nhận các con số ở trang chủ (năm kinh nghiệm, số dự án, số khách Nhật) để thay `profile.yaml`.
- Quay một đoạn khoảng 10 giây prototype FanPlus Live (ô video đổi chỗ, bảng mời) để gắn vào case study.
- Dần thay nội dung mẫu: `npm run check:sample` liệt kê file cần thay. Case study gửi theo `docs/case-study-brief.md`.

## Việc tiếp theo

1. Nhận kết quả duyệt app v06 và rà soát UX/UI v01, làm các mục được duyệt.
2. Đọc kết quả Lighthouse và Speed Insights trên bản thật; quyết định có cần tự host hoặc thu nhỏ font Inter không.
3. Sau khi Linh tạo GitHub App: thử Keystatic GitHub mode (đăng nhập, lưu thành commit, Vercel deploy).
4. Thử ảnh OG thật bằng công cụ xem trước link khi có tên miền.
5. Sau khi có tên miền: Resend, mail tự trả lời, Turnstile, `SITE_URL`, Search Console.
