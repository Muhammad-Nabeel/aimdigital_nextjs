import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Content studio",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

// Signed-in pages use the sidebar shell in (dashboard); login and setup use the simple header in (auth).
export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <div className="min-h-screen bg-muted/40">{children}</div>;
}
