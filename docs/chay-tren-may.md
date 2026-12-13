# Chạy web trên máy của Linh

Claude làm việc trên máy chủ đám mây và đẩy code lên GitHub. Máy của Linh không tự nhận code mới: phải kéo về bằng `git pull`. Hội thoại với Claude thì luôn nằm trong app Claude, không liên quan tới máy.

## 1. Cài một lần

| | Mac | Windows |
|---|---|---|
| Node.js 22 (bản LTS) | https://nodejs.org/en/download | https://nodejs.org/en/download |
| Git | Mở Terminal, gõ `git --version`; máy hỏi cài Command Line Tools thì bấm Cài | https://git-scm.com/download/win (để mặc định mọi bước) |
| Nơi gõ lệnh | Terminal (Spotlight, gõ "Terminal") | Git Bash (cài cùng Git) |

Kiểm tra: `node -v` ra `v22...` (tối thiểu 20.9), `git --version` ra một số phiên bản.

## 2. Tải dự án về (một lần)

Mở Terminal hoặc Git Bash rồi chạy từng lệnh:

```bash
mkdir -p ~/Projects && cd ~/Projects
git clone https://github.com/hoanghuilinh/healing-portfolio.git
cd healing-portfolio
npm install
```

Đặt dự án trong `~/Projects` (không để thẳng ở thư mục người dùng, không trong thư mục ẩn), để sau này dễ chia sẻ thư mục cho Claude nếu app có tính năng đó.

## 3. Mở web

```bash
cd ~/Projects/healing-portfolio
npm run dev
```

Mở http://localhost:3000 (bản tiếng Anh: http://localhost:3000/en). Sửa nội dung bằng Keystatic: http://localhost:3000/keystatic (chế độ local, ghi thẳng vào file trên máy). Tắt server: bấm `Ctrl + C` trong cửa sổ đang chạy.

Không cần file `.env`: thiếu khoá Resend thì form Cộng tác chỉ kiểm tra và báo thành công, không gửi mail.

## 4. Mỗi lần Claude báo đã merge

Mở cửa sổ Terminal thứ hai (để `npm run dev` vẫn chạy) và chạy:

```bash
cd ~/Projects/healing-portfolio
git pull
```

Trang trên trình duyệt tự tải lại. Nếu Claude báo có gói mới (file `package.json` đổi), chạy thêm `npm install` rồi chạy lại `npm run dev`.

## 5. Xem một PR trước khi merge

Claude gửi tên nhánh dạng `claude/<chủ-đề>`:

```bash
git fetch origin
git checkout claude/<chủ-đề>
```

Xem xong quay về bản chính:

```bash
git checkout main
git pull
```

## 6. Xem giống bản thật

`npm run dev` chạy chế độ phát triển (chậm hơn, có thêm công cụ gỡ lỗi). Muốn xem đúng như production:

```bash
npm run build
npm start
```

## Gặp lỗi

| Lỗi | Cách sửa |
|---|---|
| `git pull` báo có thay đổi chưa lưu (`Your local changes would be overwritten`) | Thường do sửa qua Keystatic trên máy. Muốn bỏ: `git stash`, rồi `git pull`. Muốn giữ: báo Claude kèm nội dung lỗi |
| `Port 3000 is in use` | Còn một `npm run dev` khác đang chạy: tìm cửa sổ đó bấm `Ctrl + C`, hoặc mở địa chỉ Next gợi ý (ví dụ http://localhost:3001) |
| `Cannot find module ...` sau khi `git pull` | Chạy `npm install` |
| `node: command not found` hoặc bản Node dưới 20.9 | Cài lại Node 22 ở mục 1, mở cửa sổ Terminal mới |
| Trang trắng hoặc lỗi lạ sau nhiều lần đổi nhánh | Tắt server, xoá thư mục `.next` (`rm -rf .next`), chạy lại `npm run dev` |
