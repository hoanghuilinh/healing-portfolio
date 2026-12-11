# Brief gửi case study

Phiên bản v01 (11/12/2026). Dùng khi Linh gửi một case study cho Claude viết vào `content/projects/<slug>/`. Mục đích lần đầu: thử content model (plan mục 4.1 và 4.9) bằng nội dung thật trước khi dựng Keystatic.

## Cách gửi

- Linh viết **tiếng Việt**, không cần trau chuốt: gạch đầu dòng là đủ. Claude viết thành văn, rồi dịch sang EN; Linh duyệt cả hai.
- Ảnh: gửi zip hoặc link Figma (frame đã chọn). Claude tự xuất, nén, đặt tên.
- Chưa có số liệu thì ghi "chưa có", không ước đoán. Claude không bịa con số.

## 1. Thông tin chung (điền vào bảng)

| Mục | Ví dụ | Bắt buộc |
|---|---|---|
| Tên dự án | Ví điện tử cho người lớn tuổi | có |
| Khách hàng | Ngân hàng A | có |
| Có NDA không | Không / Có (ghi mô tả thay tên: "Bán lẻ Nhật Bản") | có |
| Vai trò của Linh | Lead UX/UI Designer | có |
| Thời gian | 03/2024 đến 11/2024 | có |
| Nhóm | 2 designer, 6 dev, 1 PM | không |
| Nền tảng | web / iOS / Android / desktop / design system | có |
| Lĩnh vực | fintech / ecommerce / education / health / entertainment / saas / khác | có |
| Việc Linh làm | research / ux / ui / design-system / prototype / motion / frontend | có |
| Công cụ | Figma, Maze, ... | không |
| Link | App Store, web, Behance | không |
| Nổi bật trên trang chủ | có / không | không |

## 2. Nội dung theo mục (mỗi mục 3 đến 6 gạch đầu dòng)

1. **Đoạn dẫn** (2 đến 3 câu): dự án là gì, cho ai, kết quả chính. Dùng làm excerpt và meta description.
2. **Bối cảnh**: sản phẩm, người dùng, vì sao khách cần làm.
3. **Vấn đề**: điều gì không ổn, bằng chứng (dữ liệu, phản hồi, kết quả kiểm thử).
4. **Mục tiêu**: muốn đạt gì, đo bằng gì.
5. **Quy trình**: các bước Linh đã làm (phỏng vấn, khảo sát, wireframe, thử nghiệm...), phát hiện quan trọng nhất.
6. **Giải pháp**: 2 đến 4 quyết định thiết kế chính, mỗi quyết định kèm lý do và màn hình minh hoạ.
7. **Kết quả**: tối đa 3 con số (`+32% giao dịch hoàn tất`), hoặc kết quả định tính nếu không có số.
8. **Bài học**: 1 đến 3 điều Linh rút ra.

Tuỳ chọn: 1 đến 2 câu trích lời người dùng từ research (ghi vai trò, không ghi tên), video quay prototype, ảnh trước và sau.

## 3. Ảnh cần có

| Ảnh | Kích thước gợi ý | Block dùng |
|---|---|---|
| Cover | 2400 x 1500 (16:10) | đầu trang, thẻ dự án |
| Màn hình chính | PNG xuất 2x | `Figure` |
| Luồng 3 màn | 3 màn mobile cùng cỡ | `Gallery` |
| Trước / sau | 2 ảnh cùng cỡ, cùng khung | `Compare` |
| Ảnh quy trình (wireframe, sticky note) | tuỳ | `Figure` |

Với dự án NDA: làm mờ hoặc vẽ lại tên, logo, dữ liệu thật **trước khi gửi**; Claude kiểm tra lại một lượt nhưng không thay được việc này. Sau khi ảnh vào repo, Claude chạy `npm run nda:blur` cho các vùng còn lộ (logo, tên, số liệu); CI chặn nếu ảnh NDA chưa qua bước này.

## 4. Claude trả lại

- `content/projects/<slug>/index.yaml`, `body-vi.mdx`, `body-en.mdx` đúng schema (khi có repo).
- Bảng ghi chỗ schema thiếu hoặc thừa so với nội dung thật, để sửa plan trước P1.
