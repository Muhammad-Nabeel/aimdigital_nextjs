import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
          <Link
            href="/admin/posts"
            className="text-lg font-bold tracking-tight"
          >
            AIM<span className="text-primary"> DIGITAL</span>
            <span className="ml-3 border-l border-border pl-3 text-sm font-medium text-muted-foreground">
              Content studio
            </span>
          </Link>
          <Link href="/" className="text-sm font-medium text-primary">
            View website ↗
          </Link>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-10 sm:px-8">{children}</div>
    </>
  );
}
