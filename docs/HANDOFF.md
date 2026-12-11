# HANDOFF, Healing Portfolio

Cập nhật: 11/12/2026 (phiên 2, dựng app). Bản phiên 1: `docs/archive/HANDOFF_phien1.md`.

## Trạng thái

- App Next.js 16 chạy được, đủ giao diện mọi trang ở VI và EN với **nội dung mẫu**: Trang chủ, Dự án (danh sách + 3 case study), Khoảnh khắc (6), Hiệu ứng (3 demo chạy thật), Bài viết (3), Tài nguyên (3, có file tải), Lab (6), Giới thiệu, CV (web + 2 PDF), Cộng tác (form), 404, sitemap, robots.
- Giao diện bám bản Framer: sidebar tối, ánh xanh ở đáy, tấm nền bo 20px, tên "Linh" chuyển màu. Brand xanh Healing.
- Đã kiểm tra: `lint`, `typecheck`, `build` (69 trang tĩnh), `check:rules` sạch; axe 0 lỗi trên 14 trang × 375/1280 × sáng/tối; không lỗi console.
- Lighthouse (đo trên máy cloud, bản `npm start`, 11/12/2026): desktop 99 đến 100 hiệu năng; mobile 87 đến 97 (dao động giữa các lần đo); Accessibility 100, Best Practices 100; SEO 69 chỉ vì cố ý chặn index (`is-crawlable`), bật `ALLOW_INDEX=1` thì hết. LCP mobile chậm do chờ 4 file font Inter (khoảng 160 KB); đã bật `inlineCss`, bỏ Toaster và TooltipProvider chưa dùng, không tải trước Geist Mono, favicon 44 KB còn 12 KB. Đo lại trên Vercel trước khi kết luận.
- Healing Icons: nhánh `claude/react-use-client` (gói React 1.0.4 có `"use client"`), đã thử build Next với Server Component import thẳng: bản 1.0.3 lỗi, bản mới chạy. Chờ PR, merge và Release; khi có 1.0.4 trên npm thì bỏ file bọc `src/components/icons.ts`.
- Chưa thử thật: gửi mail (chưa có Resend), Keystatic (chưa có repo), Vercel.
- Trang duyệt: `reviews/app_v01.html`, bản web https://claude.ai/artifact/TEgXV6hR2aJfHNrmbmmaGe
- Repo GitHub: https://github.com/hoanghuilinh/healing-portfolio (public), `main` đã đẩy. Nhánh `claude/speed-insights`: Vercel Analytics + Speed Insights, chờ PR.
- `gh` trong môi trường cloud báo token không hợp lệ: Claude đẩy nhánh được nhưng chưa tự mở PR, merge hay chạy workflow.

## Quyết định đã chốt

| Ngày | Quyết định | Lý do |
|---|---|---|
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

- Duyệt app v01 tại https://claude.ai/artifact/TEgXV6hR2aJfHNrmbmmaGe, bấm Copy kết quả, dán vào chat.
- Repo: bật "Automatically delete head branches" ở https://github.com/hoanghuilinh/healing-portfolio/settings
- Tạo project Vercel từ repo: https://vercel.com/new/import?s=https://github.com/hoanghuilinh/healing-portfolio , rồi bật Analytics và Speed Insights trong project.
- Sửa quyền GitHub cho Claude: kết nối lại tại https://claude.ai/connect-github
- Khoảng 1 tháng nữa: mua tên miền, rồi tạo Resend (https://resend.com/signup) và Cloudflare Turnstile (https://dash.cloudflare.com/?to=/:account/turnstile).
- Dần thay nội dung mẫu: `npm run check:sample` liệt kê file cần thay. Case study gửi theo `docs/case-study-brief.md`.

## Việc tiếp theo

1. Nhận kết quả duyệt app v01, sửa thành bản v02.
2. Merge nhánh `claude/speed-insights` khi CI xanh; nối Vercel; đo Lighthouse và Speed Insights trên bản thật.
3. Gắn Keystatic (spike với Next 16), làm mờ ảnh cho dự án NDA (chưa làm: ảnh mẫu đang là hình trừu tượng).
4. Lighthouse trên bản Vercel; OG image, RSS, tìm kiếm ⌘K (P3).
5. Sau khi có tên miền: Resend, mail tự trả lời, Turnstile, `SITE_URL`, Search Console.
