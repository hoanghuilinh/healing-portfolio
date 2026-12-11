# Thử Save trên Keystatic (bản thật)

Mục đích: chắc chắn sửa nội dung trên web sẽ tạo commit vào `main`, CI kiểm tra và Vercel tự đăng bản mới. Mất khoảng 10 phút.

## 1. Sửa thử một mục mẫu

1. Mở https://healing-portfolio-rho.vercel.app/keystatic, bấm **Sign in with GitHub** nếu được hỏi.
2. Ở cột trái chọn **Khoảnh khắc thiết kế**, rồi mục **Lịch hẹn khám** (đây là nội dung mẫu, sửa không ảnh hưởng gì).
3. Tìm field **Tiêu đề**, ô tiếng Việt đang là `Lịch hẹn khám`. Thêm chữ ` thử` vào cuối: `Lịch hẹn khám thử`.
4. Bấm **Save** ở góc trên bên phải. Nút chuyển sang trạng thái đang lưu, vài giây sau hết. Không có thông báo lỗi đỏ là được.

## 2. Xem commit và CI

1. Mở https://github.com/hoanghuilinh/healing-portfolio/commits/main. Dòng trên cùng là commit mới (tên dạng "Update shots/lich-hen"), tác giả là tài khoản của Linh.
2. Bấm vào commit để xem thay đổi. Keystatic viết lại cả file `content/shots/lich-hen/index.yaml` (ngoặc đơn thay ngoặc kép, mảng viết khác). Chuyện này bình thường, nội dung không đổi ngoài chữ vừa sửa.
3. Mở https://github.com/hoanghuilinh/healing-portfolio/actions. Lượt chạy CI mới nhất phải có dấu tích xanh sau khoảng 2 phút. Nếu đỏ, GitHub gửi email (đã bật "Failed workflows only"); chụp màn hình gửi Claude.

## 3. Xem trên web

1. Mở https://vercel.com/hoanghuilinhs-projects/healing-portfolio/deployments. Bản mới nhất chuyển sang **Ready** sau khoảng 1 đến 2 phút.
2. Mở https://healing-portfolio-rho.vercel.app/khoanh-khac và tìm thẻ **Lịch hẹn khám thử**. Thấy chữ "thử" là quy trình chạy đủ.

## 4. Hoàn tác

Quay lại Keystatic, mục **Lịch hẹn khám**, xoá chữ ` thử`, bấm **Save**. Thêm một commit nữa, web trở về như cũ sau 1 đến 2 phút.

## Nếu gặp lỗi

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Bấm Save báo lỗi quyền hoặc 401 | Client secret trên Vercel chưa khớp với GitHub App | Kiểm tra `KEYSTATIC_GITHUB_CLIENT_SECRET` ở https://vercel.com/hoanghuilinhs-projects/healing-portfolio/settings/environment-variables, Redeploy |
| Bị đăng xuất liên tục | Cookie phiên cũ sau khi đổi secret | Đăng xuất GitHub trong Keystatic, đăng nhập lại |
| Save được nhưng CI đỏ ở bước `check:content` | Nội dung sai luật (ảnh thiếu alt, phụ đề chồng nhau, bản EN còn tiếng Việt) | Đọc dòng lỗi trong email CI, sửa lại trong Keystatic, Save |
| CI xanh nhưng web không đổi | Vercel chưa xong hoặc trình duyệt giữ bản cũ | Chờ bản Ready, tải lại trang bằng Ctrl+Shift+R |

Mọi thứ chạy đúng thì báo Claude một câu "Keystatic Save ổn" để ghi vào HANDOFF.
