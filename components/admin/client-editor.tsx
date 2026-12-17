"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteClientAction, saveClientAction } from "@/app/admin/actions";
import { CoverPicker } from "@/components/admin/cover-picker";
import { Button } from "@/components/ui/button";
import type { Client } from "@/lib/clients";

const control =
  "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3";
const label = "block text-sm font-medium";
const hint = "mt-1 text-xs font-normal text-muted-foreground";

export function ClientEditor({
  client,
  library,
  usedBy = [],
}: {
  client?: Client;
  library: readonly string[];
  // Projects and case studies that show this client's logo, by name.
  usedBy?: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [id, setId] = useState(client?.id);
  const [version, setVersion] = useState(client?.version);
  const [message, setMessage] = useState<{ error?: string; saved?: string }>(
    {},
  );
  const [name, setName] = useState(client?.name ?? "");
  const [website, setWebsite] = useState(client?.website ?? "");
  const [logo, setLogo] = useState(client?.logo);
  const [logoAlt, setLogoAlt] = useState(client?.logoAlt ?? "");
  const [logoPadded, setLogoPadded] = useState(client?.logoPadded ?? false);
  const [showLogo, setShowLogo] = useState(client?.showLogo ?? false);
  const savedName = client?.name;

  function save() {
    setMessage({});
    if (!logo) return setMessage({ error: "Choose or upload the logo." });
    startTransition(async () => {
      const result = await saveClientAction({
        id,
        version,
        name,
        website: website.trim(),
        logo,
        logoAlt: logoAlt.trim() || `${name.trim()} logo`,
        logoPadded,
        showLogo,
      });
      if ("error" in result) return setMessage({ error: result.error });
      setVersion(result.version);
      setMessage({ saved: "Saved. The site now shows this client." });
      if (!id) {
        setId(result.id);
        router.replace(`/admin/clients/${result.id}`);
      }
    });
  }

  function remove() {
    if (!id || !version) return;
    const warning = usedBy.length
      ? `\n\nThese will show the name without a logo: ${usedBy.join(", ")}.`
      : "";
    if (!window.confirm(`Delete “${name}”? This cannot be undone.${warning}`))
      return;
    startTransition(async () => {
      const result = await deleteClientAction({ id, version });
      if ("error" in result) return setMessage({ error: result.error });
      router.push("/admin/clients");
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
      className="max-w-2xl space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/clients"
          className="text-sm font-medium text-primary"
        >
          ← All clients
        </Link>
        <span className="text-sm text-muted-foreground">
          {id ? "Edit client" : "New client"}
        </span>
      </div>
      <div className="space-y-6 rounded-3xl border border-border bg-card p-6">
        <label className={label}>
          Name
          <span className={hint}>
            As it appears on the site. Projects and case studies find this
            client by this name
            {usedBy.length ? ` (now used by ${usedBy.join(", ")})` : ""}.
          </span>
          <input
            className={control}
            value={name}
            required
            maxLength={150}
            onChange={(event) => setName(event.target.value)}
          />
        </label>
        {savedName && name.trim() !== savedName && usedBy.length > 0 && (
          <p className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-sm">
            Renaming stops {usedBy.join(", ")} showing this logo until they use
            the new name too.
          </p>
        )}
        <label className={label}>
          Website
          <input
            className={control}
            type="url"
            value={website}
            required
            placeholder="https://"
            onChange={(event) => setWebsite(event.target.value)}
          />
        </label>
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">Logo</legend>
          <CoverPicker
            value={logo}
            onChange={setLogo}
            library={library}
            variant="logo"
          />
        </fieldset>
        <label className={label}>
          Logo description
          <span className={hint}>
            For screen readers. Leave empty to use &ldquo;{name || "Client"}{" "}
            logo&rdquo;.
          </span>
          <input
            className={control}
            value={logoAlt}
            maxLength={300}
            onChange={(event) => setLogoAlt(event.target.value)}
          />
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1 size-4"
            checked={logoPadded}
            onChange={(event) => setLogoPadded(event.target.checked)}
          />
          <span>
            <span className="font-medium">Zoom in on the logo</span>
            <span className="block text-xs text-muted-foreground">
              For square logos with a lot of empty space around them, so they
              look the same size as the others.
            </span>
          </span>
        </label>
        <label className="flex items-start gap-3 text-sm">
          <input
            type="checkbox"
            className="mt-1 size-4"
            checked={showLogo}
            onChange={(event) => setShowLogo(event.target.checked)}
          />
          <span>
            <span className="font-medium">
              The client agreed to us showing their logo
            </span>
            <span className="block text-xs text-muted-foreground">
              Without this, the client is left out of the homepage logos, and
              project cards and case studies show only their name.
            </span>
          </span>
        </label>
      </div>
      {message.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm"
        >
          {message.error}
        </p>
      )}
      {message.saved && (
        <p
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm"
        >
          {message.saved}
        </p>
      )}
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pending}>
          {pending ? "Saving…" : "Save client"}
        </Button>
        {id && (
          <Button
            type="button"
            variant="outline"
            disabled={pending}
            onClick={remove}
          >
            Delete
          </Button>
        )}
      </div>
    </form>
  );
}
