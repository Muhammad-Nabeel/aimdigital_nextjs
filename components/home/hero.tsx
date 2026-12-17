import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Check } from "lucide-react";
import { Container } from "@/components/section";
import { Button } from "@/components/ui/button";
import { site } from "@/config/site";
import { TrustpilotReviews } from "@/components/home/trustpilot-reviews";
import { HeroVisual } from "@/components/home/hero-visual";
import { seeItLiveId } from "@/components/products/product-cta";
import { getProduct } from "@/content/products";
import { getSiteSettings } from "@/lib/site-settings";
export async function Hero() {
  // The screenshot is chosen in /admin/settings and served from R2.
  const { heroImage } = await getSiteSettings();
  const crm = getProduct("travel-crm");
  return (
    <section className="hero-grid relative overflow-hidden border-b border-border">
      <Container className="relative grid items-center gap-14 py-20 lg:grid-cols-[1.15fr_1fr] lg:py-28">
        <div>
          <p className="eyebrow flex items-center gap-2">
            <span className="size-2 rounded-full bg-primary" /> Software for
            travel agencies
          </p>
          <h1 className="mt-6 max-w-3xl text-5xl font-semibold leading-[1.06] tracking-[-0.055em] sm:text-6xl xl:text-7xl">
            Travel software
            <br />
            that fits how
            <br />
            <span className="text-primary">your agency works.</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-muted-foreground">
            A custom travel CRM and agency booking websites for UK travel
            businesses, set up around your workflows by a UK team. WhatsApp and
            social chatbot in early access.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/products">
                See our products <ArrowUpRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline">
              <a href={site.bookingUrl}>
                Book free discovery <ArrowUpRight className="size-4" />
              </a>
            </Button>
          </div>
          <p className="mt-4 text-sm font-semibold text-primary">
            {site.pricing.discovery.message}
          </p>
          <p className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
            <Check className="size-4 shrink-0 text-primary" />
            <span>
              UK registered · Customised to your agency · Clear deadlines.
            </span>
          </p>
          <TrustpilotReviews />
        </div>
        <figure className="relative mx-auto w-full max-w-xl">
          {heroImage ? (
            <div className="relative">
              <div className="orb-glow absolute inset-8 rounded-full" />
              <div className="relative overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-primary/10">
                <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
                  <span className="size-2 rounded-full bg-primary" />
                  <span className="size-2 rounded-full bg-border" />
                  <span className="size-2 rounded-full bg-border" />
                  <span className="ml-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
                    {crm?.name} · demo
                  </span>
                </div>
                <div className="relative aspect-[16/10] bg-muted">
                  <Image
                    src={heroImage}
                    alt="The Travel CRM dashboard: leads, follow-ups, balances and reminders"
                    fill
                    preload
                    sizes="(min-width: 1024px) 576px, 100vw"
                    className="object-cover object-top"
                  />
                </div>
              </div>
            </div>
          ) : (
            <HeroVisual />
          )}
          <figcaption className="relative mt-5 text-center">
            <p className="font-semibold">{crm?.tagline}</p>
            <Link
              href={`/products/travel-crm#${seeItLiveId}`}
              className="mt-2 inline-flex items-center gap-1 text-sm font-semibold text-primary"
            >
              See the Travel CRM live <ArrowUpRight className="size-4" />
            </Link>
          </figcaption>
        </figure>
      </Container>
    </section>
  );
}
