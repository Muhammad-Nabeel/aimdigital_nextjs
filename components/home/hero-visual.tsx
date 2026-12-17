import { BellRing, PoundSterling, ShieldCheck } from "lucide-react";

// The homepage hero's picture when no CRM screenshot is set in /admin/settings.
// It shows only Travel CRM features marked "available" in content/products.ts:
// lead ownership and the available pool, follow-up reminders, the duplicate
// check by phone number and automatic profit. Sample data, labelled as such.
const leads = [
  {
    trip: "Umrah · 4 adults · March",
    owner: "Sara",
    status: "Follow-up 3:00 pm",
    tone: "amber",
  },
  {
    trip: "LHR → LHE return · 2 adults",
    owner: "Bilal",
    status: "Quote sent",
    tone: "blue",
  },
  {
    trip: "Dubai package · family of 5",
    owner: null,
    status: "Available to take",
    tone: "muted",
  },
  {
    trip: "Istanbul city break · 2 adults",
    owner: "Amina",
    status: "Booked",
    tone: "green",
  },
] as const;
const tones = {
  amber: "bg-amber-500/15 text-amber-700 dark:text-amber-300",
  blue: "bg-primary/10 text-primary",
  muted: "bg-muted text-muted-foreground",
  green: "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300",
};
const stats = [
  { label: "New today", value: "12" },
  { label: "Follow-ups due", value: "5" },
  { label: "Profit this month", value: "£8,420" },
];

export function HeroVisual() {
  return (
    <div
      role="img"
      aria-label="Illustration of the Travel CRM with sample data: today's leads with an owner and status for each, a follow-up reminder, a duplicate enquiry stopped by the phone number check, and booking profit worked out automatically."
      className="relative px-3 pt-20 sm:px-8"
    >
      <div className="orb-glow absolute inset-8 rounded-full" />
      <div aria-hidden="true" className="relative">
        <div className="overflow-hidden rounded-2xl border border-border bg-card shadow-2xl shadow-primary/10">
          <div className="flex items-center gap-1.5 border-b border-border px-4 py-3">
            <span className="size-2 rounded-full bg-primary" />
            <span className="size-2 rounded-full bg-border" />
            <span className="size-2 rounded-full bg-border" />
            <span className="ml-3 font-mono text-[10px] uppercase tracking-widest text-muted-foreground">
              Travel CRM · Today
            </span>
          </div>
          <div className="grid grid-cols-3 divide-x divide-border border-b border-border">
            {stats.map((stat) => (
              <div key={stat.label} className="px-4 py-3">
                <p className="text-[11px] text-muted-foreground">
                  {stat.label}
                </p>
                <p className="mt-0.5 text-lg font-semibold tracking-tight">
                  {stat.value}
                </p>
              </div>
            ))}
          </div>
          <ul className="divide-y divide-border">
            {leads.map((lead) => (
              <li
                key={lead.trip}
                className="flex items-center gap-3 px-4 py-3 text-sm"
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-full text-xs font-semibold ${lead.owner ? "bg-primary/10 text-primary" : "border border-dashed border-border text-muted-foreground"}`}
                >
                  {lead.owner ? lead.owner[0] : "?"}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">
                    {lead.trip}
                  </span>
                  <span className="block text-xs text-muted-foreground">
                    {lead.owner ? `${lead.owner}'s lead` : "In the lead pool"}
                  </span>
                </span>
                <span
                  className={`flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold ${tones[lead.tone]}`}
                >
                  {lead.tone === "amber" && <BellRing className="size-3" />}
                  {lead.status}
                </span>
              </li>
            ))}
          </ul>
          <p className="border-t border-border px-4 py-3 text-right text-xs font-semibold text-primary">
            All leads →
          </p>
        </div>
        <div className="absolute -top-[4.75rem] right-0 w-56 sm:-top-14 rounded-xl border border-border bg-background p-3 shadow-xl motion-safe:animate-[hero-float_6s_ease-in-out_infinite] sm:-right-6">
          <p className="flex items-center gap-2 text-xs font-semibold">
            <ShieldCheck className="size-4 text-emerald-600 dark:text-emerald-400" />
            Duplicate stopped
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            +44 7700 900123 is already Amina&apos;s lead.
          </p>
        </div>
        <div className="absolute -bottom-12 left-0 w-56 rounded-xl border border-border bg-background p-3 shadow-xl motion-safe:animate-[hero-float_6s_ease-in-out_3s_infinite] sm:-left-6">
          <p className="flex items-center gap-2 text-xs font-semibold">
            <PoundSterling className="size-4 text-primary" />
            Profit worked out for you
          </p>
          <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
            PNR 6XK2QL · LHR–LHE ·{" "}
            <span className="font-semibold text-foreground">£186.40</span>
          </p>
        </div>
      </div>
      <p
        aria-hidden="true"
        className="relative mt-16 text-center text-[11px] text-muted-foreground"
      >
        Illustration with sample data
      </p>
    </div>
  );
}
