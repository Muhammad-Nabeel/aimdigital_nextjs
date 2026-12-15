"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { demoChoices, demoLinkEmail, type DemoChoice } from "@/lib/demo-link";

// "See it live": the visitor leaves an email and our team sends the demo link.
export function DemoLinkForm({
  product,
  inverse = false,
}: {
  product?: Exclude<DemoChoice, "both">; // fixed on a product page
  inverse?: boolean; // white text on the blue banner
}) {
  const id = useId();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState<{
    email: string;
    choice: DemoChoice;
  } | null>(null);
  const requestId = useRef<string | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form)) as Record<
      string,
      string
    >;
    requestId.current ??= crypto.randomUUID();
    setPending(true);
    setError("");
    try {
      const response = await fetch("/api/demo-link", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, requestId: requestId.current }),
      });
      const result = await response.json();
      if (!response.ok || !result.success) {
        setError(
          result.error || "We couldn’t send your request. Please try again.",
        );
        return;
      }
      setSentTo({
        email: values.email.trim(),
        choice: values.product as DemoChoice,
      });
      form.reset();
      requestId.current = null;
    } catch {
      setError(
        "We couldn’t send your request. Please check your connection and try again.",
      );
    } finally {
      setPending(false);
    }
  }

  const muted = inverse ? "text-white/90" : "text-muted-foreground";
  const link = inverse ? "underline" : "text-primary underline";
  return (
    <div>
      <div role="status" aria-live="polite">
        {sentTo && (
          <div
            className={cn(
              "rounded-xl p-5",
              inverse ? "bg-white/15" : "bg-muted",
            )}
          >
            <p className="font-semibold">Thank you. Your request is with us.</p>
            <p className={cn("mt-2 text-sm leading-relaxed", muted)}>
              Our team will email a link to the {demoChoices[sentTo.choice]}{" "}
              demo to {sentTo.email}.
            </p>
            <button
              type="button"
              className={cn("mt-3 text-sm font-semibold", link)}
              onClick={() => setSentTo(null)}
            >
              Use a different email
            </button>
          </div>
        )}
      </div>
      {!sentTo && (
        <form
          onSubmit={submit}
          onChange={() => {
            requestId.current = null;
          }}
          aria-busy={pending}
        >
          <fieldset disabled={pending}>
            <legend className="sr-only">Get a link to the live demo</legend>
            {product ? (
              <input type="hidden" name="product" value={product} />
            ) : (
              <fieldset>
                <legend className="font-medium">
                  Which demo would you like to see?
                </legend>
                <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
                  {(Object.keys(demoChoices) as DemoChoice[]).map((choice) => (
                    <label
                      key={choice}
                      className="inline-flex min-h-11 items-center gap-2"
                    >
                      <input
                        type="radio"
                        name="product"
                        value={choice}
                        defaultChecked={choice === "both"}
                        className="size-4 accent-current"
                      />
                      {choice === "both" ? "Both" : demoChoices[choice]}
                    </label>
                  ))}
                </div>
              </fieldset>
            )}
            <label
              htmlFor={`${id}-email`}
              className={cn("block font-medium", !product && "mt-4")}
            >
              Your email address
            </label>
            <div className="mt-2 flex flex-col gap-3 sm:flex-row">
              <input
                id={`${id}-email`}
                className="min-h-11 w-full rounded-full border border-border bg-background px-5 py-3 text-foreground sm:max-w-sm"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                placeholder="you@youragency.co.uk"
              />
              <Button
                type="submit"
                disabled={pending}
                className={cn(
                  "shrink-0",
                  inverse && "bg-white text-blue-700 hover:bg-blue-50",
                )}
              >
                {pending ? "Sending…" : "Send me the link"}
              </Button>
            </div>
            <div hidden aria-hidden="true">
              <label>
                Leave this blank
                <input name="website" tabIndex={-1} autoComplete="off" />
              </label>
            </div>
          </fieldset>
          {error && (
            <p
              role="alert"
              className={cn(
                "mt-4 rounded-xl border p-4 text-sm",
                inverse ? "border-white/40" : "border-border",
              )}
            >
              {error}{" "}
              <a className={link} href={`mailto:${demoLinkEmail}`}>
                Email our team
              </a>
              .
            </p>
          )}
          <p className={cn("mt-3 text-sm", muted)}>
            We’ll use your email to send you the demo link and answer your
            questions. See our{" "}
            <Link href="/privacy" className={link}>
              privacy policy
            </Link>
            .
          </p>
          <noscript>
            <p className="mt-3 text-sm">
              Please enable JavaScript to use this form, or email{" "}
              {demoLinkEmail} to ask for a demo link.
            </p>
          </noscript>
        </form>
      )}
    </div>
  );
}
