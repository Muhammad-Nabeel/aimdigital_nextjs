"use client";

import { useState, useTransition } from "react";
import { saveSettingsAction } from "@/app/admin/actions";
import { CoverPicker } from "@/components/admin/cover-picker";
import { SiteLogo } from "@/components/layout/site-logo";
import { Button } from "@/components/ui/button";
import type { SiteSettings } from "@/lib/site-settings";

export function SettingsForm({ initial }: { initial: SiteSettings }) {
  const [logo, setLogo] = useState(initial.logo);
  const [logoDark, setLogoDark] = useState(initial.logoDark);
  const [saved, setSaved] = useState(initial);
  const [message, setMessage] = useState<{ error?: string; saved?: string }>(
    {},
  );
  const [pending, startTransition] = useTransition();
  const changed = logo !== saved.logo || logoDark !== saved.logoDark;

  function save() {
    setMessage({});
    startTransition(async () => {
      const result = await saveSettingsAction({ logo, logoDark });
      if ("error" in result) return setMessage({ error: result.error });
      setSaved({ logo, logoDark });
      setMessage({
        saved: "Saved. The header and footer on every page now use this logo.",
      });
    });
  }

  return (
    <form
      className="max-w-xl space-y-8 rounded-3xl border border-border bg-card p-6"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div>
        <h2 className="text-lg font-semibold">Logo</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Shown in the header and footer of every page.
        </p>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Preview label="Light theme" className="bg-white">
          <SiteLogo logo={logo} logoDark={logoDark} theme="light" />
        </Preview>
        <Preview label="Dark theme" className="bg-[#0b1220]">
          <SiteLogo logo={logo} logoDark={logoDark} theme="dark" />
        </Preview>
      </div>
      {!logo && (
        <p className="text-xs text-muted-foreground">
          No logo is chosen, so the site shows the built-in logo.
        </p>
      )}
      <fieldset className="space-y-3">
        <legend className="text-sm font-medium">Main logo</legend>
        <CoverPicker
          value={logo ?? undefined}
          onChange={(src) => {
            setLogo(src ?? null);
            // The dark-theme logo is a variant of the main logo.
            if (!src) setLogoDark(null);
          }}
          optional
          variant="logo"
        />
      </fieldset>
      {logo && (
        <fieldset className="space-y-3">
          <legend className="text-sm font-medium">
            Logo for the dark theme (optional)
          </legend>
          <p className="text-xs text-muted-foreground">
            Without one, the dark theme shows the main logo on a white box.
          </p>
          <CoverPicker
            value={logoDark ?? undefined}
            onChange={(src) => setLogoDark(src ?? null)}
            optional
            variant="dark-logo"
          />
        </fieldset>
      )}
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
      <Button type="submit" disabled={pending || !changed}>
        {pending ? "Saving…" : "Save logo"}
      </Button>
    </form>
  );
}

function Preview({
  label,
  className,
  children,
}: {
  label: string;
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <div
        className={`mt-2 flex items-center rounded-xl border border-border p-3 ${className}`}
      >
        {children}
      </div>
    </div>
  );
}
