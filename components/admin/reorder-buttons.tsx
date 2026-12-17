"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import { moveEntryAction } from "@/app/admin/actions";

// Up and down buttons that move a client or testimonial in the order the site shows them.
export function ReorderButtons({
  kind,
  id,
  label,
  first,
  last,
}: {
  kind: "client" | "testimonial";
  id: string;
  label: string;
  first: boolean;
  last: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  function move(direction: "up" | "down") {
    startTransition(async () => {
      const result = await moveEntryAction({ kind, id, direction });
      if ("error" in result) window.alert(result.error);
      router.refresh();
    });
  }

  const button =
    "inline-flex size-8 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted hover:text-foreground disabled:opacity-30 disabled:hover:bg-transparent";
  return (
    <div className="flex gap-1">
      <button
        type="button"
        className={button}
        disabled={pending || first}
        onClick={() => move("up")}
        aria-label={`Move ${label} up`}
      >
        <ArrowUp className="size-4" aria-hidden="true" />
      </button>
      <button
        type="button"
        className={button}
        disabled={pending || last}
        onClick={() => move("down")}
        aria-label={`Move ${label} down`}
      >
        <ArrowDown className="size-4" aria-hidden="true" />
      </button>
    </div>
  );
}
