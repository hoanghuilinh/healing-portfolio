#!/usr/bin/env bash
# Nối điểm Lighthouse của lần CI trên main vào history.csv ở nhánh lighthouse-history (nhánh mồ côi, chỉ chứa dữ liệu).
# CI gọi sau check:lighthouse (LH_ROWS=lighthouse-rows.csv). Lần đầu tự tạo nhánh, kèm vercel.json tắt deploy.
set -e
W="$RUNNER_TEMP/lh-history"
if git fetch -q origin lighthouse-history 2>/dev/null; then
  git worktree add -q "$W" FETCH_HEAD
  cd "$W"
  git checkout -q -B lighthouse-history
else
  git worktree add -q --orphan -b lighthouse-history "$W"
  cd "$W"
  echo '{ "git": { "deploymentEnabled": false } }' > vercel.json
  printf '# Lịch sử Lighthouse\n\nMỗi lần CI chạy trên main ghi một dòng mỗi trang vào history.csv: Lighthouse điện thoại, trung vị 3 lần, LCP và TBT tính bằng ms. Nhánh chỉ chứa dữ liệu; vercel.json tắt deploy.\n' > README.md
  echo "ngay,commit,trang,performance,accessibility,best_practices,seo,lcp_ms,tbt_ms" > history.csv
fi
cat "$GITHUB_WORKSPACE/lighthouse-rows.csv" >> history.csv
git add -A
git commit -q -m "Lighthouse ${GITHUB_SHA::7}"
for i in 1 2 3; do
  git push -q origin lighthouse-history && exit 0
  sleep 5
  git pull -q --rebase origin lighthouse-history
done
exit 1
