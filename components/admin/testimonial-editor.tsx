"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteTestimonialAction,
  saveTestimonialAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import type { Testimonial } from "@/lib/clients";

const control =
  "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3";
const label = "block text-sm font-medium";
const hint = "mt-1 text-xs font-normal text-muted-foreground";

export function TestimonialEditor({
  testimonial,
  clients,
}: {
  testimonial?: Testimonial;
  clients: { id: string; name: string; showLogo: boolean }[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [id, setId] = useState(testimonial?.id);
  const [version, setVersion] = useState(testimonial?.version);
  const [message, setMessage] = useState<{ error?: string; saved?: string }>(
    {},
  );
  const [title, setTitle] = useState(testimonial?.title ?? "");
  const [quote, setQuote] = useState(testimonial?.quote ?? "");
  const [name, setName] = useState(testimonial?.name ?? "");
  const [role, setRole] = useState(testimonial?.role ?? "");
  const [company, setCompany] = useState(testimonial?.company ?? "");
  const [clientId, setClientId] = useState(testimonial?.clientId ?? "");
  const [verifiedUrl, setVerifiedUrl] = useState(
    testimonial?.verifiedUrl ?? "",
  );
  const [published, setPublished] = useState(testimonial?.published ?? false);
  const chosen = clients.find((client) => client.id === clientId);

  function save(publish: boolean) {
    setMessage({});
    startTransition(async () => {
      const result = await saveTestimonialAction({
        id,
        version,
        title,
        quote,
        name: name.trim() || null,
        role,
        company,
        clientId: clientId || null,
        verifiedUrl: verifiedUrl.trim() || null,
        published: publish,
      });
      if ("error" in result) return setMessage({ error: result.error });
      setPublished(publish);
      setVersion(result.version);
      setMessage({
        saved: publish
          ? "Published. It now shows on the homepage."
          : "Saved as hidden. It doesn't show on the site.",
      });
      if (!id) {
        setId(result.id);
        router.replace(`/admin/testimonials/${result.id}`);
      }
    });
  }

  function remove() {
    if (
      !id ||
      !version ||
      !window.confirm(`Delete “${title}”? This cannot be undone.`)
    )
      return;
    startTransition(async () => {
      const result = await deleteTestimonialAction({ id, version });
      if ("error" in result) return setMessage({ error: result.error });
      router.push("/admin/testimonials");
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save(published);
      }}
      className="max-w-2xl space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/testimonials"
          className="text-sm font-medium text-primary"
        >
          ← All testimonials
        </Link>
        <span className="text-sm text-muted-foreground">
          {id ? (published ? "Published" : "Hidden") : "New testimonial"}
        </span>
      </div>
      <div className="space-y-6 rounded-3xl border border-border bg-card p-6">
        <label className={label}>
          Headline
          <span className={hint}>
            A short summary, for example &ldquo;Amazing designs and quality
            work!&rdquo;
          </span>
          <input
            className={control}
            value={title}
            required
            maxLength={200}
            onChange={(event) => setTitle(event.target.value)}
          />
        </label>
        <label className={label}>
          Quote
          <span className={hint}>
            The client&apos;s words, exactly as they gave them. Quotation marks
            are added for you.
          </span>
          <textarea
            className={`${control} min-h-36`}
            value={quote}
            required
            maxLength={1500}
            onChange={(event) => setQuote(event.target.value)}
          />
        </label>
        <div className="grid gap-6 sm:grid-cols-2">
          <label className={label}>
            Person&apos;s name (optional)
            <span className={hint}>Leave empty to credit the role only.</span>
            <input
              className={control}
              value={name}
              maxLength={150}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label className={label}>
            Role
            <span className={hint}>For example Director.</span>
            <input
              className={control}
              value={role}
              required
              maxLength={150}
              onChange={(event) => setRole(event.target.value)}
            />
          </label>
        </div>
        <label className={label}>
          Company
          <input
            className={control}
            value={company}
            required
            maxLength={150}
            onChange={(event) => setCompany(event.target.value)}
          />
        </label>
        <label className={label}>
          Show a client&apos;s logo (optional)
          <select
            className={control}
            value={clientId}
            onChange={(event) => {
              setClientId(event.target.value);
              const picked = clients.find(
                (client) => client.id === event.target.value,
              );
              if (picked && !company.trim()) setCompany(picked.name);
            }}
          >
            <option value="">No logo</option>
            {clients.map((client) => (
              <option key={client.id} value={client.id}>
                {client.name}
              </option>
            ))}
          </select>
          {chosen && !chosen.showLogo && (
            <span className={hint}>
              {chosen.name} hasn&apos;t agreed to their logo being shown, so no
              logo appears until that&apos;s ticked on the client.
            </span>
          )}
        </label>
        <label className={label}>
          Link to the original review (optional)
          <span className={hint}>
            Where visitors can check it, for example a Google or Trustpilot
            review.
          </span>
          <input
            className={control}
            type="url"
            value={verifiedUrl}
            placeholder="https://"
            onChange={(event) => setVerifiedUrl(event.target.value)}
          />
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
        {published ? (
          <>
            <Button type="submit" disabled={pending}>
              {pending ? "Saving…" : "Save changes"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pending}
              onClick={() => save(false)}
            >
              Hide from the site
            </Button>
          </>
        ) : (
          <>
            <Button type="button" disabled={pending} onClick={() => save(true)}>
              {pending ? "Saving…" : "Publish"}
            </Button>
            <Button type="submit" variant="outline" disabled={pending}>
              Save hidden
            </Button>
          </>
        )}
        {id && (
          <Button
            type="button"
            variant="ghost"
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
