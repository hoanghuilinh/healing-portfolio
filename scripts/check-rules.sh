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
# Component shadcn giữ style gốc (docs/ui-rules.md): ngoài src/components/ui không chèn bo góc, nền, padding, cỡ chữ, độ đậm, bóng lên thẻ shadcn
# (chỉ class bố cục, sr-only, xuống dòng). Muốn đổi giao diện thì sửa token, variant trong src/components/ui. Ngoại lệ: /* shadcn-ok: lý do */ trên cùng dòng.
check "class giao diện tự chèn lên component shadcn (sửa variant trong src/components/ui)" bash -c 'grep -rnE "<(Button|Badge|Card[A-Za-z]*|Item[A-Za-z]*|Alert[A-Za-z]*|Input|Textarea|Toggle|ToggleGroup|ToggleGroupItem|Separator|Slider|Progress|TooltipContent|DialogContent|SheetContent|Kbd|Checkbox|Label|Field[A-Za-z]*)\b[^>]*className=\"[^\"]*(\brounded|\bbg-|\bp[xytblr]?-[0-9]|\btext-(xs|sm|base|lg|[0-9]?xl)\b|\bshadow|\bfont-(normal|medium|semibold|bold))" src --include=*.tsx | grep -v "^src/components/ui/" | grep -v shadcn-ok'
# Ảnh lớn làm repo phình và web chậm (ảnh Keystatic tải lên không qua nén): nén lại hoặc giảm kích thước.
check "ảnh trên 350 KB trong public/images" find public/images -type f -size +350k
# Video tự phát trên trang: giữ ngắn và nhẹ (quay lại bằng npm run video:record, hoặc giảm độ dài, cỡ khung).
check "video trên 1 MB trong public/videos" find public/videos -type f -size +1024k
# Chuyển động (reviews/animation_v01.html, A3): chỉ animate transform và opacity (đổi màu được phép), thời lượng và easing lấy từ token
# (duration-fast|base|slow, ease-standard|emphasized|exit). Ngoại lệ có lý do: ghi /* motion-ok: lý do */ trên cùng dòng.
check "chuyển động viết tay hoặc animate thuộc tính gây layout, paint (dùng token, xem docs/ui-rules.md)" bash -c 'grep -rnE "transition-all|transition-shadow|[\"'"'"' ]transition[\"'"'"' ]|transition-\[[^]]*(width|height|left|right|top|bottom|inset|margin|padding|shadow|all)|duration-([0-9]|\[)|\bease-(linear|in|out|in-out)\b|\bease-\[" src --include=*.tsx --include=*.ts | grep -v motion-ok'
check "transition, animation trong CSS viết số tay hoặc animate thuộc tính gây layout, paint" bash -c 'grep -rnE "(transition|animation)(-duration|-property)?:[^;]*([0-9.]+m?s\b|\ball\b|width|height|\btop\b|\bleft\b|margin|box-shadow)" src --include=*.css | grep -v motion-ok'
[ $fail -eq 0 ] && echo "OK: không vi phạm quy tắc."
exit $fail
