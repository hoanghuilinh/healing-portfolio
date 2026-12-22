# CLAUDE.md, Healing Portfolio

Portfolio cá nhân của Linh (Hoàng Huy Linh), UX/UI Designer 10 năm kinh nghiệm, đang học code và vibe code nhiều dự án. Thay thế bản Framer https://healingportfolio.framer.website/. Linh bỏ hẳn Framer, chỉ dùng code và Figma khi cần.

## Mở đầu mỗi phiên

1. `git pull`
2. Đọc file này, rồi `docs/HANDOFF.md`, rồi `docs/ui-rules.md` nếu việc có đụng giao diện. Máy mới hoặc tài khoản Claude mới: `docs/chuyen-tai-khoan.md`.
3. Mọi quyết định ghi vào repo. Không dựa vào trí nhớ phiên cũ.

## Nguồn tham khảo

- `docs/handoff-tham-khao.md`: tổng kết dự án Healing Icons (stack, quy ước đặt tên, shadcn/Tailwind, lỗi đã gặp, quy trình Linh và Claude). Áp dụng toàn bộ, trừ mục 6 "KHÔNG mang sang" và các điểm khác biệt bên dưới.
- Next 16 khác dữ liệu huấn luyện: đọc `node_modules/next/dist/docs/` trước khi viết code Next.

## Khác biệt so với dự án Healing Icons

- Không dùng `output: "export"`. Chạy Next mặc định trên Vercel (trang nội dung vẫn SSG) vì cần route handler cho CMS và form.
- Nội dung là YAML + MDX trong `content/<collection>/<slug>/` (`index.yaml`, `body-vi.mdx`, `body-en.mdx`), kiểm bằng zod ở `src/lib/schema.ts`. Keystatic đã gắn (`keystatic.config.tsx`, admin `/keystatic`): local mode khi `npm run dev`, GitHub mode khi chạy thật (chỉ mở khi đã đặt biến môi trường GitHub App, chưa đặt thì 404). Đổi field thì sửa cả `keystatic.config.tsx` và `src/lib/schema.ts`. Field trống Keystatic ghi thành `""`, loader bỏ trước khi kiểm. Claude thêm hoặc sửa nội dung bằng cách sửa file đúng schema. Giá trị YAML có dấu phẩy hoặc dấu hai chấm phải đặt trong ngoặc kép.
- Ảnh dùng `next/image` có tối ưu. Giai đoạn đầu ảnh nằm trong repo; có phương án chuyển sang Cloudinary hoặc Cloudflare R2 khi nhiều.
- Form Cộng tác: server action + Resend (mail về cho Linh và mail tự trả lời), chống spam bằng honeypot + Cloudflare Turnstile. Chưa có `RESEND_API_KEY` thì form chỉ kiểm tra và báo thành công. Mail tự trả lời và Turnstile làm sau khi mua tên miền (dự kiến khoảng 1 tháng nữa); mọi việc gắn với tên miền chờ tới lúc đó.
- Giao diện bám và nâng cấp từ bản Framer dang dở: sidebar đen bên trái ở cả hai chế độ (thu gọn được; chỉ phần nội dung đổi sáng tối), ánh ở đáy, nội dung trong tấm nền bo 12px như Framer. Chi tiết ở `docs/ui-rules.md`.
- Màu: token shadcn theo **100% preset `b27I2r68`** (Rhea, nền Neutral, nhấn Blue, chart Neutral, font Inter, bo `0.625rem`; Linh chốt 17/12/2026, thay xanh lá Healing). `--primary` dành cho nền (nút, `bg-primary/10`); chữ nhấn dùng `text-sidebar-primary` (bản dark của `--primary` chỉ đạt 2.2:1 trên nền tối). Khác preset: `--muted-foreground` sáng 0.5 thay 0.556 để đạt 4.5:1; sidebar luôn đen (token sidebar lấy bản tối của preset, `SidebarNav` và menu điện thoại bọc lớp `dark`). Ánh ở đáy và chữ chuyển màu pha `--sidebar-primary`, `--chart-2`, `--primary` (Linh duyệt 17/12/2026). Không thêm token màu riêng. Font Inter + Geist Mono.
- Nội dung hiện là **mẫu** (`sample: true`), trừ ảnh chân dung, logo công ty, và các case study thật `fanplus-live`, `healing-icons`, `healing-ui`. Khách trong case study mẫu là hư cấu; không đặt số liệu giả lên công ty thật. Web chặn index tới khi đặt `ALLOW_INDEX=1`.
- Song ngữ VI (gốc `/`) và EN (`/en`), không làm JA. Hai root layout `src/app/(vi)` và `src/app/(en)/en`; route mỏng gọi component trong `src/components/pages/`. Đường dẫn chỉ lấy từ `src/lib/routes.ts`. Chữ giao diện ở `src/i18n/{vi,en}.ts`.
- Không có dự án NDA: Linh chỉ chọn dự án được công khai (chốt 11/12/2026), nên không có ẩn danh hay làm mờ ảnh. Không có phần nhận xét (testimonials).

## Quy tắc bắt buộc

- Icon: chỉ dùng `@healing-icons/react`. Không Lucide, Heroicons, Font Awesome, Material, emoji, không tự vẽ icon. `shadcn add` tự thêm `lucide-react`: đổi ngay. Từ bản 1.0.4 gói có sẵn `"use client"`: import thẳng `@healing-icons/react` ở mọi nơi, kể cả Server Component.
- Không bao giờ dùng dấu gạch ngang dài (U+2014) trong code, nội dung, tài liệu, commit.
- Màu chỉ qua token shadcn (`bg-background`, `text-muted-foreground`...). Cấm hex, `oklch()` viết tay, class màu Tailwind có sẵn trong component.
- Slug ASCII không dấu (`du-an`, `khoanh-khac`).
- Bài viết: tiêu đề, đoạn dẫn 2 đến 3 câu (tự đủ nghĩa, dùng lại làm excerpt trên thẻ và meta description), rồi thân bài.
- Trang duyệt HTML làm cho Linh (wireframe, mockup, bảng duyệt) luôn có nút chuyển ngôn ngữ VI/EN cho toàn bộ chữ và ghi chú, cùng nút Ổn / Cần sửa và Copy kết quả.
- File duyệt, mockup, tài liệu không ghi đè khi sửa: lưu bản mới có hậu tố phiên bản (`home_v01.html`, `home_v02_dark-mode.html`), ghi một dòng changelog.

## Mục tiêu sản phẩm

- Khách hàng (có khách Nhật đọc tiếng Anh) hiểu trong 10 giây: Linh là ai, làm được gì, dự án nào tiêu biểu, liên hệ thế nào.
- Định vị chính là UX/UI Designer; vibe code (Lab, Hiệu ứng) là điểm khác biệt, không lấn át Dự án thực tế.
- Kho lưu trữ sự nghiệp lâu dài: thêm dự án, bài viết, shot, sản phẩm Lab mà không cần sửa code.
- Chất lượng: Lighthouse từ 95 trở lên ở mọi mục, axe 0 lỗi, kiểm tra 375px và 1280px, sáng và tối, tôn trọng `prefers-reduced-motion`.

## Cách làm việc

- **Phạm vi phiên: chỉ làm Healing Portfolio** (Linh chốt 22/12/2026). Không đề xuất, không sửa code, không mở PR hay merge ở repo khác của Linh (`healing-ui`, `Healing-Icons`...), kể cả khi viết bài hay case study mà thấy lỗi bên đó. Mỗi dự án có phiên riêng. Repo khác chỉ được đọc để lấy số liệu, ảnh cho portfolio. "Duyệt tất cả theo đề xuất" cũng chỉ tính việc của portfolio, và mục "Đề xuất thêm" chỉ ghi việc của portfolio.
- Việc lớn: đề xuất kế hoạch, chờ Linh duyệt. Việc nhỏ: cứ làm.
- "Duyệt tất cả theo đề xuất của bạn" nghĩa là làm hết mục "Đề xuất thêm" gần nhất.
- Mỗi việc một nhánh `claude/<chủ-đề>`, PR nháp; CI xanh (job `check`: lint, typecheck, build, check:404, check:layout, check:flows) mới chuyển ready và squash merge. Nhánh `claude/*` không deploy lên Vercel (`vercel.json` `git.deploymentEnabled`, chốt 13/12/2026 sau khi hết 100 deploy/ngày của gói Hobby), nên PR không có link preview và không chờ Vercel; chỉ `main` deploy, mỗi lần merge một deploy. Vẫn kiểm tra hết trên máy rồi mới push, mỗi PR cố gắng push một lần (đỡ tốn lượt chạy CI).
- Linh duyệt giao diện trước khi merge, không qua link deploy. Làm trên máy (từ 14/12/2026, xem `docs/chuyen-tai-khoan.md`): Linh mở http://localhost:3000 trên nhánh đang làm, Claude chạy `npm run review` và chỉ đường dẫn ảnh trong `shots/review/`. Phiên đám mây: gửi ảnh `npm run review` của các trang bị ảnh hưởng thẳng trong app, và với chuyển động hoặc tương tác thì thêm video ngắn trước và sau (quay bằng Playwright `recordVideo`, nén mp4 bằng ffmpeg, mỗi video vài giây, ở 375 hoặc 1280px tuỳ chỗ đổi). Gửi trước khi merge để Linh kịp bảo sửa.
- Repo GitHub **công khai** (Linh chuyển public 16/12/2026, mọi repo của Linh đều là dự án cộng đồng, kể cả `healing-ui`, `hl-icons`): không commit khoá, token, thông tin cá nhân chưa muốn công bố; nội dung Nháp và trường "Ý chính" ai cũng đọc được trên GitHub. "Allow auto-merge" đã bật (16/12/2026) nhưng `main` chưa có ruleset bắt buộc job `check` (proxy chặn Claude tạo; Linh chọn không làm để khỏi chặn nhầm Keystatic và bước nén ảnh), nên tự merge của GitHub không chờ CI: Claude tự chờ CI xanh rồi squash merge.
- Xoá nhánh trên GitHub: phiên đám mây không xoá được (proxy chặn). Ghi tên nhánh vào `.github/xoa-nhanh.txt` qua PR; workflow `xoa-nhanh.yml` xoá khi file lên `main`, và mỗi thứ Hai tự xoá nhánh `claude/*` có PR đóng không merge, cũ hơn 7 ngày. Nhánh có PR đã merge thì GitHub tự xoá.
- Tác giả commit: Hoàng Huy Linh <87406594+hoanghuilinh@users.noreply.github.com> (email noreply của tài khoản GitHub chủ project: Vercel Hobby nhận, không lộ email cá nhân; đã thử 11/12/2026), cuối commit có dòng `Co-Authored-By` của Claude. Lời commit và PR tiếng Việt, ngắn, nói thay đổi gì và vì sao.
- Báo cáo tiếng Việt, thuật ngữ kỹ thuật giữ tiếng Anh: rõ cái đã xong và đã kiểm tra, cái chưa thử thật, cái bị chặn và vì sao. Việc Linh phải tự làm trên dịch vụ ngoài: gửi link thẳng tới trang cài đặt.
- Luôn kết thúc báo cáo bằng **Đề xuất thêm**: 2 đến 4 cải tiến, mỗi mục có lý do ngắn.
- Trước commit, các lệnh kiểm tra ở mục 4 của `docs/handoff-tham-khao.md` phải không ra kết quả.
- Cuối mỗi phiên cập nhật `docs/HANDOFF.md` (Trạng thái, Quyết định đã chốt, Việc Linh cần làm, Việc tiếp theo).

## Lệnh

- `npm run dev`: chạy dev ở http://localhost:3000
- `npm run build` rồi `npm start`: chạy bản production
- `npm run lint`, `npm run typecheck`
- `npm run check:rules`: 10 lệnh kiểm tra trước commit (hex, class màu Tailwind, lucide-react, dấu gạch ngang dài, `button`/`input`/`select`/`textarea` tự viết ngoài `src/components/ui/` (ngoại lệ ghi `/* shadcn-ok: lý do */`), class giao diện (bo góc, nền, padding, cỡ chữ, độ đậm, bóng) chèn lên component shadcn, đọc cả thẻ JSX nhiều dòng (`scripts/check-shadcn-classes.mjs`), ảnh trên 350 KB, video trên 1 MB, chuyển động viết tay hoặc animate thuộc tính gây layout trong class và trong CSS (ngoại lệ `/* motion-ok: lý do */`))
- `npm run check:content`: kiểm tra nội dung (file ảnh, video có thật, MDX biên dịch được, phụ đề video hợp lệ, alt ảnh và label video không trống, Metrics tối đa 3, VI và EN cùng ảnh, video, bản EN không sót tiếng Việt, link nội bộ trỏ tới trang có thật và không trỏ tới mục Nháp; cảnh báo khi bản VI sửa sau bản EN); CI chạy trước build
- `npm run check:content:test`: tự kiểm tra `check:content` bằng nội dung lỗi mẫu ở `scripts/fixtures/content-bad/` (thêm `-- --update` sau khi đổi luật)
- `npm run check:404`: sau `npm run build`, kiểm tra URL trong sitemap trả 200, slug lạ trả 404, RSS Bài viết VI và EN trả 200 và khớp danh sách bài trong sitemap, route cố định cùng cấp với `[slug]` (tự quét `src/app`) trả 200 (CI chạy sau build)
- `npm run check:layout`: sau `npm run build`, trên mọi trang danh sách và một trang chi tiết mỗi mục (lấy từ sitemap), VI và EN, ở 320 đến 1280px, cùng mọi trang chi tiết còn lại (bài viết, case study, hiệu ứng, khoảnh khắc) ở 320, 375, 1024px, kiểm tra link, nút, ô nhập không chồng, không tràn, không dính sát, trang không cuộn ngang; chữ trong nội dung không bị cắt ngang mà thiếu dấu "…"; thêm lượt có cookie Xem trước (thanh Xem trước, bài nháp), lượt nội dung dài (chữ nội dung nhân đôi, thêm một từ dài, ở 320, 375, 1024px) và bản in CV (A4). Lỗi thì ảnh chụp khoanh đỏ nằm ở `layout-failures/` (CI: mục Artifacts của lần chạy). Gỡ lỗi một trang: `LAYOUT_ONLY=/en/moments npm run check:layout` (cần Playwright; CI cài riêng)
- `npm run check:flows`: sau `npm run build`, chạy luồng tương tác thật ở VI và EN, 375px và 1280px: tìm kiếm ⌘K (tải khi cần, gõ không dấu, gõ nhầm, gõ ngôn ngữ còn lại, "không có kết quả" được đọc, Esc trả focus, Enter mở đúng trang), form Cộng tác (lỗi role alert, focus vào ô lỗi đầu, aria-invalid và mô tả lỗi, gửi xong focus vào lời báo thành công, "Gửi thêm" về ô Tên; server thử không có khoá Resend), xem ảnh Khoảnh khắc (hộp tải khi bấm, ←/→, bộ lọc bằng chuột và phím mũi tên, Esc trả focus về thẻ đang xem, Ctrl+bấm mở tab mới), menu điện thoại (tải khi bấm, focus trong menu, Esc trả focus về nút, bấm link thì đóng), thanh tiến độ đọc case study (0% đầu trang, giữa bài nằm giữa, 100% cuối trang, cuộn cả trang ở 375px và cuộn trong tấm nền ở 1280px), thu gọn thanh bên ở 1280px (nút có aria-expanded, tấm nền rộng ra, tooltip tên mục, tải lại vẫn giữ, Ctrl+B mở lại), giảm chuyển động (mở menu, tìm kiếm, tooltip không còn trượt, phóng to; lượt đối chứng phải thấy chuyển động), khi không giảm chuyển động (đổi bộ lọc, thu gọn thanh bên dọn tên view-transition sau khi xong; hover thẻ nhấc 2px, hiện bóng; giảm chuyển động thì không nhấc), vị trí cuộn khi chuyển trang (từ cuối trang dài bấm sang mục khác thì trang mới ở đầu ngay, không khối nào trượt theo độ cuộn trong View Transition; Back về lại chỗ đang đọc; 375 và 1280px); axe 0 lỗi ở các trạng thái mở (cần Playwright và axe-core, hoặc `AXE_PATH`; CI cài riêng)
- `npm run shots -- /du-an /en/writing/luat-hick`: sau `npm run build`, chụp các trang ở 375 và 1280px, sáng và tối, cả trang, vào `shots/` để Linh duyệt khi không có link preview (cần Playwright)
- `npm run review`: chụp các trang bị ảnh hưởng bởi thay đổi trên nhánh (đoán từ file đã đổi so với `origin/main`: nội dung ra trang chi tiết VI và EN, `src/app` ra đúng route, phần dùng chung ra bộ trang mẫu) ở 375 và 1280px, sáng và tối, vào `shots/review/` để gửi Linh duyệt trong app; tự build trước (bỏ bằng `-- --no-build`), chỉ định trang bằng `npm run review -- /du-an /cv` (cần Playwright)
- `npm run check:lighthouse`: sau `npm run build`, Lighthouse điện thoại cho `/`, `/en`, `/du-an`, `/en/projects/fanplus-live` (đổi bằng `LH_PAGES`): Accessibility, Best Practices, SEO dưới 95 là lỗi; Performance lấy trung vị 3 lần, dưới 95 cảnh báo, dưới 80 lỗi; CI ghi bảng điểm vào trang tóm tắt của lần chạy, và trên `main` nối điểm vào `history.csv` ở nhánh `lighthouse-history` (cần `lighthouse` cài `--no-save` hoặc `LIGHTHOUSE_BIN`; CI cài riêng)
- `npm run images:optimize`: nén ảnh trên 350 KB trong `public/images` sang WebP và sửa đường dẫn trong `content/` (CI tự chạy khi push vào `main`)
- `npm run check:healing-ui`: so số liệu code trong case study Healing UI (số component Stable, số component Figma đã lên kế hoạch sang code, số collection và số biến token) với repo `healing-ui` clone cạnh repo này (đổi bằng `HEALING_UI_DIR`); repo đó công khai từ 16/12/2026; lịch hằng tuần (thứ Hai 14:23 giờ Việt Nam, phiên Claude mới) tự chạy và sửa số khi lệch, chạy tay lại mỗi khi `healing-ui` có component mới lên Stable. Lịch thứ Tư 15:47 kiểm production và Lighthouse (chỉ báo, không sửa)
- `npm run lab:thumb`: chụp lại ảnh thẻ Healing UI ở Lab từ trang chủ healing-ui thật, sửa đường dẫn và số Stable trong alt; chạy khi `check:healing-ui` báo ảnh lỗi thời (lệch từ 10%) (cần Playwright)
- `npm run check:links`: gọi thử mọi link ngoài trong `content/` (nguồn tham khảo, link dự án): 404, 410, sai tên miền hoặc bị chuyển về trang chủ là lỗi; trang chặn máy tự động chỉ được liệt kê để mở tay. Không chạy trên CI (phụ thuộc trang ngoài); lịch thứ Tư chạy và báo
- `npm run check:sample`: liệt kê nội dung còn là mẫu
- `npm run check:launch`: danh sách việc còn lại trước khi bật cho Google index (`ALLOW_INDEX=1`)
- `npm run video:record -- fanplus <prototype.html>` hoặc `-- healing-ui [URL]`: quay lại video case study (cần ffmpeg; xem đầu file `scripts/record-video.mjs`)
- `npm run cv:pdf`: tạo 2 file PDF CV từ `/cv` và `/en/cv` (cần server đang chạy; đổi địa chỉ bằng `BASE_URL`)
