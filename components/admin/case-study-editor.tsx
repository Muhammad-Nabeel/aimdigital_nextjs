"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import {
  deleteCaseStudyAction,
  saveCaseStudyAction,
} from "@/app/admin/actions";
import { Button } from "@/components/ui/button";
import { CoverPicker } from "@/components/admin/cover-picker";
import { lines, slugify } from "@/components/admin/post-editor";
import type { CaseStudy } from "@/lib/case-studies";

type Option = { value: string; label: string };

const control =
  "mt-2 w-full rounded-xl border border-border bg-background px-4 py-3";
const label = "block text-sm font-medium";
const hint = "mt-1 text-xs font-normal text-muted-foreground";
const template = "## The challenge\n\n\n## What we built\n\n\n## The results\n";

export function CaseStudyEditor({
  study,
  services,
  clients,
}: {
  study?: CaseStudy;
  services: Option[];
  clients: string[];
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [id, setId] = useState(study?.id);
  const [version, setVersion] = useState(study?.version);
  const [message, setMessage] = useState<{ error?: string; saved?: string }>(
    {},
  );
  const [title, setTitle] = useState(study?.title ?? "");
  const [slug, setSlug] = useState(study?.slug ?? "");
  const [slugEdited, setSlugEdited] = useState(Boolean(study));
  const [summary, setSummary] = useState(study?.summary ?? "");
  const [client, setClient] = useState(study?.client ?? "");
  const [clientWebsite, setClientWebsite] = useState(
    study?.clientWebsite ?? "",
  );
  const [liveUrl, setLiveUrl] = useState(study?.liveUrl ?? "");
  const [industry, setIndustry] = useState(study?.industry ?? "");
  const [coverSrc, setCoverSrc] = useState(study?.cover?.src);
  const [coverAlt, setCoverAlt] = useState(study?.cover?.alt ?? "");
  const [date, setDate] = useState(
    study?.date ?? new Date().toISOString().slice(0, 10),
  );
  const [results, setResults] = useState(study?.results.join("\n") ?? "");
  const [quote, setQuote] = useState(study?.testimonial?.quote ?? "");
  const [author, setAuthor] = useState(study?.testimonial?.author ?? "");
  const [related, setRelated] = useState<string[]>(study?.services ?? []);
  const [content, setContent] = useState(study?.content ?? template);
  const [draft, setDraft] = useState(study?.draft ?? true);

  function save(publish: boolean) {
    setMessage({});
    startTransition(async () => {
      const result = await saveCaseStudyAction({
        id,
        version,
        title,
        slug,
        summary,
        client,
        clientWebsite: clientWebsite.trim() || undefined,
        liveUrl: liveUrl.trim() || undefined,
        industry,
        cover: coverSrc ? { src: coverSrc, alt: coverAlt } : undefined,
        date,
        results: lines(results),
        testimonial: quote.trim() ? { quote, author } : undefined,
        services: related,
        content,
        draft: !publish,
      });
      if ("error" in result) return setMessage({ error: result.error });
      setDraft(!publish);
      setVersion(result.version);
      setMessage({ saved: publish ? "Published." : "Draft saved." });
      if (!id) {
        setId(result.id);
        router.replace(`/admin/case-studies/${result.id}`);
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
      const result = await deleteCaseStudyAction({ id, version });
      if ("error" in result) return setMessage({ error: result.error });
      router.push("/admin/case-studies");
    });
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        save(false);
      }}
      className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/admin/case-studies"
            className="text-sm font-medium text-primary"
          >
            ← All case studies
          </Link>
          <span className="text-sm text-muted-foreground">
            {id ? (draft ? "Draft" : "Published") : "New case study"}
          </span>
        </div>
        <label className={label}>
          Title
          <input
            className={`${control} text-lg font-semibold`}
            value={title}
            required
            maxLength={200}
            onChange={(event) => {
              setTitle(event.target.value);
              if (!slugEdited) setSlug(slugify(event.target.value));
            }}
          />
        </label>
        <label className={label}>
          URL slug
          <span className={hint}>
            {study
              ? "Locked after the first save so links keep working."
              : `Case study URL: /case-studies/${slug || "…"}`}
          </span>
          <input
            className={control}
            value={slug}
            required
            maxLength={80}
            readOnly={Boolean(study)}
            pattern="[a-z0-9]+(-[a-z0-9]+)*"
            onChange={(event) => {
              setSlugEdited(true);
              setSlug(event.target.value);
            }}
          />
        </label>
        <label className={label}>
          Summary
          <span className={hint}>
            Shown on cards and in search results. Up to 300 characters.
          </span>
          <textarea
            className={control}
            rows={3}
            value={summary}
            required
            maxLength={300}
            onChange={(event) => setSummary(event.target.value)}
          />
        </label>
        <label className={label}>
          Case study
          <span className={hint}>
            Markdown: ## headings, lists, links and tables. Start with H2.
          </span>
          <textarea
            className={`${control} min-h-[28rem] font-mono text-sm leading-6`}
            value={content}
            onChange={(event) => setContent(event.target.value)}
          />
        </label>
        <label className={label}>
          Key results
          <span className={hint}>
            One per line, up to 8. Use only real, verifiable outcomes.
          </span>
          <textarea
            className={control}
            rows={4}
            value={results}
            onChange={(event) => setResults(event.target.value)}
          />
        </label>
        <fieldset className="space-y-4 rounded-2xl border border-border bg-card p-4">
          <legend className={label}>Client testimonial (optional)</legend>
          <label className={label}>
            Quote
            <span className={hint}>
              Only publish a quote the client has approved.
            </span>
            <textarea
              className={control}
              rows={3}
              value={quote}
              maxLength={1000}
              onChange={(event) => setQuote(event.target.value)}
            />
          </label>
          <label className={label}>
            Given by
            <span className={hint}>For example: Director, Faremakers.</span>
            <input
              className={control}
              value={author}
              maxLength={150}
              onChange={(event) => setAuthor(event.target.value)}
            />
          </label>
        </fieldset>
      </div>

      <aside className="space-y-6 lg:sticky lg:top-6 lg:self-start">
        <div className="space-y-3 rounded-3xl border border-border bg-card p-5">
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
          <Button
            type="submit"
            variant="outline"
            className="w-full"
            disabled={pending}
          >
            {pending
              ? "Saving…"
              : draft
                ? "Save draft"
                : "Unpublish and save as draft"}
          </Button>
          <Button
            type="button"
            className="w-full"
            disabled={pending}
            onClick={() => save(true)}
          >
            {draft ? "Publish" : "Update published case study"}
          </Button>
          {id && !draft && (
            <Link
              href={`/case-studies/${slug}`}
              target="_blank"
              className="block text-center text-sm font-medium text-primary"
            >
              View on site ↗
            </Link>
          )}
        </div>
        <div className="space-y-5 rounded-3xl border border-border bg-card p-5">
          <label className={label}>
            Client
            <span className={hint}>
              Pick a listed client to show their logo.
            </span>
            <input
              className={control}
              value={client}
              required
              maxLength={150}
              list="known-clients"
              onChange={(event) => setClient(event.target.value)}
            />
          </label>
          <datalist id="known-clients">
            {clients.map((name) => (
              <option key={name} value={name} />
            ))}
          </datalist>
          <label className={label}>
            Client website
            <span className={hint}>
              Optional. Listed clients use their saved website.
            </span>
            <input
              className={control}
              type="url"
              value={clientWebsite}
              placeholder="https://"
              onChange={(event) => setClientWebsite(event.target.value)}
            />
          </label>
          <label className={label}>
            Live project link
            <span className={hint}>
              Optional. The finished site or app, shown as a “View live project”
              button.
            </span>
            <input
              className={control}
              type="url"
              value={liveUrl}
              placeholder="https://"
              onChange={(event) => setLiveUrl(event.target.value)}
            />
          </label>
          <label className={label}>
            Industry
            <input
              className={control}
              value={industry}
              required
              maxLength={80}
              placeholder="Travel & tourism"
              onChange={(event) => setIndustry(event.target.value)}
            />
          </label>
          <label className={label}>
            Publication date
            <input
              className={control}
              type="date"
              value={date}
              required
              onChange={(event) => setDate(event.target.value)}
            />
          </label>
        </div>
        <div className="space-y-4 rounded-3xl border border-border bg-card p-5">
          <p className={label}>
            Cover image
            <span className={hint}>
              Optional. A screenshot of the finished work. Without one, cards
              show the client&apos;s logo.
            </span>
          </p>
          <CoverPicker value={coverSrc} onChange={setCoverSrc} optional />
          {coverSrc && (
            <label className={label}>
              Image description
              <span className={hint}>Alt text for screen readers.</span>
              <input
                className={control}
                value={coverAlt}
                required
                maxLength={300}
                onChange={(event) => setCoverAlt(event.target.value)}
              />
            </label>
          )}
        </div>
        <fieldset className="space-y-2 rounded-3xl border border-border bg-card p-5">
          <legend className="sr-only">Related services</legend>
          <p className={label}>Related services</p>
          {services.map((service) => (
            <label
              key={service.value}
              className="flex items-start gap-3 text-sm"
            >
              <input
                type="checkbox"
                className="mt-1"
                checked={related.includes(service.value)}
                onChange={(event) =>
                  setRelated(
                    event.target.checked
                      ? [...related, service.value]
                      : related.filter((value) => value !== service.value),
                  )
                }
              />
              {service.label}
            </label>
          ))}
        </fieldset>
        {id && (
          <div className="rounded-3xl border border-border bg-card p-5 text-sm">
            <button
              type="button"
              onClick={remove}
              disabled={pending}
              className="font-medium text-red-600 dark:text-red-400"
            >
              Delete case study
            </button>
          </div>
        )}
      </aside>
    </form>
  );
}
