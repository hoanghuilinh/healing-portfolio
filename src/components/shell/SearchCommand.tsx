"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { MagnifierIcon } from "@healing-icons/react";
import type { Locale } from "@/lib/routes";

export type SearchLabels = {
  open: string;
  title: string;
  description: string;
  placeholder: string;
  empty: string;
  loading: string;
  results: string;
};

const loadDialog = () => import("@/components/shell/SearchDialog");
const SearchDialog = dynamic(loadDialog, { ssr: false });

/** Nút tìm kiếm và phím ⌘K / Ctrl+K. Hộp tìm kiếm chỉ tải khi cần (xem SearchDialog). */
export function SearchCommand({
  locale,
  labels,
}: {
  locale: Locale;
  labels: SearchLabels;
}) {
  const button = useRef<HTMLButtonElement>(null);
  const [open, setOpen] = useState(false);
  // Đã mở lần nào chưa: chưa thì không gắn SearchDialog, nên trang không tải cmdk.
  const [used, setUsed] = useState(false);
  const show = (next: boolean) => {
    if (next) setUsed(true);
    setOpen(next);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        setUsed(true);
        setOpen((o) => !o);
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Button
        ref={button}
        variant="ghost"
        className="gap-2 rounded-full px-2.5 text-muted-foreground hover:text-foreground"
        onClick={() => show(true)}
        // Tải trước khi người dùng sắp bấm, để hộp mở không trễ.
        onPointerEnter={loadDialog}
        onFocus={loadDialog}
        aria-keyshortcuts="Meta+K Control+K"
      >
        <MagnifierIcon size={18} />
        <span className="sr-only xl:not-sr-only">{labels.open}</span>
        <Kbd aria-hidden="true" className="hidden xl:inline-flex">
          ⌘K
        </Kbd>
      </Button>
      {used && (
        <SearchDialog
          locale={locale}
          labels={labels}
          open={open}
          setOpen={show}
          returnFocus={button}
        />
      )}
    </>
  );
}
