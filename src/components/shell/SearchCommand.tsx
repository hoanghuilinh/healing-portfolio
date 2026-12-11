"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import {
  Command,
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { ArrowUpRightIcon, MagnifierIcon } from "@healing-icons/react";
import type { Locale } from "@/lib/routes";
import type { SearchItem } from "@/app/search-index/[locale]/route";

type Labels = {
  open: string;
  title: string;
  description: string;
  placeholder: string;
  empty: string;
  loading: string;
};

/** Bỏ dấu tiếng Việt để gõ "khoanh khac" vẫn ra "Khoảnh khắc". */
const fold = (s: string) =>
  s
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase();

const cache: Partial<Record<Locale, Promise<SearchItem[]>>> = {};
const load = (locale: Locale) =>
  (cache[locale] ??= fetch(`/search-index/${locale}`).then((r) => r.json()));

export function SearchCommand({
  locale,
  labels,
}: {
  locale: Locale;
  labels: Labels;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<SearchItem[] | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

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
    <>
      <Button
        variant="ghost"
        className="gap-2 rounded-full px-2.5 text-muted-foreground hover:text-foreground"
        onClick={() => setOpen(true)}
        aria-label={labels.open}
        aria-keyshortcuts="Meta+K Control+K"
      >
        <MagnifierIcon size={18} />
        <span className="hidden xl:inline">{labels.open}</span>
        <Kbd className="hidden xl:inline-flex">⌘K</Kbd>
      </Button>
      <CommandDialog
        open={open}
        onOpenChange={setOpen}
        title={labels.title}
        description={labels.description}
        className="sm:max-w-xl"
      >
        <Command
          // Lọc theo chữ đã bỏ dấu, khớp mọi từ gõ vào (thứ tự tự do).
          filter={(_value, search, keywords) => {
            const hay = keywords?.join(" ") ?? "";
            return fold(search)
              .split(/\s+/)
              .filter(Boolean)
              .every((w) => hay.includes(w))
              ? 1
              : 0;
          }}
        >
          <CommandInput
            placeholder={labels.placeholder}
            aria-label={labels.title}
          />
          <CommandList className="max-h-[min(60dvh,26rem)]">
            <CommandEmpty>{items ? labels.empty : labels.loading}</CommandEmpty>
            {groups.map((g) => (
              <CommandGroup key={g} heading={g}>
                {items!
                  .filter((i) => i.group === g)
                  .map((i) => (
                    <CommandItem
                      key={i.href}
                      value={i.href}
                      keywords={[fold(`${i.title} ${i.group} ${i.hint ?? ""}`)]}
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
    </>
  );
}
