# HANDOFF, Healing Portfolio

Cập nhật: 11/12/2026 (phiên 1, lên kế hoạch).

## Trạng thái

- Chưa dựng app. Đã có: `CLAUDE.md`, `docs/handoff-tham-khao.md`, `docs/plan.md` v01 (chờ duyệt), `reviews/wireframe_v01.html` (chờ duyệt).
- Repo chỉ có ở máy cloud của phiên, chưa có remote GitHub.

## Quyết định đã chốt

| Ngày | Quyết định | Lý do |
|---|---|---|
| 11/12/2026 | Ra mắt bằng `.vercel.app`, mua tên miền ở P4 | Chưa cần tốn phí sớm |
| 11/12/2026 | VI + EN từ P1, không làm JA | Khách Nhật đọc tiếng Anh |
| 11/12/2026 | Trung tính + accent terracotta, Inter + Geist Mono | Tác phẩm là nhân vật chính |
| 11/12/2026 | Token shadcn mặc định, không đồng bộ [HL] Design System | Nhanh, độc lập |
| 11/12/2026 | Dự án NDA: ẩn danh + làm mờ ảnh, vẫn công khai | Giữ trang SSG, không cần mật khẩu |
| 11/12/2026 | Không làm phần nhận xét | Linh chọn |

## Việc Linh cần làm

**Nên làm sớm**
- Duyệt `docs/plan.md` (nhất là mục 2 Phản biện menu và trang chủ).
- Duyệt wireframe, dán kết quả Copy vào chat.
- Tạo repo GitHub `healing-portfolio`, bật "Automatically delete head branches", cho Claude biết email GitHub dùng để commit.
- Tạo project Vercel từ repo.

**Khi bắt đầu P1**
- Tài khoản Resend + API key; Cloudflare Turnstile widget; GitHub App của Keystatic (link trong báo cáo phiên 1).
- Chuẩn bị nội dung 3 đến 4 case study (VI + EN), 2 file PDF CV.

**Ghi nhớ**
- Mail tự trả lời của form cần tên miền đã xác minh trên Resend.

## Việc tiếp theo

1. Linh duyệt plan và wireframe; Claude sửa thành `plan.md` v02 / `wireframe_v02.html` nếu cần.
2. Có repo: đẩy commit này lên, bắt đầu P0 trên nhánh `claude/p0-nen-mong`.
