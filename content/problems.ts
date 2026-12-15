import { z } from "zod";
import { productSlugs } from "@/content/products";

// Problems we solve (roadmap §15.2, PB1–PB10). DRAFT: the owner confirms the
// list and the homepage picks in Q14 before it goes live. Each solution names
// only features confirmed in roadmap §5.2; the chatbot is early access.

export const segments = ["uk-travel-agents", "umrah-agencies"] as const;

export const problemSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  problem: z.string().min(1), // in the agency's words
  detail: z.string().min(1),
  solution: z.string().min(1), // confirmed features only
  products: z.array(z.enum(productSlugs)).min(1),
  status: z.enum(["available", "early-access"]),
  segments: z.array(z.enum(segments)),
  homepage: z.boolean().default(false),
});
export type Problem = z.infer<typeof problemSchema>;

export const problems = z.array(problemSchema).parse([
  {
    // PB1. WhatsApp, Instagram and Facebook capture is early access (PB10).
    id: "lost-enquiries",
    problem:
      "Enquiries come in by WhatsApp, phone, email and the website, and some get lost.",
    detail:
      "When enquiries are spread across phones and inboxes, nobody can see them all, and customers book elsewhere.",
    solution:
      "Every lead goes into one CRM inbox, with a duplicate check by phone number. Your website's enquiry form can send enquiries straight to the inbox, and admins get a notification.",
    products: ["travel-crm"],
    status: "available",
    segments: ["uk-travel-agents", "umrah-agencies"],
    homepage: true,
  },
  {
    // PB2
    id: "no-follow-up",
    problem: "Leads go cold because nobody follows up.",
    detail:
      "A quote sent without a follow-up is often a booking lost to a faster agency.",
    solution:
      "Assignment rules, follow-up reminders, a history of remarks and a “my leads” list for each agent.",
    products: ["travel-crm"],
    status: "available",
    segments: ["uk-travel-agents", "umrah-agencies"],
    homepage: true,
  },
  {
    // PB3. The owner confirms the per-agent lead limit before we claim it.
    id: "lead-clashes",
    problem: "Two agents chase the same customer, or leads sit untouched.",
    detail: "Without clear ownership, customers get two calls, or none at all.",
    solution:
      "A pool of available leads. When an agent takes a lead, it's locked to them and no one else can take it. The duplicate check stops the same customer being entered twice.",
    products: ["travel-crm"],
    status: "available",
    segments: ["uk-travel-agents"],
    homepage: false,
  },
  {
    // PB4
    id: "unknown-profit",
    problem: "We don't know which bookings or staff make money.",
    detail:
      "Turnover looks healthy, but without the margin on each booking you can't see what's worth selling.",
    solution:
      "Each sale records the PNR, airline, sector and taxes, and profit is calculated automatically. Staff and customer profit reports, and a sales graph.",
    products: ["travel-crm"],
    status: "available",
    segments: ["uk-travel-agents", "umrah-agencies"],
    homepage: true,
  },
  {
    // PB5
    id: "cash-control",
    problem: "Cash and receipts are hard to control.",
    detail:
      "When anyone can record a payment, mistakes and missing money are hard to trace.",
    solution:
      "A receipt counts only after a second admin approves it. Customers can check a receipt through a link. An edit log and an activity audit trail.",
    products: ["travel-crm"],
    status: "available",
    segments: ["uk-travel-agents"],
    homepage: false,
  },
  {
    // PB6
    id: "branch-visibility",
    problem: "We have several branches but no single view.",
    detail:
      "Each branch keeps its own records, so comparing them takes a day of spreadsheets.",
    solution:
      "Each user belongs to one branch, and staff who aren't admins see only their own branch's records. Admins see every branch and its reports.",
    products: ["travel-crm"],
    status: "available",
    segments: ["uk-travel-agents"],
    homepage: false,
  },
  {
    // PB7. Card payments and hotel search are not live yet (roadmap §5.2).
    id: "brochure-website",
    problem:
      "Customers can't search or book online. Our website is just a brochure.",
    detail:
      "Customers expect to search and enquire online. A brochure site sends them to someone who lets them.",
    solution:
      "Your agency's own travel website, with flight search (Sabre), Umrah and tour packages, visas, insurance, customer accounts and an admin panel.",
    products: ["travel-websites"],
    status: "available",
    segments: ["uk-travel-agents", "umrah-agencies"],
    homepage: false,
  },
  {
    // PB8
    id: "software-doesnt-fit",
    problem: "Off-the-shelf software doesn't fit how we work.",
    detail:
      "Fixed software makes your team change how they work, or work around it in spreadsheets.",
    solution:
      "We customise the CRM and the website to your agency's workflow. Custom work is quoted after discovery.",
    products: ["travel-crm", "travel-websites"],
    status: "available",
    segments: ["uk-travel-agents", "umrah-agencies"],
    homepage: true,
  },
  {
    // PB9
    id: "data-migration",
    problem: "Switching systems means losing our data.",
    detail:
      "Years of customers and bookings are the reason many agencies never switch.",
    solution: "The CRM imports data from your previous system.",
    products: ["travel-crm"],
    status: "available",
    segments: ["uk-travel-agents"],
    homepage: false,
  },
  {
    // PB10. Early access: never describe it in the present tense.
    id: "after-hours-messages",
    problem: "We miss WhatsApp and Instagram enquiries after hours.",
    detail:
      "Messages that arrive after closing wait until the morning, and some customers don't.",
    solution:
      "We're building a WhatsApp, Instagram and Facebook chatbot. It isn't available yet: early-access agencies help decide what it does first.",
    products: ["travel-chatbot"],
    status: "early-access",
    segments: ["uk-travel-agents", "umrah-agencies"],
    homepage: false,
  },
]);
