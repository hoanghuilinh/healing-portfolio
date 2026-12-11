#!/usr/bin/env bash
# Tạo src/assets/fonts/inter-latin-vi.woff2 từ Inter 4.1 (https://github.com/rsms/inter, giấy phép OFL).
# Cần Python có fonttools và brotli: pip install fonttools brotli
# Thêm ký tự (ví dụ ký hiệu mới trong nội dung) thì sửa RANGES rồi chạy lại.
set -euo pipefail
RANGES="U+0020-007E,U+00A0-00FF,U+0102-0103,U+0110-0111,U+0128-0129,U+0131,U+0152-0153,U+0168-0169,U+01A0-01A1,U+01AF-01B0,U+02BB-02BC,U+02C6,U+02DA,U+02DC,U+0300-0301,U+0303-0304,U+0308-0309,U+0323,U+0329,U+1EA0-1EF9,U+2000-206F,U+20AB-20AC,U+2122,U+2190-2193,U+2212,U+2215,U+2318,U+FEFF,U+FFFD"
OUT="$(cd "$(dirname "$0")/.." && pwd)/src/assets/fonts/inter-latin-vi.woff2"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT
curl -sL -o "$TMP/inter.zip" https://github.com/rsms/inter/releases/download/v4.1/Inter-4.1.zip
unzip -q -o "$TMP/inter.zip" InterVariable.ttf -d "$TMP"
# Bỏ trục opsz (giữ cỡ 14 như bản Google mặc định), giữ đậm nhạt 400 đến 700 (site dùng normal, medium, semibold, bold).
python3 -m fontTools.varLib.instancer "$TMP/InterVariable.ttf" opsz=14 wght=400:700 -o "$TMP/inst.ttf" -q
python3 -m fontTools.subset "$TMP/inst.ttf" --unicodes="$RANGES" \
  --layout-features='kern,liga,calt,ccmp,locl,mark,mkmk,tnum,case' \
  --flavor=woff2 --no-hinting --desubroutinize --output-file="$OUT"
ls -la "$OUT"
