import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { navigation, site } from "@/config/site";
import { Container } from "@/components/section";
import { Button } from "@/components/ui/button";
import { getSiteSettings } from "@/lib/site-settings";
import { SiteLogo } from "./site-logo";
import { ThemeToggle } from "./theme-provider";
export async function Header() {
  const { logo, logoDark } = await getSiteSettings();
  return (
    <>
      {/* On every page, so visitors always know what we sell. */}
      <p className="border-b border-border bg-muted px-4 py-2 text-center text-sm text-muted-foreground">
        A custom travel CRM and booking websites for UK travel agencies, set up
        around how you work.{" "}
        <Link
          href="/products"
          className="whitespace-nowrap font-semibold text-primary underline-offset-4 hover:underline"
        >
          See our products
        </Link>
      </p>
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
        <Container className="flex min-h-22 flex-wrap items-center justify-between gap-2 py-3">
          <Link href="/" aria-label="AIM Digital home" className="shrink-0">
            <SiteLogo logo={logo} logoDark={logoDark} preload />
          </Link>
          <nav
            aria-label="Main navigation"
            className="hidden items-center gap-7 xl:flex"
          >
            {navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                className="text-sm font-medium text-muted-foreground hover:text-primary"
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button asChild className="hidden sm:inline-flex">
              <a href={site.contactUrl}>
                Let’s talk <ArrowUpRight className="size-4" />
              </a>
            </Button>
            <details className="relative xl:hidden">
              <summary className="cursor-pointer rounded-full border border-border px-4 py-3 text-sm">
                Menu
              </summary>
              <nav
                aria-label="Mobile navigation"
                className="absolute right-0 mt-3 w-64 rounded-2xl border border-border bg-background p-3 shadow-xl"
              >
                {navigation.map((item) => (
                  <Link
                    key={item.label}
                    href={item.href}
                    className="block rounded-lg px-4 py-3 hover:bg-muted"
                  >
                    {item.label}
                  </Link>
                ))}
                <a
                  href={site.bookingUrl}
                  className="block px-4 py-3 font-semibold text-primary"
                >
                  Book free discovery
                </a>
              </nav>
            </details>
          </div>
        </Container>
      </header>
    </>
  );
}
