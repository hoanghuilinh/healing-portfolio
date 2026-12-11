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
[ $fail -eq 0 ] && echo "OK: không vi phạm quy tắc."
exit $fail
