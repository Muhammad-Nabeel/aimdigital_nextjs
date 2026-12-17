"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { trackEvent } from "@/lib/analytics";

// UK rules (PECR) need consent before analytics cookies are set, so the Google
// tag is not loaded at all until the visitor accepts. The choice stays in this browser.
const gaId = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;
const storageKey = "analytics-consent";
type Choice = "granted" | "denied";

// Stored choice, read from the browser; undefined during server rendering so
// the banner never flashes for someone who has already chosen.
const listeners = new Set<() => void>();
function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
function readChoice(): Choice | null {
  const stored = localStorage.getItem(storageKey);
  return stored === "granted" || stored === "denied" ? stored : null;
}

// shopUrl comes from the server layout, so config/site (and zod) stay out of the browser bundle.
export function Analytics({ shopUrl }: { shopUrl: string }) {
  const path = usePathname();
  const choice = useSyncExternalStore(subscribe, readChoice, () => undefined);
  // Every link to the shop, wherever it is on the page, sends a shop_click event.
  useEffect(() => {
    const shopHost = new URL(shopUrl).host;
    function onClick(event: MouseEvent) {
      const link = (event.target as Element | null)?.closest?.("a[href]");
      if (!(link instanceof HTMLAnchorElement) || link.host !== shopHost) return;
      trackEvent("shop_click", {
        link_url: link.href,
        link_text: link.textContent?.trim().slice(0, 100),
        page_path: location.pathname,
      });
    }
    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [shopUrl]);
  if (!gaId || path === "/admin" || path.startsWith("/admin/")) return null;
  const decide = (value: Choice) => {
    localStorage.setItem(storageKey, value);
    listeners.forEach((listener) => listener());
  };
  return (
    <>
      {choice === "granted" && (
        <>
          <Script
            src={`https://www.googletagmanager.com/gtag/js?id=${gaId}`}
            strategy="afterInteractive"
          />
          <Script id="google-analytics" strategy="afterInteractive">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', { analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' });
gtag('js', new Date());
gtag('config', '${gaId}');`}
          </Script>
        </>
      )}
      {choice === null && (
        <section
          aria-label="Cookie choice"
          className="fixed inset-x-0 bottom-0 z-50 border-t border-border bg-background p-4 pb-[max(1rem,env(safe-area-inset-bottom))] shadow-lg sm:inset-x-auto sm:bottom-6 sm:left-6 sm:max-w-md sm:rounded-2xl sm:border"
        >
          <p className="text-sm leading-relaxed">
            Can we use Google Analytics cookies to see how visitors use this
            site? Nothing is set unless you accept.{" "}
            <Link href="/privacy" className="text-primary underline">
              Privacy policy
            </Link>
          </p>
          <div className="mt-3 flex gap-3">
            <Button size="sm" onClick={() => decide("granted")}>
              Accept
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={() => decide("denied")}
            >
              Reject
            </Button>
          </div>
        </section>
      )}
    </>
  );
}

// Clears the choice and Google's cookies, then reloads so the banner asks again
// and the Google tag is no longer running.
export function CookieSettingsButton({ className }: { className?: string }) {
  if (!gaId) return null;
  return (
    <button
      type="button"
      className={className}
      onClick={() => {
        localStorage.removeItem(storageKey);
        const domain = location.hostname.replace(/^www\./, "");
        for (const cookie of document.cookie.split(";")) {
          const name = cookie.split("=")[0].trim();
          if (!name.startsWith("_ga")) continue;
          for (const scope of ["", `; domain=${domain}`, `; domain=.${domain}`])
            document.cookie = `${name}=; max-age=0; path=/${scope}`;
        }
        location.reload();
      }}
    >
      Cookie settings
    </button>
  );
}
