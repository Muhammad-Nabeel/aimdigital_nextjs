"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  useEffect,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import {
  BriefcaseBusiness,
  Building2,
  ChevronRight,
  ExternalLink,
  Images,
  LogOut,
  Menu,
  MessageSquareQuote,
  NotebookPen,
  PanelLeftClose,
  PanelLeftOpen,
  Settings,
  X,
  type LucideIcon,
} from "lucide-react";
import { logoutAction } from "@/app/admin/actions";

type NavLink = { href: string; label: string; icon: LucideIcon };

const navGroups: { title: string; links: NavLink[] }[] = [
  {
    title: "Content",
    links: [
      { href: "/admin/posts", label: "Articles", icon: NotebookPen },
      {
        href: "/admin/case-studies",
        label: "Case studies",
        icon: BriefcaseBusiness,
      },
      { href: "/admin/clients", label: "Clients", icon: Building2 },
      {
        href: "/admin/testimonials",
        label: "Testimonials",
        icon: MessageSquareQuote,
      },
    ],
  },
  {
    title: "Library",
    links: [{ href: "/admin/media", label: "Media", icon: Images }],
  },
  {
    title: "Site",
    links: [{ href: "/admin/settings", label: "Settings", icon: Settings }],
  },
];

const isActive = (href: string, pathname: string) =>
  pathname === href || pathname.startsWith(`${href}/`);

// The collapsed state is kept in localStorage so it survives page loads.
const collapseKey = "admin-sidebar-collapsed";
const collapseEvent = "admin-sidebar-collapse";
function subscribeCollapsed(onChange: () => void) {
  window.addEventListener("storage", onChange);
  window.addEventListener(collapseEvent, onChange);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(collapseEvent, onChange);
  };
}
function readCollapsed() {
  try {
    return localStorage.getItem(collapseKey) === "1";
  } catch {
    return false;
  }
}

const itemClass = (collapsed: boolean) =>
  `relative flex min-h-10 w-full items-center gap-3 rounded-lg text-sm font-medium transition ${collapsed ? "justify-center px-2" : "px-3"}`;

function Sidebar({
  email,
  collapsed = false,
  onToggleCollapse,
  onClose,
}: {
  email: string;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  onClose?: () => void;
}) {
  const pathname = usePathname();
  return (
    <aside className="flex h-full min-h-0 flex-col border-r border-border bg-card">
      <div
        className={`flex h-16 shrink-0 items-center border-b border-border ${collapsed ? "justify-center px-2" : "justify-between px-5"}`}
      >
        <Link
          href="/admin/posts"
          onClick={onClose}
          aria-label="AIM Digital content studio"
          className="flex min-w-0 items-center gap-3"
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-action text-sm font-bold text-white">
            A
          </span>
          {!collapsed && (
            <span className="min-w-0">
              <span className="block truncate text-sm font-bold tracking-tight">
                AIM<span className="text-primary"> DIGITAL</span>
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.16em] text-muted-foreground">
                Content studio
              </span>
            </span>
          )}
        </Link>
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      <nav
        aria-label="Content studio"
        className="min-h-0 flex-1 space-y-6 overflow-y-auto px-3 py-5"
      >
        {navGroups.map((group) => (
          <div key={group.title}>
            {collapsed ? (
              <div className="mx-auto mb-2 h-px w-6 bg-border" />
            ) : (
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                {group.title}
              </p>
            )}
            <ul className="space-y-0.5">
              {group.links.map(({ href, label, icon: Icon }) => {
                const active = isActive(href, pathname);
                return (
                  <li key={href}>
                    <Link
                      href={href}
                      onClick={onClose}
                      title={collapsed ? label : undefined}
                      aria-label={collapsed ? label : undefined}
                      aria-current={active ? "page" : undefined}
                      className={`${itemClass(collapsed)} ${active ? "bg-primary/10 text-primary" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}
                    >
                      {active && (
                        <span className="absolute inset-y-1.5 left-0 w-0.5 rounded-full bg-primary" />
                      )}
                      <Icon
                        className="size-[1.125rem] shrink-0"
                        aria-hidden="true"
                      />
                      {!collapsed && <span className="truncate">{label}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="shrink-0 space-y-1 border-t border-border p-3">
        {!collapsed && (
          <p
            className="truncate px-3 pb-2 text-xs text-muted-foreground"
            title={email}
          >
            Signed in as
            <span className="block truncate font-medium text-foreground">
              {email}
            </span>
          </p>
        )}
        {onToggleCollapse && (
          <button
            type="button"
            onClick={onToggleCollapse}
            title={collapsed ? "Expand menu" : undefined}
            aria-label={collapsed ? "Expand menu" : undefined}
            className={`${itemClass(collapsed)} text-muted-foreground hover:bg-muted hover:text-foreground`}
          >
            {collapsed ? (
              <PanelLeftOpen className="size-[1.125rem]" aria-hidden="true" />
            ) : (
              <>
                <PanelLeftClose
                  className="size-[1.125rem]"
                  aria-hidden="true"
                />
                Collapse menu
              </>
            )}
          </button>
        )}
        <form action={logoutAction}>
          <button
            type="submit"
            title={collapsed ? "Sign out" : undefined}
            aria-label={collapsed ? "Sign out" : undefined}
            className={`${itemClass(collapsed)} text-muted-foreground hover:bg-muted hover:text-foreground`}
          >
            <LogOut className="size-[1.125rem]" aria-hidden="true" />
            {!collapsed && "Sign out"}
          </button>
        </form>
      </div>
    </aside>
  );
}

export function AdminShell({
  email,
  children,
}: {
  email: string;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const collapsed = useSyncExternalStore(
    subscribeCollapsed,
    readCollapsed,
    () => false,
  );
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [mobileOpen]);

  function toggleCollapse() {
    try {
      localStorage.setItem(collapseKey, collapsed ? "0" : "1");
    } catch {
      // Private browsing can block storage; the menu still works for this page.
    }
    window.dispatchEvent(new Event(collapseEvent));
  }

  const current = navGroups
    .flatMap((group) =>
      group.links.map((link) => ({ ...link, group: group.title })),
    )
    .find((link) => isActive(link.href, pathname));

  return (
    <div className="min-h-screen">
      <div
        className={`fixed inset-y-0 left-0 z-30 hidden transition-[width] duration-200 lg:block ${collapsed ? "w-[4.5rem]" : "w-64"}`}
      >
        <Sidebar
          email={email}
          collapsed={collapsed}
          onToggleCollapse={toggleCollapse}
        />
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            aria-label="Close menu"
            className="absolute inset-0 bg-black/50"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-72 max-w-[85vw] shadow-2xl">
            <Sidebar email={email} onClose={() => setMobileOpen(false)} />
          </div>
        </div>
      )}

      <div
        className={`flex min-h-screen flex-col transition-[padding] duration-200 ${collapsed ? "lg:pl-[4.5rem]" : "lg:pl-64"}`}
      >
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-border bg-card/90 px-4 backdrop-blur sm:px-6 lg:px-8">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open menu"
            className="inline-flex size-9 items-center justify-center rounded-lg border border-border text-muted-foreground hover:bg-muted lg:hidden"
          >
            <Menu className="size-4" />
          </button>
          <p className="flex min-w-0 items-center gap-1.5 text-sm">
            <span className="hidden text-muted-foreground sm:inline">
              {current?.group ?? "Content studio"}
            </span>
            {current && (
              <ChevronRight
                className="hidden size-3.5 text-muted-foreground sm:block"
                aria-hidden="true"
              />
            )}
            <span className="truncate font-semibold">{current?.label}</span>
          </p>
          <Link
            href="/"
            target="_blank"
            className="ml-auto inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm font-medium hover:border-primary hover:text-primary"
          >
            View website
            <ExternalLink className="size-3.5" aria-hidden="true" />
            <span className="sr-only">(opens in a new tab)</span>
          </Link>
        </header>
        <div className="flex-1 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <div className="mx-auto max-w-7xl">{children}</div>
        </div>
      </div>
    </div>
  );
}
