# Thử Save trên Keystatic (bản thật)

Mục đích: chắc chắn sửa nội dung trên web sẽ tạo commit vào `main`, CI kiểm tra và Vercel tự đăng bản mới. Mất khoảng 10 phút.

## 1. Sửa thử một mục mẫu

1. Mở https://healing-portfolio-rho.vercel.app/keystatic, bấm **Sign in with GitHub** nếu được hỏi.
2. Ở cột trái chọn **Khoảnh khắc thiết kế**, rồi mục **Lịch hẹn khám** (đây là nội dung mẫu, sửa không ảnh hưởng gì).
3. Kéo xuống field **Tên**, ô **VI** đang là `Lịch hẹn khám`. Thêm chữ ` thử` vào cuối: `Lịch hẹn khám thử`.
   Đừng sửa ô đầu tiên **Tên trong trang quản trị**: ô này cũng ghi `Lịch hẹn khám` nhưng không hiện trên web (lần thử 11/12/2026 sửa nhầm ô này nên web không đổi).
4. Bấm **Save** ở góc trên bên phải. Nút chuyển sang trạng thái đang lưu, vài giây sau hết. Không có thông báo lỗi đỏ là được.

## 2. Xem commit và CI

1. Mở https://github.com/hoanghuilinh/healing-portfolio/commits/main. Dòng trên cùng là commit mới (tên dạng "Update shots/lich-hen"), tác giả là tài khoản của Linh.
2. Bấm vào commit để xem thay đổi. Keystatic viết lại cả file `content/shots/lich-hen/index.yaml` (bỏ ngoặc kép, mảng viết thành nhiều dòng) và có thể đổi tên file ảnh theo vị trí (`1.webp` thành `media/0/image.webp`). Chuyện này bình thường, web vẫn hiện đúng.
3. Mở https://github.com/hoanghuilinh/healing-portfolio/actions. Lượt chạy CI mới nhất phải có dấu tích xanh sau khoảng 2 phút. Nếu đỏ, GitHub gửi email (đã bật "Failed workflows only"); chụp màn hình gửi Claude.

## 3. Xem trên web

1. Mở https://vercel.com/hoanghuilinhs-projects/healing-portfolio/deployments. Bản mới nhất chuyển sang **Ready** sau khoảng 1 đến 2 phút.
2. Mở https://healing-portfolio-rho.vercel.app/khoanh-khac và tìm thẻ **Lịch hẹn khám thử**. Thấy chữ "thử" là quy trình chạy đủ.

## 4. Hoàn tác

Quay lại Keystatic, mục **Lịch hẹn khám**, xoá chữ ` thử` ở field **Tên**, bấm **Save**. Thêm một commit nữa, web trở về như cũ sau 1 đến 2 phút.

## Nếu gặp lỗi

| Hiện tượng | Nguyên nhân thường gặp | Cách xử lý |
|---|---|---|
| Bấm Save báo lỗi quyền hoặc 401 | Client secret trên Vercel chưa khớp với GitHub App | Kiểm tra `KEYSTATIC_GITHUB_CLIENT_SECRET` ở https://vercel.com/hoanghuilinhs-projects/healing-portfolio/settings/environment-variables, Redeploy |
| Bị đăng xuất liên tục | Cookie phiên cũ sau khi đổi secret | Đăng xuất GitHub trong Keystatic, đăng nhập lại |
| Save được nhưng CI đỏ ở bước `check:content` | Nội dung sai luật (ảnh thiếu alt, phụ đề chồng nhau, bản EN còn tiếng Việt) | Đọc dòng lỗi trong email CI, sửa lại trong Keystatic, Save |
| CI xanh nhưng web không đổi | Vercel chưa xong hoặc trình duyệt giữ bản cũ | Chờ bản Ready, tải lại trang bằng Ctrl+Shift+R |

Mọi thứ chạy đúng thì báo Claude một câu "Keystatic Save ổn" để ghi vào HANDOFF.

## Sau khi thử xong: dùng hằng ngày

Sửa trong Keystatic, bấm Save là đủ. Phần sau tự chạy: commit vào `main`, CI kiểm tra, Vercel đăng bản mới sau 1 đến 2 phút. Vài điểm cần biết:

| Tình huống | Điều xảy ra | Nên làm |
|---|---|---|
| Bấm Save | Lên web thật ngay, không có bước duyệt | Muốn soạn dở: đặt **Trạng thái** là **Nháp (không hiện trên web)**, Save, rồi bấm nút **Preview** (góc trên, cạnh Save) để xem bài như trên web; xong mới đổi sang **Đã xuất bản** |
| Nội dung sai làm hỏng build (ví dụ ngày sai, MDX hỏng) | Vercel giữ bản cũ, web không hỏng; GitHub gửi email CI đỏ | Đọc dòng lỗi trong email, sửa lại trong Keystatic |
| Ảnh tải lên quá 350 KB | CI tự nén sang WebP dưới 350 KB, sửa đường dẫn và commit "Nén ảnh lớn tự động (CI)" sau khoảng 2 phút | Không cần làm gì. Muốn ảnh nét hơn thì tự nén trước khi tải (ví dụ https://squoosh.app) |
| Lỗi nhỏ về nội dung (lead quá ngắn, câu đầu quá dài) | CI vẫn xanh, chỉ hiện cảnh báo vàng trên trang commit | Sửa khi tiện |
| Video mới, chữ giao diện (menu, nút), bố cục | Keystatic không sửa được | Nhờ Claude |

## Xem trước bản Nháp

1. Trong Keystatic, mở mục, đặt **Trạng thái** là **Nháp**, bấm **Save**, chờ 1 đến 2 phút cho Vercel đăng bản mới.
2. Bấm **Preview** (cạnh nút Save). Trang mở ra như trên web, có thanh "Đang xem trước" ở đáy. Mục Nháp hiện cả trong danh sách, chỉ với bạn; khách vẫn thấy trang cũ.
3. Xem xong bấm **Thoát xem trước** trên thanh đó.

Preview chỉ chạy khi đang đăng nhập Keystatic bằng tài khoản sửa được repo. Báo lỗi "Cần đăng nhập Keystatic" thì mở lại https://healing-portfolio-rho.vercel.app/keystatic rồi bấm Preview lần nữa.
