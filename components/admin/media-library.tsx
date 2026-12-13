"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { Check, Copy, ExternalLink, ImageUp, Trash2 } from "lucide-react";
import { deleteMediaAction } from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import type { MediaItem } from "@/lib/admin/media";
import {
  maxUploadMegabytes,
  uploadAccept,
  uploadImage,
} from "@/lib/admin/upload-client";

type Filter = "all" | "used" | "unused";

// A fixed time zone keeps the server and browser renders identical.
const dateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
  timeZone: "Europe/London",
});

function fileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function MediaLibrary({ items }: { items: MediaItem[] }) {
  const router = useRouter();
  const input = useRef<HTMLInputElement>(null);
  const [refreshing, startRefresh] = useTransition();
  const [filter, setFilter] = useState<Filter>("all");
  const [dragging, setDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState("");
  const [errors, setErrors] = useState<string[]>([]);
  const [copied, setCopied] = useState("");
  const [deleting, setDeleting] = useState("");

  const used = items.filter((item) => item.usedBy.length > 0);
  const counts = {
    all: items.length,
    used: used.length,
    unused: items.length - used.length,
  };
  const shown =
    filter === "all"
      ? items
      : items.filter((item) => item.usedBy.length > 0 === (filter === "used"));
  const totalSize = items.reduce((sum, item) => sum + item.size, 0);

  async function upload(files: File[]) {
    if (!files.length) return;
    setErrors([]);
    setUploading(true);
    const failed: string[] = [];
    for (const [index, file] of files.entries()) {
      setProgress(`Uploading ${index + 1} of ${files.length}: ${file.name}`);
      const result = await uploadImage(file);
      if ("error" in result) failed.push(`${file.name}: ${result.error}`);
    }
    setProgress(
      failed.length === files.length
        ? ""
        : `Uploaded ${files.length - failed.length} of ${files.length}.`,
    );
    setErrors(failed);
    setUploading(false);
    if (input.current) input.current.value = "";
    startRefresh(() => router.refresh());
  }

  async function remove(item: MediaItem) {
    if (!window.confirm(`Delete ${item.name}? This cannot be undone.`)) return;
    setDeleting(item.key);
    setErrors([]);
    const result = await deleteMediaAction(item.key);
    setDeleting("");
    if ("error" in result)
      setErrors([result.error ?? "The file couldn't be deleted."]);
    else startRefresh(() => router.refresh());
  }

  async function copy(item: MediaItem) {
    try {
      await navigator.clipboard.writeText(item.url);
      setCopied(item.key);
      setTimeout(() => setCopied((key) => (key === item.key ? "" : key)), 2000);
    } catch {
      setErrors([
        "Copying isn't allowed in this browser. Open the image and copy its address instead.",
      ]);
    }
  }

  return (
    <div className="space-y-6">
      <div
        onDragOver={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          if (!uploading) void upload([...event.dataTransfer.files]);
        }}
        className={`flex flex-col items-center gap-3 rounded-3xl border-2 border-dashed p-8 text-center transition ${dragging ? "border-primary bg-primary/5" : "border-border bg-card"}`}
      >
        <ImageUp className="size-8 text-muted-foreground" aria-hidden="true" />
        <p className="font-medium">Drag images here to upload</p>
        <p className="text-sm text-muted-foreground">
          JPEG, PNG, WebP or AVIF, up to {maxUploadMegabytes} MB each. Images
          are converted to WebP and resized to 1600 px wide.
        </p>
        <input
          ref={input}
          type="file"
          accept={uploadAccept}
          multiple
          className="sr-only"
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => void upload([...(event.target.files ?? [])])}
        />
        <Button
          type="button"
          size="sm"
          disabled={uploading}
          onClick={() => input.current?.click()}
        >
          Choose images
        </Button>
      </div>

      {progress && (
        <p
          role="status"
          className="rounded-xl border border-border bg-card p-3 text-sm"
        >
          {progress}
        </p>
      )}
      {errors.length > 0 && (
        <div
          role="alert"
          className="space-y-1 rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm"
        >
          {errors.map((error) => (
            <p key={error}>{error}</p>
          ))}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div
          role="group"
          aria-label="Filter images"
          className="flex flex-wrap gap-2"
        >
          {(
            [
              ["all", "All"],
              ["used", "In use"],
              ["unused", "Not used"],
            ] as const
          ).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
              className={`min-h-9 rounded-full border px-4 text-sm font-medium ${filter === value ? "border-primary bg-primary/10 text-primary" : "border-border bg-card hover:text-primary"}`}
            >
              {label} ({counts[value]})
            </button>
          ))}
        </div>
        <p className="text-sm text-muted-foreground">
          {refreshing
            ? "Refreshing…"
            : `${items.length} ${items.length === 1 ? "image" : "images"} · ${fileSize(totalSize)}`}
        </p>
      </div>

      {shown.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-border bg-card p-10 text-center">
          <p className="font-medium">
            {items.length === 0
              ? "No images yet."
              : "No images match this filter."}
          </p>
          <p className="mt-2 text-sm text-muted-foreground">
            Images you upload here or as a cover appear in this library.
          </p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
          {shown.map((item) => (
            <li
              key={item.key}
              className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card"
            >
              <a
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="relative block aspect-video bg-muted"
              >
                <Image
                  src={item.url}
                  alt=""
                  fill
                  sizes="(max-width: 640px) 100vw, 20rem"
                  className="object-cover"
                />
                <span className="sr-only">Open {item.name} in a new tab</span>
              </a>
              <div className="flex flex-1 flex-col gap-2 p-4">
                <p className="truncate text-sm font-medium" title={item.name}>
                  {item.name}
                </p>
                <p className="text-xs text-muted-foreground">
                  {fileSize(item.size)} ·{" "}
                  {dateFormat.format(new Date(item.uploadedAt))}
                </p>
                {item.usedBy.length > 0 ? (
                  <p className="text-xs leading-5">
                    <span className="font-medium text-emerald-700 dark:text-emerald-300">
                      In use:
                    </span>{" "}
                    {item.usedBy.map((use, index) => (
                      <span key={use.href}>
                        {index > 0 && ", "}
                        <Link
                          href={use.href}
                          className="text-primary underline-offset-4 hover:underline"
                        >
                          {use.title}
                        </Link>{" "}
                        <span className="text-muted-foreground">
                          ({use.kind.toLowerCase()})
                        </span>
                      </span>
                    ))}
                  </p>
                ) : (
                  <p className="text-xs text-muted-foreground">Not used</p>
                )}
                <div className="mt-auto flex flex-wrap gap-2 pt-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => void copy(item)}
                  >
                    {copied === item.key ? (
                      <Check className="size-4" />
                    ) : (
                      <Copy className="size-4" />
                    )}
                    {copied === item.key ? "Copied" : "Copy URL"}
                  </Button>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${item.name}`}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-border text-muted-foreground hover:text-primary"
                  >
                    <ExternalLink className="size-4" />
                  </a>
                  {item.usedBy.length === 0 && (
                    <button
                      type="button"
                      onClick={() => void remove(item)}
                      disabled={deleting === item.key}
                      aria-label={`Delete ${item.name}`}
                      className="ml-auto inline-flex size-9 items-center justify-center rounded-full border border-border text-red-600 hover:border-red-500/50 disabled:opacity-50 dark:text-red-400"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
