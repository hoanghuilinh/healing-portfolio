# HANDOFF, Healing Portfolio

Cập nhật: 11/12/2026 (phiên 1, lên kế hoạch).

## Trạng thái

- Chưa dựng app. Repo chỉ có ở máy cloud của phiên, chưa có remote GitHub.
- `docs/plan.md` v02: đã duyệt (bản cũ ở `docs/archive/plan_v01.md`).
- Chờ Linh duyệt: `reviews/wireframe_v01.html` (https://claude.ai/artifact/C9BfH28yXUd3qHZt4AZJZ8), `reviews/moodboard_v01.html` (https://claude.ai/artifact/CdU7DQjJeFJNSw5ymNtG6y).
- `docs/framer-inventory.md`: Framer gần như chưa có nội dung; ảnh chân dung và logo cần Linh xác nhận.
- `docs/case-study-brief.md`: mẫu để Linh gửi case study đầu tiên.
- Môi trường cloud Default đã mở thêm host `healingportfolio.framer.website` và `framerusercontent.com` (để kiểm kê và lấy ảnh Framer).

## Quyết định đã chốt

| Ngày | Quyết định | Lý do |
|---|---|---|
| 11/12/2026 | Web chạy ở `.vercel.app` đến P4; mua tên miền trước P1 | Resend cần tên miền để gửi mail tự trả lời |
| 11/12/2026 | VI + EN từ P1, không làm JA | Khách Nhật đọc tiếng Anh |
| 11/12/2026 | Trung tính + accent terracotta, Inter + Geist Mono; sắc độ cụ thể chờ moodboard | Tác phẩm là nhân vật chính |
| 11/12/2026 | Token shadcn mặc định, không đồng bộ [HL] Design System | Nhanh, độc lập |
| 11/12/2026 | Dự án NDA: ẩn danh + làm mờ ảnh, vẫn công khai | Giữ trang SSG, không cần mật khẩu |
| 11/12/2026 | Không làm phần nhận xét | Linh chọn |
| 11/12/2026 | Menu: Dự án, Sáng tạo ▾, Chia sẻ ▾, Giới thiệu, CV, Cộng tác | Dự án 1 cú bấm; Lab không lấn át Dự án |
| 11/12/2026 | Form Cộng tác thêm trường Dịch vụ (chọn nhiều) | Giữ từ form Framer |

## Việc Linh cần làm

**Nên làm sớm**
- Duyệt wireframe và moodboard, dán kết quả Copy vào chat.
- Tạo repo GitHub `healing-portfolio`, bật "Automatically delete head branches", báo email GitHub dùng để commit.
- Tạo project Vercel từ repo.
- Mua tên miền (trước P1).
- Gửi case study đầu tiên theo `docs/case-study-brief.md`.
- Trả lời câu hỏi trong `docs/framer-inventory.md` (ảnh chân dung, logo, mạng xã hội, chức danh và năm ở từng công ty).

**Khi bắt đầu P1**
- Resend (API key, xác minh tên miền), Cloudflare Turnstile, GitHub App của Keystatic.
- 2 file PDF CV (VI, EN).

## Việc tiếp theo

1. Có kết quả moodboard và wireframe: chốt token, sửa thành bản v02 nếu cần.
2. Có repo: đẩy các commit local lên, bắt đầu P0 trên nhánh `claude/p0-nen-mong`.
3. Có case study: viết MDX theo schema, ghi chỗ lệch để sửa plan.
