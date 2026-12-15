"use client";

import { useState, useTransition } from "react";
import {
  saveMailSettingsAction,
  sendTestEmailAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import type { MailSettingsView } from "@/lib/mail-settings";

export type MailSource = "saved" | "environment" | "none";

const control =
  "mt-1 w-full rounded-xl border border-border bg-background px-3 py-2 text-sm";

const sourceText: Record<MailSource, string> = {
  saved: "The website sends email with the Resend key saved here.",
  environment:
    "The website sends email with the server’s RESEND_API_KEY setting. Save a key here to manage it from the admin instead.",
  none: "Email isn’t set up, so quote and demo-link requests can’t reach you. Paste your Resend API key below.",
};

// The quote and demo-link forms send every request to `inbox` through Resend.
export function MailSettingsForm({
  initial,
  source,
  inbox,
}: {
  initial: MailSettingsView;
  source: MailSource;
  inbox: string;
}) {
  const [values, setValues] = useState({ apiKey: "", from: initial.from });
  const [current, setCurrent] = useState(source);
  const [keyHint, setKeyHint] = useState(initial.keyHint);
  const [hasApiKey, setHasApiKey] = useState(initial.hasApiKey);
  const [dirty, setDirty] = useState(false);
  const [message, setMessage] = useState<{ error?: string; ok?: string }>({});
  const [pending, startTransition] = useTransition();

  const field =
    (name: keyof typeof values) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      setValues((previous) => ({ ...previous, [name]: event.target.value }));
      setDirty(true);
    };

  // Saves the form; returns an error message, or null once saved.
  async function store() {
    const result = await saveMailSettingsAction(values);
    if ("error" in result) return result.error ?? "Saving failed.";
    if (values.apiKey) setKeyHint(values.apiKey.trim().slice(-4));
    setValues((previous) => ({ ...previous, apiKey: "" }));
    setHasApiKey(true);
    setCurrent("saved");
    setDirty(false);
    return null;
  }

  function save() {
    setMessage({});
    startTransition(async () => {
      const error = await store();
      if (error) return setMessage({ error });
      setMessage({ ok: "Saved. Send a test email to check it works." });
    });
  }

  // Unsaved changes are saved first, so the test always uses what's on screen.
  function test() {
    setMessage({});
    startTransition(async () => {
      if (dirty || current === "none") {
        const error = await store();
        if (error) return setMessage({ error });
      }
      const result = await sendTestEmailAction();
      if ("error" in result) return setMessage({ error: result.error });
      setMessage({
        ok: `Test email sent to ${result.to}. Check that inbox (and its spam folder).`,
      });
    });
  }

  return (
    <form
      className="max-w-xl space-y-6 rounded-3xl border border-border bg-card p-6"
      onSubmit={(event) => {
        event.preventDefault();
        save();
      }}
    >
      <div>
        <h2 className="text-lg font-semibold">Email</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Quote and demo-link requests from the website are sent through Resend
          to <strong>{inbox}</strong>.
        </p>
        <p
          className={`mt-3 rounded-xl p-3 text-sm ${current === "none" ? "border border-red-500/30 bg-red-500/5" : "bg-muted"}`}
        >
          {sourceText[current]}
        </p>
      </div>
      <fieldset disabled={pending} className="space-y-4">
        <legend className="sr-only">Resend settings</legend>
        <label className="block text-sm font-medium">
          Resend API key
          <input
            className={`${control} font-mono`}
            type="password"
            maxLength={210}
            autoComplete="off"
            spellCheck={false}
            required={!hasApiKey}
            placeholder={
              hasApiKey && keyHint
                ? `Saved (ends in ${keyHint}). Leave blank to keep it.`
                : "re_…"
            }
            value={values.apiKey}
            onChange={field("apiKey")}
            aria-describedby="mail-key-help"
          />
          <span
            id="mail-key-help"
            className="mt-1 block text-xs font-normal text-muted-foreground"
          >
            Create one in Resend → API Keys. “Sending access” is enough. It is
            never shown again after you save.
          </span>
        </label>
        <label className="block text-sm font-medium">
          Send from
          <input
            className={control}
            type="email"
            required
            maxLength={254}
            autoComplete="off"
            value={values.from}
            onChange={field("from")}
            aria-describedby="mail-from-help"
          />
          <span
            id="mail-from-help"
            className="mt-1 block text-xs font-normal text-muted-foreground"
          >
            Must be on a domain verified in Resend (resend.com/domains). Emails
            show “AIM Digital website” as the sender.
          </span>
        </label>
      </fieldset>
      {message.error && (
        <p
          role="alert"
          className="rounded-xl border border-red-500/30 bg-red-500/5 p-3 text-sm"
        >
          {message.error}
        </p>
      )}
      {message.ok && (
        <p
          role="status"
          className="rounded-xl border border-emerald-500/30 bg-emerald-500/5 p-3 text-sm"
        >
          {message.ok}
        </p>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={pending || !dirty}>
          {pending ? "Working…" : "Save email settings"}
        </Button>
        <Button
          type="button"
          variant="outline"
          disabled={pending}
          onClick={test}
        >
          {dirty || current === "none"
            ? "Save and send test email"
            : "Send test email"}
        </Button>
      </div>
    </form>
  );
}
