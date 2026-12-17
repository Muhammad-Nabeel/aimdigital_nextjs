import { site } from "@/config/site";
import { JsonLd } from "@/lib/schema/json-ld";

export const organizationId = new URL("/#organization", site.url).toString();

// Business details for Google, rendered once in the root layout.
export function OrganizationSchema() {
  const logo = new URL("/brand/aim-digital.webp", site.url).toString();
  return (
    <JsonLd
      data={{
        "@context": "https://schema.org",
        "@type": "ProfessionalService",
        "@id": organizationId,
        name: site.name,
        alternateName: site.shortName,
        url: site.url,
        logo,
        image: logo,
        email: site.email,
        telephone: site.phone,
        address: {
          "@type": "PostalAddress",
          streetAddress: site.address.street,
          addressLocality: site.address.city,
          addressRegion: site.address.county,
          postalCode: site.address.postcode,
          addressCountry: "GB",
        },
        sameAs: Object.values(site.socials),
      }}
    />
  );
}
