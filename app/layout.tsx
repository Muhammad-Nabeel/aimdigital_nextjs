import type { Metadata } from "next";
import { Inter, Manrope } from "next/font/google";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { ThemeProvider } from "@/components/layout/theme-provider";
import { site } from "@/config/site";
import { SiteShell } from "@/components/layout/site-shell";
import { OrganizationSchema } from "@/components/organization-schema";
import { Analytics } from "@/components/analytics";
import { openGraphDefaults } from "@/lib/seo";
import "./globals.css";
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});
const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope",
  display: "swap",
});
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "AIM Digital | Travel CRM & Websites for UK Travel Agencies",
    template: "%s | AIM Digital",
  },
  description:
    "A custom travel CRM and booking websites for UK travel agencies, set up around how you work. Plus websites, software and online stores for any business.",
  openGraph: openGraphDefaults,
  twitter: { card: "summary_large_image" },
  ...(process.env.GOOGLE_SITE_VERIFICATION && {
    verification: { google: process.env.GOOGLE_SITE_VERIFICATION },
  }),
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB" suppressHydrationWarning>
      <body className={`${inter.variable} ${manrope.variable} antialiased`}>
        <OrganizationSchema />
        <ThemeProvider>
          <a href="#main-content" className="skip-link">
            Skip to main content
          </a>
          <SiteShell header={<Header />} footer={<Footer />}>
            {children}
          </SiteShell>
          <Analytics shopUrl={site.shopUrl} />
        </ThemeProvider>
      </body>
    </html>
  );
}
