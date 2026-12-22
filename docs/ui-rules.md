# Quy tắc giao diện

Phiên bản: v01 (11/12/2026). Nguồn gốc: bản Framer dang dở của Linh (https://healingportfolio.framer.website/), nâng cấp trong app Next.js.

## Khung trang

- Desktop (từ 1024px): sidebar đen bên trái ở cả hai chế độ dựng bằng `Sidebar` shadcn (`variant="inset"`, `collapsible="icon"`), rộng 256px, thu gọn còn 64px; nền là lớp `.shell-glow` (ánh `--sidebar-primary`, `--chart-2`, `--primary` ở đáy). Nội dung trong tấm nền `bg-background` cố định, cách mép trên, phải, dưới 8px, bo `rounded-panel` (12px như Framer). Khối lớn và thẻ trong trang dùng `rounded-block` (12px, không tròn hơn tấm nền); chi tiết nhỏ (logo, ô chọn) `rounded-lg`. Hai token ở `@theme` trong `globals.css`; không viết tay `rounded-[...]`. Header đứng yên ở đầu tấm nền; chỉ phần nội dung bên trong cuộn (`PanelScroll`, tự nhớ vị trí khi Back / Forward). Trang không cuộn.
- Mobile và tablet: không có sidebar, không có khung; cả trang cuộn như thường, header dính trên cùng (cuộn trong khung trên điện thoại làm hỏng thanh địa chỉ thu gọn và kéo để tải lại). Nút menu mở Sheet bên trái (`MobileMenu`, tải khi bấm) chứa đúng nội dung sidebar (`SidebarNav` dùng chung, không tooltip vì tooltip mở theo focus nuốt phím Esc). Nhánh điện thoại của `Sidebar` shadcn không dùng (trả `null`), để trang không tải sẵn Radix Dialog.
- Thanh trên (sticky, mờ nền), phân cấp lại 13/12/2026 (`reviews/shell_v01.html`, Linh duyệt): desktop gồm nút thu gọn thanh bên (`SidebarTrigger`, Ctrl+B / ⌘B), vạch ngăn, breadcrumb, bên phải chỉ nút "Cộng tác"; điện thoại gồm nút menu, logo, icon tìm kiếm, "Cộng tác". Đổi VI/EN, sáng tối xuống đáy thanh bên; bỏ nút CV (thanh bên đã có).
- Sidebar, ba tầng: trên là logo + "Healing" và ô "Tìm kiếm ⌘K" (một hộp tìm kiếm cho cả trang, `SearchProvider`); giữa là nhóm menu có nhãn nhỏ: Trang chủ; Tác phẩm (Dự án thực tế, Khoảnh khắc thiết kế, Hiệu ứng tương tác); Chia sẻ (Bài viết, Lab); Giới thiệu, CV. Mục Lab trong code (`key: "lab"`) hiển thị là "Lab" ở cả VI và EN (đổi 13/12/2026 để khỏi trùng nhãn "Dự án cá nhân" trên thẻ dự án) (`/lab`, `/en/lab` từ 13/12/2026; `/du-an-ca-nhan`, `/en/side-projects` chuyển hướng 301). mục đang mở có nền `bg-sidebar-accent` và icon fill màu `text-sidebar-primary`, mục thường icon outline. Đáy: thẻ hồ sơ (ảnh, tên, "Nhận dự án từ 01/2027" khi `availability` khác `busy`, bấm sang Giới thiệu) và hàng cài đặt (`ToggleGroup` VI/EN, Sáng/Tối). Thu gọn: chỉ icon, tooltip tên mục, cài đặt còn hai nút icon (`LanguageSwitch`, `ThemeToggle`). Trạng thái lưu cookie `sidebar_state`; script nhỏ trong `Sidebar` đặt trạng thái trước khi vẽ nên không nháy, không xê dịch; thu gọn không có hiệu ứng bề rộng (đổi layout), chờ hệ thống animation. Nội dung thanh bên bọc lớp `dark` để token bên trong luôn là bản nền tối.
- Có link "Bỏ qua, tới nội dung" ở đầu trang.

## Khổ nội dung

- `CONTAINER` (max 768px): trang chủ, bài viết, case study phần chữ, Giới thiệu, Cộng tác. Giữ tinh thần cột hẹp của Framer.
- Trang chủ 6 khối: giới thiệu + hàng logo "Đã làm việc tại", Dự án tiêu biểu (3), Dự án cá nhân (2), Khoảnh khắc (6), Bài viết (3), CTA Cộng tác. Số liệu, Cách mình làm việc, chi tiết công ty, học vấn ở trang Giới thiệu.
- `CONTAINER_WIDE` (max 1152px): lưới (Dự án, Khoảnh khắc, Hiệu ứng, Dự án cá nhân), ảnh bìa, khung demo.
- Ảnh trong MDX `size="wide"` tràn ra 64px mỗi bên từ 1024px.

## Màu

- Chỉ dùng token. Nút chính: `bg-primary` (xanh đậm, chữ trắng đạt 4.5:1). Chữ nhấn màu xanh: `text-primary`. Nền nhấn nhẹ: `bg-primary/10`. Chấm trạng thái, viền nhấn: `bg-primary`, `border-primary`. Chữ phụ trong sidebar: `text-sidebar-foreground/70`. Màu trang trí (ánh sáng, chữ chuyển màu, spotlight): `--chart-1..3`. Không thêm token màu riêng (bỏ `--brand*` ngày 13/12/2026).
- Chế độ tối: theo preset `b27I2r68`. Sidebar luôn đen (Linh chốt lại 17/12/2026): `--sidebar` 0.145 ở chế độ sáng, 0.12 ở chế độ tối (tối hơn nền nội dung một bậc); `SidebarNav` và `SheetContent` của menu điện thoại bọc lớp `dark` để chữ, nút, nút đóng dùng token tối.
- Chữ nhấn, link: `text-sidebar-primary` (cả biến thể `link` của `ui/button.tsx`), không `text-primary`; `--primary` chỉ làm nền.

## Chữ

- Inter (latin + vietnamese), Geist Mono cho số thứ tự, nhãn kỹ thuật.
- H1 trang: `text-3xl sm:text-4xl` (trang chủ, case study, bài viết: `sm:text-[2.5rem]`), `font-semibold tracking-tight text-balance`.
- Tiêu đề khối trên trang chủ: nhỏ, `text-sm text-muted-foreground`, link "Xem tất cả" bên phải, giống Framer.
- Tên ở lời chào dùng `.text-shimmer` (quét một lần khi tải, đứng yên khi giảm chuyển động). Chỉ dùng một chỗ trên trang.

## Thành phần

- Thẻ: `Card` gốc bọc `.card-lift` (hiệu ứng ở mục Chuyển động). Chữ phụ trong thẻ cần cỡ khác thì dùng thẻ HTML thường (`<p className="text-xs text-muted-foreground">`), không chèn cỡ chữ lên `CardDescription`; `check:rules` chặn class giao diện chèn lên component shadcn.
- Bộ lọc: `FilterGrid`, nút tròn, mục chọn nền `bg-primary`. Thẻ dựng ở server, client chỉ ẩn hiện.
- Chip: `rounded-full border text-xs`.
- Nội dung mẫu: nhãn `SampleBadge` ("Mẫu" / "Sample") ở trang chi tiết.
- Icon: import thẳng `@healing-icons/react` (từ 1.0.4 có sẵn `"use client"`); cỡ 16 trong nút, 18 ở menu, 20 đến 24 cho icon trang trí.

## Truy cập

- axe 0 lỗi ở 375 và 1280, sáng và tối.
- Mọi điều khiển dùng được bằng bàn phím, có vòng focus `ring-ring`.
- Demo hiệu ứng tôn trọng `prefers-reduced-motion`.

## Chuyển động

Bảng đề xuất đã duyệt: `reviews/animation_v01.html`.

- Token (trong `globals.css`): `duration-fast` 150ms (hover, tooltip, đóng), `duration-base` 250ms (mở hộp thoại, đổi trang), `duration-slow` 400ms (hiện khi cuộn); `ease-standard` (đổi trạng thái), `ease-emphasized` (vào, mở), `ease-exit` (ra, đóng). CSS dùng `var(--duration-*)`, `var(--ease-*)`.
- Chỉ animate `transform`, `translate`, `scale`, `opacity`; đổi màu (`transition-colors`) được phép. Không `transition-all`, không animate width, height, top, left, margin, padding, box-shadow. Vòng focus hiện tức thì, không chuyển động.
- `check:rules` chặn `transition-all`, `transition-shadow`, `transition` trơn, `transition-[...]` có thuộc tính gây layout, `duration-200`, `duration-[...]`, `ease-in`, `ease-out`, `ease-linear`, `ease-[...]`, và CSS `transition`, `animation` viết số tay. Ngoại lệ có lý do: `/* motion-ok: lý do */` trên cùng dòng.
- Đang có (dòng Bắt buộc): đổi trang (B1) trang cũ mờ đi `fast`/`exit`, trang mới mờ vào và nhích lên 8px `base`/`emphasized` qua `ViewTransition` bọc vùng cuộn `PanelScroll` (từ lg vùng này bằng khung nhìn; dưới lg bỏ tên, chỉ mờ chéo toàn màn hình). Không gắn `ViewTransition` lên phần tử cao cả trang như `main`: trình duyệt cho nó trượt từ vị trí đã cuộn về đầu, trông như trang tự cuộn. Chuyển trang thì `PanelScroll` đưa về đầu trong layout effect (trước khi vẽ), Back thì trả về chỗ cũ theo từng mục lịch sử; khối `reveal` hiện khi cuộn tới (C1) bằng IntersectionObserver, trượt 12px `slow`, khối trong màn đầu không bao giờ bị ẩn (C3), nhảy cuộn thì khối phía trên cũng hiện; lưới có lớp `stagger` (C2) hiện từng thẻ cách 40ms, tối đa 6; Dialog, Sheet (gồm tìm kiếm, xem ảnh, menu) mở `base`/`emphasized` từ 96%, đóng `fast`/`exit` (E1); Tooltip mờ và phóng từ 96%, `fast` (E2); `Button` nhấn thu 97% (F1, chỉ khi không giảm chuyển động); `Progress` chỉ chuyển transform (H1). `ToggleGroup` không thu khi nhấn vì các nút dính liền, thu lại sẽ hở viền.
- Đang có (dòng Nên có): ảnh bìa nối từ thẻ dự án sang trang chi tiết (B2, G4: `<ViewTransition name="cover-<slug>" share="cover-morph">` ở cả hai nơi, tên phải duy nhất trong trang); dòng giới thiệu hero và đoạn dẫn `PageHeader` hiện lần lượt bằng lớp `rise-in` + `[--i:n]`, 60ms mỗi bước (D2, h1 không bị ẩn); đổi bộ lọc `FilterGrid` và thu gọn thanh bên dùng `scopedViewTransition` (`src/lib/view-transition.ts`): tên view-transition chỉ đặt trong lúc đổi rồi dọn (E3, E4); icon nút Copy đổi bằng mờ và phóng từ 80% (E5); gạch chân `Button variant="link"` hiện bằng đổi màu `text-decoration-color` (F2, thay `::after` scaleX vì padding của Button làm gạch lệch chữ và gạch chân nhiều dòng sẽ gãy); mũi tên nhích 2px khi rê (F3); thẻ bọc trong `.card-lift` kiểu v01 (Linh chọn 13/12 sau khi so demo v01 và v02 trong `reviews/animation_v02_card-hover.html`): nhấc 2px, bóng vẽ sẵn chỉ đổi opacity, ảnh phóng 103%, focus bằng bàn phím cũng vậy, chỉ với chuột, không nhấc khi giảm chuyển động; chấm "Nhận dự án" nháy 3 lần rồi dừng (H3). Chốt không làm: B3 (Khoảnh khắc mở hộp xem ảnh tại chỗ), G3 nghiêng thẻ (kiểu trình diễn, lấn nội dung), H2 parallax (phải đọc vị trí cuộn liên tục), E6 (không có accordion, tab, dropdown).
- Giảm chuyển động: `globals.css` đưa biến trượt, phóng to, xoay, nhoè của tw-animate-css về 0 và thời lượng về `fast`, nên Dialog, Sheet, Tooltip chỉ còn mờ dần. Hiệu ứng tự viết đặt trong `motion-safe:` hoặc `@media (prefers-reduced-motion: no-preference)`. `check:flows` kiểm: mở menu, tìm kiếm, tooltip khi giảm chuyển động thì không phần tử nào còn đổi transform.

## Component shadcn đang dùng (11/12/2026)

- Thẻ (dự án, khoảnh khắc, hiệu ứng, dự án cá nhân): `Card`, cả thẻ bấm được nhờ link phủ đặt trên tiêu đề (tên link là tiêu đề, không đọc cả thẻ).
- Header: `Breadcrumb` "Mục › Tên trang"; tên trang lấy từ `h1`, chỉ hiện dần (200ms) khi `h1` đã cuộn khỏi khung, trước đó chỉ ghi mục. Đường kẻ `border-border` dưới header khi nội dung đã cuộn (`data-scrolled`).
- Thẻ: `Card` gốc của shadcn, không hiệu ứng hover riêng (bỏ 13/12/2026 theo Linh); cả thẻ bấm được nhờ link phủ, focus bàn phím có vòng `ring`.
- Khoảnh khắc: bấm thẻ mở `Dialog` xem ảnh lớn tại chỗ (`ShotGallery` + `ShotLightbox`), ←/→ chuyển trong các thẻ đang hiện, Esc đóng, focus về thẻ đang xem; Ctrl/Cmd + bấm và nút "Mở trang riêng" vẫn mở trang riêng. `DialogContent` nhận `closeLabel` để nút đóng có tên theo ngôn ngữ.
- Header điện thoại: cuộn qua tiêu đề lớn thì tên trang (tối đa 2 dòng) thay chỗ logo. Dưới 400px chỉ còn logo (chữ "Healing" `sr-only`, vẫn là tên link) và nút liên hệ dùng `nav.contactShort` (EN "Hire me"). Thêm nút, bộ lọc hay đổi chữ trên nút thì chạy `npm run check:layout` (mọi trang, 320 đến 1280px, VI và EN, có lượt nội dung dài).
- Cột chữ trong hàng flex cạnh ảnh hay icon cần `min-w-0` (và `wrap-break-word` nếu có email, địa chỉ web): thiếu thì chữ dài đẩy tràn trang. Lượt nội dung dài của `check:layout` bắt lỗi này (đã gặp ở phần đầu CV).
- Thẻ Khoảnh khắc (lưới 2 cột cả trên điện thoại): dưới 640px tên tối đa 2 dòng và loại xuống dòng dưới; từ 640px một hàng, tên cắt 1 dòng.
- Ảnh ưu tiên tải (`priority`, `fetchPriority="high"`) chỉ cho ảnh nằm trong màn hình đầu. Trang chủ không có: khối Dự án tiêu biểu nằm dưới phần giới thiệu.
- Tìm kiếm ⌘K / Ctrl+K: `CommandDialog` (`SearchCommand`), chỉ mục JSON tạo lúc build ở `/search-index/{vi,en}`, tải khi mở lần đầu; lọc theo chữ đã bỏ dấu.
- Ảnh OG: vẽ lúc build ở `/og/{locale}/{section}/{slug|index}` (`next/og`, font Inter trong `src/assets/fonts`), màu ở `src/lib/og-theme.ts` (bản rgb của token, Satori không đọc biến CSS; đổi token thì đổi luôn ở đây).
- Chuyển động: đổi trang mờ dần (`fast` ra, `base` vào) qua `ViewTransition` bọc `main` (sidebar, header đứng yên); khối có lớp `reveal` hiện dần một lần khi cuộn tới (`RevealOnScroll`, `slow`, trượt 8px). Cả hai tắt khi giảm chuyển động; không có JS thì nội dung hiện sẵn.
- Nút chính (`Button` default) khi rê chuột: đậm lên 14% ở nền sáng, sáng lên 14% ở nền tối (`color-mix` với token). Không dùng `bg-primary/80`: nhạt đi chỉ đạt tương phản 3.56:1.
- Form Cộng tác: nút "Copy email" (`CopyButton`, báo qua `aria-live`), dòng thời gian phản hồi ngay trên nút gửi; sau lần gửi lỗi, ô nào sửa đúng thì lỗi tự mất; lỗi máy chủ kèm email để gửi tay.
- RSS Bài viết: `/bai-viet/rss.xml`, `/en/writing/rss.xml` (tạo lúc build, `src/lib/rss.ts`), có thẻ `link rel="alternate"` trên mọi trang và link ở chân trang.
- Callout trong MDX: `Alert` (`role="note"`). 404: `Empty`.
- Hình minh hoạ trong bài viết: `src/components/mdx/diagrams.tsx` (`PricingAnchor`, `HickCurve`, `PercentBars` cho số liệu thật có nguồn), SVG vẽ bằng token (`fill-primary`, `stroke-border`...) nên tự đổi theo sáng tối; chữ trong hình truyền từ MDX theo từng ngôn ngữ; khối ngoài `role="img"` với `aria-label` là mô tả đầy đủ, SVG `aria-hidden`. Sơ đồ theo công thức phải ghi "Hình minh hoạ theo công thức, không phải số đo" trong chú thích.
- Cuối bài viết: khối Đọc tiếp (tối đa 2 bài chung nhiều tag nhất, dùng `PostRow`) và Dự án liên quan (`ProjectCard` của các dự án trong trường `projects`), đặt trước khối Cộng tác.
- Form Cộng tác: `Field`, `FieldLabel`, `FieldError`, `FieldSet`; Dịch vụ `Checkbox`, Ngân sách `RadioGroup` dạng ô chọn.
- Không dùng `Avatar` vì cần `next/image` để tối ưu ảnh chân dung (LCP).
- **Dùng component shadcn với style gốc** (Linh chốt 13/12/2026): không chèn class màu, bo góc, cỡ chữ, padding lên component (`rounded-full`, `px-*`, `bg-*`...). Chỉ được thêm class bố cục (vị trí, `ml-auto`, `hidden sm:inline-flex`), `sr-only`, hoặc class cho chữ dài xuống dòng. Muốn đổi giao diện thì đổi token hoặc variant của chính component trong `src/components/ui/`, để mọi chỗ đổi theo. Thẻ dùng đủ bộ `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`, `CardAction`, style gốc, không hiệu ứng hover (13/12/2026). Bo góc dùng thang `rounded-*` theo `--radius` của shadcn; token riêng `--radius-block`, `--radius-panel` đã bỏ (khung, ảnh dùng `rounded-lg` = 12px như cũ).
- Ngoại lệ có chủ đích trong `src/components/ui/`: hover của `Button`, `Badge` dùng `color-mix` (đậm 14% nền sáng, sáng 14% nền tối) thay `bg-primary/80` của registry, vì `/80` chỉ đạt 3.56:1. Thanh tiến độ đọc là `Progress` với biến thể `size="thin"` (cao 2px, thêm trong `progress.tsx`), dòng bài viết là `Item`, link "Xem tất cả" là `Button variant="link"`. Không dùng giá trị tuỳ ý khi thang Tailwind có sẵn (tiêu đề `sm:text-4xl`, ảnh chân dung `sm:size-18`, logo `size-7.5`).
- Rà soát 13/12/2026, phần nào khớp component shadcn thì dùng component đó:
  - Bộ lọc (Dự án, Khoảnh khắc, Lab): `ToggleGroup` chọn một, style gốc `variant="outline"` `spacing={0}` (các mục dính liền, mục đang chọn nền `muted`; `check:layout` cho phép các mục trong nhóm này sát nhau); focus vào mục nào thì chọn mục đó (phím mũi tên chọn luôn như nhóm radio). Radix chuyển focus sau `setTimeout`: bài kiểm tra phải chờ trạng thái đổi, không đọc ngay.
  - Nhãn nhỏ: `Badge` gốc (`Chip` và "Đang nhận dự án" dùng `outline`, "Mẫu" và nhãn Trước/Sau dùng `secondary`). Nhãn có thể dài thì thêm `h-auto whitespace-normal wrap-anywhere`, nằm trong hàng flex thì thêm `min-w-0 shrink` (Badge mặc định không xuống dòng, không co).
  - Nút trên video: `Button` `secondary` `size="icon-lg"` (nền đặc, thấy rõ trên mọi khung hình). Nút đổi sáng tối, nút VI/EN: `Tooltip` (tên nút vẫn ở `aria-label`, Tooltip chỉ để người dùng chuột thấy).
  - Đường phân cách đứng riêng (chân trang, điều hướng ảnh trước/sau): `Separator`. Viền của khung (header dính, mục lục, khối số liệu, đầu CV) vẫn là `border`.
  - So sánh trước/sau: `Slider` gốc đặt dưới ảnh. Callout trong bài: `Alert` gốc, hai loại chỉ khác icon.
  - Ngoại lệ có ghi lý do `/* shadcn-ok: ... */`: ảnh bấm để phóng to (cả ảnh là nút), ô bẫy spam của form. `npm run check:rules` báo lỗi khi có `button`, `input`, `select`, `textarea` tự viết ngoài `src/components/ui/` mà không có ghi chú này.
  - Thanh bên trái dùng `Sidebar` shadcn từ 13/12/2026 (chỉnh trong `ui/sidebar.tsx`: mốc `lg` thay `md`, bỏ nhánh điện thoại, nền trong suốt ở `inset` để thấy ánh ở đáy, bỏ transition bề rộng, script giữ trạng thái).
- Case study từ 1280px: mục lục dính cột phải (`TocNav`, sáng mục đang đọc), thanh tiến độ đọc dưới header (`ReadingProgress`); ảnh khổ rộng không tràn sang cột mục lục.
- Phần tử đang giữ focus biến mất (gửi form xong, đóng hộp thoại không có `DialogTrigger`) thì chuyển focus có chủ đích: tới lời báo kết quả (`tabIndex={-1}`) hoặc về nút đã mở. Thêm luồng mới thì thêm vào `npm run check:flows`.
- Hộp thoại, menu trượt chỉ dùng khi người dùng bấm: tải khi cần (`next/dynamic`, gắn sau lần bấm đầu, tải trước khi rê chuột hoặc focus) và tự trả focus về nút mở khi đóng. Trang danh sách để riêng file với trang chi tiết.
