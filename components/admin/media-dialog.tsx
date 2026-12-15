"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { listMediaAction } from "@/app/admin/actions";
import type { MediaItem } from "@/lib/admin/media";

// A modal list of uploaded images. The native <dialog> traps focus and closes with Escape.
export function MediaDialog({
  open,
  selected,
  onSelect,
  onClose,
}: {
  open: boolean;
  selected?: string;
  onSelect: (url: string) => void;
  onClose: () => void;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [items, setItems] = useState<MediaItem[]>();
  const [error, setError] = useState("");

  useEffect(() => {
    const element = dialog.current;
    if (!element) return;
    if (!open) {
      element.close();
      return;
    }
    element.showModal();
    let current = true;
    listMediaAction().then(
      (result) => {
        if (!current) return;
        if ("error" in result) return setError(result.error ?? "");
        setError("");
        setItems(result.items);
      },
      () => current && setError("The media library couldn't be loaded."),
    );
    return () => {
      current = false;
    };
  }, [open]);

  return (
    <dialog
      ref={dialog}
      onClose={onClose}
      aria-labelledby="media-dialog-title"
      className="m-auto w-[min(56rem,calc(100vw-2rem))] rounded-3xl border border-border bg-card p-0 text-foreground backdrop:bg-black/50"
    >
      <div className="flex items-center justify-between border-b border-border px-6 py-4">
        <h2 id="media-dialog-title" className="text-lg font-semibold">
          Media library
        </h2>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
        >
          <X className="size-4" />
        </button>
      </div>
      <div className="max-h-[70vh] overflow-y-auto p-6">
        {error ? (
          <p role="alert" className="text-sm">
            {error}
          </p>
        ) : !items ? (
          <p className="text-sm text-muted-foreground">Loading images…</p>
        ) : items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No images yet. Upload one, or add images on the Media page.
          </p>
        ) : (
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item) => (
              <li key={item.key}>
                <button
                  type="button"
                  aria-pressed={selected === item.url}
                  onClick={() => onSelect(item.url)}
                  className={`group block w-full overflow-hidden rounded-xl border-2 text-left ${selected === item.url ? "border-primary" : "border-transparent hover:border-border"}`}
                >
                  <span className="relative block aspect-video bg-muted">
                    <Image
                      src={item.url}
                      alt=""
                      fill
                      sizes="14rem"
                      className="object-cover"
                    />
                  </span>
                  <span className="block truncate px-1 py-1.5 text-xs text-muted-foreground group-hover:text-foreground">
                    {item.name}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
