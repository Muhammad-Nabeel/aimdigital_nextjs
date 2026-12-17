import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { Section } from "@/components/section";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { QuoteForm } from "@/components/quote-form";
import { addressLine, site } from "@/config/site";
import { pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Contact us",
  description:
    "Book a free discovery call or tell AIM Digital about your project using our form, or contact us by email, phone or WhatsApp.",
  path: "/contact",
});

const methods = [
  {
    icon: Mail,
    label: "Email",
    value: site.email,
    href: `mailto:${site.email}`,
  },
  {
    icon: Phone,
    label: "Phone",
    value: site.phone,
    href: `tel:${site.phone.replaceAll(" ", "")}`,
  },
  {
    icon: MessageCircle,
    label: "WhatsApp",
    value: "Message us on WhatsApp",
    href: site.whatsapp,
  },
  {
    icon: MapPin,
    label: "Registered office",
    value: addressLine,
    href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(addressLine)}`,
  },
];

export default function ContactPage() {
  return (
    <Section>
      <Breadcrumbs items={[{ label: "Contact", href: "/contact" }]} />
      <p className="eyebrow">Get in touch</p>
      <h1 className="section-title">Let’s talk about your project.</h1>
      <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted-foreground">
        {site.pricing.discovery.message} {site.pricing.discovery.description}
      </p>
      <div className="mt-4 grid items-start gap-10 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <QuoteForm />
        </div>
        <aside className="lg:mt-10">
          <h2 className="text-xl font-semibold tracking-tight">
            Prefer to talk directly?
          </h2>
          <ul className="mt-5 grid gap-4">
            {methods.map(({ icon: Icon, label, value, href }) => (
              <li key={label}>
                <a
                  href={href}
                  className="flex items-start gap-4 rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
                >
                  <Icon
                    className="mt-0.5 size-5 shrink-0 text-primary"
                    aria-hidden="true"
                  />
                  <span className="min-w-0">
                    <span className="block text-sm text-muted-foreground">
                      {label}
                    </span>
                    <span className="block font-medium break-words">
                      {value}
                    </span>
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </aside>
      </div>
      <p className="mt-12 text-sm text-muted-foreground">
        {site.name} is registered in England & Wales, company number{" "}
        {site.companyNumber}.
      </p>
    </Section>
  );
}
