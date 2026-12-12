"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ArrowUpRightIcon } from "@healing-icons/react";
import type { Locale } from "@/lib/routes";
import { editDistance } from "@/lib/suggest";
import type { SearchItem } from "@/app/search-index/[locale]/route";
import type { SearchLabels } from "@/components/shell/SearchCommand";

/** Bỏ dấu tiếng Việt để gõ "khoanh khac" vẫn ra "Khoảnh khắc". */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

/**
 * Điểm khớp một từ gõ vào: 1 nếu có nguyên văn, 0.5 nếu gõ nhầm (từ 4 chữ: lệch 1 chữ; từ 7 chữ: lệch 2), 0 nếu không.
 * Từ gõ nhầm so với từng từ trong tên, so cả phần đầu cùng độ dài để gõ dở vẫn khớp ("heling ic" ra "Healing Icons").
 */
function wordScore(w: string, hay: string, words: string[]) {
  if (hay.includes(w)) return 1;
  if (w.length < 4) return 0;
  const max = w.length >= 7 ? 2 : 1;
  return words.some(
    (x) =>
      editDistance(w, x) <= max ||
      (x.length > w.length && editDistance(w, x.slice(0, w.length)) <= max),
  )
    ? 0.5
    : 0;
}

const cache: Partial<Record<Locale, Promise<SearchItem[]>>> = {};
const load = (locale: Locale) =>
  (cache[locale] ??= fetch(`/search-index/${locale}`).then((r) => r.json()));

/**
 * Hộp tìm kiếm ⌘K (cmdk, khoảng 18 KB nén). Tách khỏi nút để chỉ tải khi người dùng mở lần đầu
 * (hoặc rê chuột, focus vào nút), không tải cùng mọi trang.
 */
export default function SearchDialog({
  locale,
  labels,
  open,
  setOpen,
  returnFocus,
}: {
  locale: Locale;
  labels: SearchLabels;
  open: boolean;
  setOpen: (open: boolean) => void;
  returnFocus: React.RefObject<HTMLButtonElement | null>;
}) {
  const router = useRouter();
  const [items, setItems] = useState<SearchItem[] | null>(null);

  useEffect(() => {
    if (open) load(locale).then(setItems, () => setItems([]));
  }, [open, locale]);

  const groups = items ? [...new Set(items.map((i) => i.group))] : [];
  const go = (i: SearchItem) => {
    setOpen(false);
    if (i.external) window.open(i.href, "_blank", "noopener,noreferrer");
    else router.push(i.href);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={setOpen}
      title={labels.title}
      description={labels.description}
      className="sm:max-w-xl"
      // Đóng hộp thì focus về nút tìm kiếm, kể cả khi mở bằng ⌘K (WCAG 2.4.3).
      onCloseAutoFocus={(e) => {
        e.preventDefault();
        returnFocus.current?.focus();
      }}
    >
      <Command
        // Lọc theo chữ đã bỏ dấu, khớp mọi từ gõ vào (thứ tự tự do), chịu được gõ nhầm vài chữ.
        // Khớp nguyên văn xếp trên khớp gần đúng.
        filter={(_value, search, keywords) => {
          const hay = keywords?.join(" ") ?? "";
          const words = hay.split(/[^\p{L}\p{N}]+/u).filter(Boolean);
          const scores = fold(search)
            .split(/\s+/)
            .filter(Boolean)
            .map((w) => wordScore(w, hay, words));
          if (!scores.length) return 1;
          return scores.every((x) => x > 0) ? Math.min(...scores) : 0;
        }}
      >
        <CommandInput
          placeholder={labels.placeholder}
          aria-label={labels.title}
        />
        {/* Dòng "không có kết quả" nằm ngoài danh sách (listbox chỉ được chứa option, group) và trong vùng
            role="status" để trình đọc màn hình đọc lên khi gõ không ra gì. */}
        <div role="status" aria-live="polite">
          <CommandEmpty>{items ? labels.empty : labels.loading}</CommandEmpty>
        </div>
        <CommandList
          label={labels.results}
          className="max-h-[min(60dvh,26rem)]"
        >
          {groups.map((g) => (
            <CommandGroup key={g} heading={g}>
              {items!
                .filter((i) => i.group === g)
                .map((i) => (
                  <CommandItem
                    key={i.href}
                    value={i.href}
                    keywords={[fold(`${i.title} ${i.group} ${i.hint ?? ""} ${i.alt ?? ""}`)]}
                    onSelect={() => go(i)}
                  >
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate">{i.title}</span>
                      {i.hint && (
                        <span className="truncate text-xs text-muted-foreground">
                          {i.hint}
                        </span>
                      )}
                    </div>
                    {i.external && (
                      <ArrowUpRightIcon
                        size={14}
                        className="ml-auto text-muted-foreground"
                      />
                    )}
                  </CommandItem>
                ))}
            </CommandGroup>
          ))}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
