"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { MediaDialog } from "@/components/admin/media-dialog";
import { Button } from "@/components/ui/button";
import {
  maxUploadMegabytes,
  uploadAccept,
  uploadImage,
} from "@/lib/admin/upload-client";

// Pick a built-in image, upload one, or reuse one from the media library (Cloudflare R2).
// The logo variants show thumbnails uncropped, on the background the logo is made for, and use
// logo wording.
export function CoverPicker({
  value,
  onChange,
  library = [],
  optional = false,
  variant = "cover",
}: {
  value?: string;
  onChange: (src: string | undefined) => void;
  library?: readonly string[];
  optional?: boolean;
  variant?: "cover" | "logo" | "dark-logo";
}) {
  const logo = variant !== "cover";
  const input = useRef<HTMLInputElement>(null);
  // Remember the last uploaded or library image so it stays selectable after picking a built-in one.
  const [uploaded, setUploaded] = useState(
    value && !library.includes(value) ? value : undefined,
  );
  const [uploading, setUploading] = useState(false);
  const [browsing, setBrowsing] = useState(false);
  const [error, setError] = useState("");
  const choices = uploaded ? [uploaded, ...library] : library;

  function choose(url: string) {
    setUploaded(url);
    onChange(url);
  }

  async function upload(file: File) {
    setError("");
    setUploading(true);
    const result = await uploadImage(file);
    setUploading(false);
    if (input.current) input.current.value = "";
    if ("error" in result) setError(result.error);
    else choose(result.url);
  }

  return (
    <div className="space-y-3">
      {choices.length > 0 && (
        <div className="grid grid-cols-2 gap-2">
          {choices.map((src) => (
            <button
              key={src}
              type="button"
              aria-pressed={value === src}
              aria-label={
                src === uploaded
                  ? "Uploaded image"
                  : `Built-in image ${library.indexOf(src) + 1}`
              }
              onClick={() => onChange(src)}
              className={`relative aspect-video overflow-hidden rounded-xl border-2 bg-muted ${value === src ? "border-primary" : "border-transparent"}`}
            >
              <Image
                src={src}
                alt=""
                fill
                sizes="10rem"
                className={
                  variant === "dark-logo"
                    ? "bg-[#0b1220] object-contain p-2"
                    : logo
                      ? "bg-white object-contain p-2"
                      : "object-cover"
                }
              />
            </button>
          ))}
        </div>
      )}
      <input
        ref={input}
        type="file"
        accept={uploadAccept}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) void upload(file);
        }}
      />
      <div className="grid gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full"
          disabled={uploading}
          onClick={() => input.current?.click()}
        >
          {uploading ? "Uploading…" : "Upload image"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full"
          onClick={() => setBrowsing(true)}
        >
          Choose from media library
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        JPEG, PNG, WebP or AVIF, up to {maxUploadMegabytes} MB.{" "}
        {variant === "dark-logo"
          ? "Use the same logo with light lettering, on a transparent background."
          : logo
            ? "A wide logo with a transparent background works best."
            : "Landscape works best."}{" "}
        Large images are resized to 1600 px wide.
      </p>
      {optional && value && (
        <button
          type="button"
          className="text-sm text-muted-foreground hover:text-foreground"
          onClick={() => onChange(undefined)}
        >
          {variant === "dark-logo"
            ? "Remove the dark-theme logo"
            : logo
              ? "Use the built-in logo"
              : "Remove cover image"}
        </button>
      )}
      {error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm"
        >
          {error}
        </p>
      )}
      <MediaDialog
        open={browsing}
        selected={value}
        onClose={() => setBrowsing(false)}
        onSelect={(url) => {
          choose(url);
          setBrowsing(false);
        }}
      />
    </div>
  );
}
