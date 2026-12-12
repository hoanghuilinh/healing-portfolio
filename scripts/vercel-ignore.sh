#!/usr/bin/env bash
# Vercel "Ignored Build Step" (vercel.json: ignoreCommand). Mã thoát ngược quy ước:
# 0 = bỏ qua build, 1 = build.
# Bỏ qua khi từ lần deploy thành công trước của nhánh tới nay chỉ đổi scripts/, docs/,
# .github/, reviews/ hoặc file .md ở gốc repo (không file nào vào bản build).
# Không chắc thì build: thiếu bản so sánh, hoặc commit đó không có trong bản clone nông.
base="${VERCEL_GIT_PREVIOUS_SHA:-}"
if [ -z "$base" ] || ! git cat-file -e "${base}^{commit}" 2>/dev/null; then
  echo "Không có bản deploy trước để so: build."
  exit 1
fi
if git diff --quiet "$base" HEAD -- . ':(exclude)scripts' ':(exclude)docs' ':(exclude).github' ':(exclude)reviews' ':(exclude,glob)*.md'; then
  echo "Chỉ đổi script, tài liệu hoặc CI kể từ ${base:0:7}: bỏ qua build."
  exit 0
fi
echo "Có thay đổi vào bản build kể từ ${base:0:7}: build."
exit 1
