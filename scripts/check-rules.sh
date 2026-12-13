#!/usr/bin/env bash
# Kiểm tra quy tắc trước commit (CLAUDE.md). Có kết quả nào là lỗi.
set -u
fail=0
check() {
  local name="$1"; shift
  local out
  out=$("$@" 2>/dev/null)
  if [ -n "$out" ]; then echo "LỖI: $name"; echo "$out"; fail=1; fi
}
check "mã màu hex trong component" grep -rnE "#[0-9a-fA-F]{3,8}\b" src/components src/app --include=*.tsx
check "class màu Tailwind có sẵn" grep -rnE "(text|bg|border)-(red|green|blue|emerald|slate|gray|zinc|amber|orange|pink|violet)-[0-9]" src/components src/app
check "lucide-react" grep -rn "lucide-react" src
check "dấu gạch ngang dài" grep -rn $'\xe2\x80\x94' src docs content README.md CLAUDE.md
# Dùng component shadcn (src/components/ui), không tự viết nút, ô nhập. Ngoại lệ có lý do: ghi /* shadcn-ok: lý do */ trên cùng dòng hoặc dòng ngay sau thẻ mở.
check "button, input, select, textarea tự viết (dùng component shadcn)" bash -c 'grep -rnE -A1 "<(button|input|select|textarea)\b" src --include=*.tsx | grep -v "^src/components/ui/" | awk "/<(button|input|select|textarea)([^a-zA-Z]|\$)/ { if (pending) print pending; pending = \$0; if (\$0 ~ /shadcn-ok|type=\"hidden\"/) pending = \"\"; next } /shadcn-ok/ { pending = \"\" } END { if (pending) print pending }"'
# Ảnh lớn làm repo phình và web chậm (ảnh Keystatic tải lên không qua nén): nén lại hoặc giảm kích thước.
check "ảnh trên 350 KB trong public/images" find public/images -type f -size +350k
# Video tự phát trên trang: giữ ngắn và nhẹ (quay lại bằng npm run video:record, hoặc giảm độ dài, cỡ khung).
check "video trên 1 MB trong public/videos" find public/videos -type f -size +1024k
[ $fail -eq 0 ] && echo "OK: không vi phạm quy tắc."
exit $fail
