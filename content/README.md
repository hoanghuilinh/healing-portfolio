# Nội dung

Mỗi collection là một thư mục `content/<collection>/<slug>/` gồm `index.yaml` (field ngắn, đúng schema trong `src/lib/schema.ts`) và `body-vi.mdx`, `body-en.mdx` nếu có thân bài. Singleton nằm trong `content/singletons/`.

**Nội dung mẫu:** mọi file có `sample: true` là nội dung mẫu (khách hàng hư cấu, số liệu minh hoạ) để dựng giao diện. Thay bằng nội dung thật trước khi công khai web; `npm run check:sample` liệt kê những mục còn là mẫu.
