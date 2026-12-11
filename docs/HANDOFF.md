# HANDOFF, Healing Portfolio

Cập nhật: 11/12/2026 (phiên 2, dựng app). Bản phiên 1: `docs/archive/HANDOFF_phien1.md`.

## Trạng thái

- App Next.js 16 chạy được, đủ giao diện mọi trang ở VI và EN với **nội dung mẫu**: Trang chủ, Dự án (danh sách + 3 case study), Khoảnh khắc (6), Hiệu ứng (3 demo chạy thật), Bài viết (3), Tài nguyên (3, có file tải), Lab (6), Giới thiệu, CV (web + 2 PDF), Cộng tác (form), 404, sitemap, robots.
- Giao diện bám bản Framer: sidebar tối, ánh xanh ở đáy, tấm nền bo 20px, tên "Linh" chuyển màu. Brand xanh Healing.
- Đã kiểm tra: `lint`, `typecheck`, `build` (69 trang tĩnh), `check:rules` sạch; axe 0 lỗi trên 14 trang × 375/1280 × sáng/tối; không lỗi console.
- Lighthouse (đo trên máy cloud, bản `npm start`, 11/12/2026): desktop 99 đến 100 hiệu năng; mobile 87 đến 97 (dao động giữa các lần đo); Accessibility 100, Best Practices 100; SEO 69 chỉ vì cố ý chặn index (`is-crawlable`), bật `ALLOW_INDEX=1` thì hết. LCP mobile chậm do chờ 4 file font Inter (khoảng 160 KB); đã bật `inlineCss`, bỏ Toaster và TooltipProvider chưa dùng, không tải trước Geist Mono, favicon 44 KB còn 12 KB. Đo lại trên Vercel trước khi kết luận.
- Healing Icons 1.0.4 đã lên npm (gói React có `"use client"`). Đã bỏ file bọc `src/components/icons.ts`, import thẳng `@healing-icons/react`.
- Vercel: Linh đã tạo project và deploy production (11/12/2026). `SITE_URL` tự lấy `VERCEL_PROJECT_PRODUCTION_URL`; chỉ đặt `NEXT_PUBLIC_SITE_URL` khi có tên miền riêng.
- Chưa thử thật: gửi mail (chưa có Resend), Keystatic. Lighthouse trên bản Vercel chưa đo (mạng phiên cloud chặn `*.vercel.app`).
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

- Duyệt app v06 (https://claude.ai/artifact/VG1Sh3s4j8XkPNih3PfUJT), app v05 (https://claude.ai/artifact/GJva7Hkz5h4QiXAj4tvsjk), app v04 (https://claude.ai/artifact/EpgRzJ3uG2rj2U5Njhs5os), app v03 (https://claude.ai/artifact/H7FoR2Vq2Uj6NFuLoaXXVS) và các mục còn lại của rà soát UX/UI v01 (https://claude.ai/artifact/5G5D2qu4YY8HkLQZ42xknB; đã làm hết), bấm Copy kết quả, dán vào chat.
- Quyết định repo public hay private: https://github.com/hoanghuilinh/healing-portfolio/settings (Danger Zone). GitHub Free không áp dụng luật bảo vệ nhánh cho repo private.
- Repo: bật "Automatically delete head branches" ở https://github.com/hoanghuilinh/healing-portfolio/settings
- Bảo vệ `main` (nếu giữ public): https://github.com/hoanghuilinh/healing-portfolio/settings/branches, nhánh `main`, tick "Require status checks to pass", chọn `check`.
- Xoá các nhánh `claude/...` đã merge: https://github.com/hoanghuilinh/healing-portfolio/branches
- Bật Analytics và Speed Insights: https://vercel.com/hoanghuilinhs-projects/healing-portfolio/analytics và https://vercel.com/hoanghuilinhs-projects/healing-portfolio/speed-insights
- Đo Lighthouse bản thật ở https://pagespeed.web.dev (mobile và desktop), gửi kết quả.
- Khoảng 1 tháng nữa: mua tên miền, rồi tạo Resend (https://resend.com/signup) và Cloudflare Turnstile (https://dash.cloudflare.com/?to=/:account/turnstile).
- Dần thay nội dung mẫu: `npm run check:sample` liệt kê file cần thay. Case study gửi theo `docs/case-study-brief.md`.

## Việc tiếp theo

1. Nhận kết quả duyệt app v06 và rà soát UX/UI v01, làm các mục được duyệt.
2. Đọc kết quả Lighthouse và Speed Insights trên bản thật; quyết định có cần tự host hoặc thu nhỏ font Inter không.
3. Gắn Keystatic (spike với Next 16), làm mờ ảnh cho dự án NDA (chưa làm: ảnh mẫu đang là hình trừu tượng).
4. Thử ảnh OG thật bằng công cụ xem trước link khi có tên miền.
5. Sau khi có tên miền: Resend, mail tự trả lời, Turnstile, `SITE_URL`, Search Console.
