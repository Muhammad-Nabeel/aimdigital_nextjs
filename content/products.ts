import { z } from "zod";

// Products section (roadmap §15). Feature lists come from the confirmed lists in
// roadmap §5.2: the CRM (Q1) and the travel website (Q2), both confirmed by the
// owner on 13 December 2026. The chatbot is in development: every feature is a
// plan, described as one (roadmap §1, rule 2).
// Accounting is left off until Q11 is answered: the CRM ledger is PKR-only.

export const productSlugs = [
  "travel-crm",
  "travel-websites",
  "travel-chatbot",
] as const;
export type ProductSlug = (typeof productSlugs)[number];

const featureSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  status: z.enum(["available", "in-development"]),
  problems: z.array(z.string()), // ids from content/problems.ts
});

export const productSchema = z.object({
  slug: z.enum(productSlugs),
  name: z.string().min(1),
  title: z.string().min(1), // page <title> and H1
  description: z.string().min(1), // meta description
  status: z.enum(["available", "early-access"]),
  tagline: z.string().min(1), // one-line outcome for the card
  answer: z.string().min(1), // answer-first summary, like services
  icon: z.enum(["users", "globe", "message"]),
  audience: z.array(z.string().min(1)).min(1),
  features: z.array(featureSchema).min(1),
  customisation: z.array(z.string().min(1)),
  delivery: z.string().min(1),
  planIds: z.array(z.string()), // ids from content/pricing.ts
  proof: z.object({
    projectSlugs: z.array(z.string()), // from content/projects.ts
    liveUrl: z.url().nullable(),
    liveLabel: z.string().min(1).nullable(),
  }),
  faqCategory: z.string(),
});
export type Product = z.infer<typeof productSchema>;
export type ProductFeature = z.infer<typeof featureSchema>;

const audience = [
  "Independent travel agencies",
  "Homeworking travel agents",
  "Umrah and Hajj operators",
  "Small tour operators",
];

export const products = z.array(productSchema).parse([
  {
    slug: "travel-crm",
    name: "Travel CRM",
    title: "Travel CRM for UK travel agencies",
    description:
      "A travel agency CRM that keeps every enquiry in one inbox, reminds agents to follow up and shows the profit on every booking. Customised to your agency.",
    status: "available",
    tagline:
      "Every enquiry in one inbox, every follow-up on time, and the profit on every booking.",
    answer:
      "Travel CRM is a hosted system for travel agencies. It keeps leads for flights, hotels, visas, tours, Umrah, Hajj and packages in one inbox, reminds agents to follow up, and works out the profit on every sale. We set it up around your branches, staff and workflow, and customise it to your requirements.",
    icon: "users",
    audience,
    features: [
      {
        title: "One inbox for every enquiry",
        description:
          "Leads for 9 trip types: flight (including multi-city), hotel, visa, tour, Umrah, Hajj, insurance, package and other. Your website's enquiry form can send enquiries straight to the inbox, and admins get a notification.",
        status: "available",
        problems: ["lost-enquiries"],
      },
      {
        title: "Duplicate check by phone number",
        description:
          "The CRM checks each new lead's phone number, so the same customer isn't entered twice. Repeat customers come with their past trips.",
        status: "available",
        problems: ["lost-enquiries", "lead-clashes"],
      },
      {
        title: "Available leads and my leads",
        description:
          "New leads wait in a shared pool. When an agent takes one, it's locked to them, and each agent works from their own list.",
        status: "available",
        problems: ["lead-clashes", "no-follow-up"],
      },
      {
        title: "Assignment rules and follow-up reminders",
        description:
          "Leads are assigned by your rules, agents are reminded when a follow-up is due, and every remark is kept in the lead's history.",
        status: "available",
        problems: ["no-follow-up"],
      },
      {
        title: "Sales with profit worked out for you",
        description:
          "Record tickets, visas, hotels, tours, Umrah, Hajj, insurance and packages, with PNR, airline, sector and taxes. Profit is calculated automatically.",
        status: "available",
        problems: ["unknown-profit"],
      },
      {
        title: "Profit and sales reports",
        description:
          "About 20 reports, including a sales graph, staff and customer profit, departures and tickets.",
        status: "available",
        problems: ["unknown-profit", "branch-visibility"],
      },
      {
        title: "Receipts approved by a second admin",
        description:
          "A receipt counts only after a second admin approves it. Customers can check a receipt through a link, and you can issue refunds and printable invoices.",
        status: "available",
        problems: ["cash-control"],
      },
      {
        title: "User roles, edit log and audit trail",
        description:
          "Decide what each role can do. Every edit is logged, and an activity trail shows who did what and when.",
        status: "available",
        problems: ["cash-control"],
      },
      {
        title: "Multiple branches",
        description:
          "Each user belongs to one branch, and staff who aren't admins see only their own branch's records. Admins see every branch.",
        status: "available",
        problems: ["branch-visibility"],
      },
      {
        title: "Import from your previous system",
        description:
          "Bring your existing customers and records across, so you don't start from an empty system.",
        status: "available",
        problems: ["data-migration"],
      },
      {
        title: "Customised to how you work",
        description:
          "We set the CRM up around your branches, staff and workflow, and build changes to your requirements.",
        status: "available",
        problems: ["software-doesnt-fit"],
      },
    ],
    customisation: [
      "Set up around your branches, staff and user roles",
      "Changes to forms, workflows and reports, built to your requirements",
      "Your existing data imported during setup",
      "Custom work is scoped in a discovery call and quoted separately",
    ],
    delivery:
      "Hosted by us. Each agency has its own company account, with its own users and branches, and your team signs in from any browser.",
    planIds: ["crm-starter", "crm-growth", "agency-bundle", "customisation"],
    proof: { projectSlugs: [], liveUrl: null, liveLabel: null },
    faqCategory: "Travel",
  },
  {
    slug: "travel-websites",
    name: "Travel Website",
    title: "Travel agency websites with online booking",
    description:
      "Your agency's own travel website, with flight search, Umrah and tour packages, visas, customer accounts and an admin panel. Hosted and maintained for you.",
    status: "available",
    tagline:
      "Your own branded booking website, so customers can search and enquire online.",
    answer:
      "Travel Website gives your agency its own branded booking and enquiry website. Customers can search flights, browse Umrah and tour packages, apply for visas and manage their bookings in an account. You run it from an admin panel, and we host, maintain and customise it to your requirements.",
    icon: "globe",
    audience,
    features: [
      {
        title: "Flight search through Sabre",
        description:
          "Customers search flights, add passenger details and check out. If live search is switched off, the site shows a fare request form instead.",
        status: "available",
        problems: ["brochure-website"],
      },
      {
        title: "Umrah, tours, visas and insurance",
        description:
          "Umrah and tour packages, visas, visa consultancy, travel insurance, transport booking, destinations, activities and a blog.",
        status: "available",
        problems: ["brochure-website"],
      },
      {
        title: "Customer accounts",
        description:
          "Customers sign up, or sign in with Google, and follow their bookings from a dashboard.",
        status: "available",
        problems: ["brochure-website"],
      },
      {
        title: "An admin panel you control",
        description:
          "More than 20 sections, including bookings with status history, packages, SEO, media, reviews and settings.",
        status: "available",
        problems: ["brochure-website"],
      },
      {
        title: "Enquiries sent to your CRM",
        description:
          "The website's enquiry form can send enquiries straight to the Travel CRM inbox.",
        status: "available",
        problems: ["lost-enquiries"],
      },
      {
        title: "Pay in cash or at your branch",
        description: "Customers can pay by cash on delivery or at your branch.",
        status: "available",
        problems: [],
      },
      {
        title: "Spam protection, email and analytics",
        description:
          "Spam protection on forms, email through your own mail server, Google Analytics and Google Tag Manager.",
        status: "available",
        problems: [],
      },
      {
        title: "Customised to your brand and services",
        description:
          "We set the website up with your branding and the services you sell, and build changes to your requirements.",
        status: "available",
        problems: ["software-doesnt-fit"],
      },
      {
        title: "Online card payments",
        description:
          "Card payments through providers such as Stripe and PayPal are planned. They are not live yet.",
        status: "in-development",
        problems: [],
      },
      {
        title: "Website bookings sent to the CRM",
        description:
          "Sending full website bookings to the Travel CRM is planned. It is not built yet.",
        status: "in-development",
        problems: [],
      },
    ],
    customisation: [
      "Your branding, domain and content",
      "The services you sell, from flights to Umrah packages",
      "Changes to pages and booking flows, built to your requirements",
      "Custom work is scoped in a discovery call and quoted separately",
    ],
    delivery:
      "Each agency gets its own separate website, hosted and maintained by us.",
    planIds: ["travel-website", "agency-bundle", "customisation"],
    proof: {
      projectSlugs: ["faremakers-travel-website"],
      liveUrl: "https://easytrip.com.pk",
      liveLabel: "EasyTrip",
    },
    faqCategory: "Travel",
  },
  {
    slug: "travel-chatbot",
    name: "Travel Chatbot",
    title: "WhatsApp, Instagram & Facebook chatbot for travel agencies",
    description:
      "In development: a WhatsApp, Instagram and Facebook chatbot for travel agencies. Join early access and tell us which enquiries you'd want automated.",
    status: "early-access",
    tagline:
      "In development. Join early access and help decide what it does first.",
    answer:
      "Travel Chatbot is in development and is not available yet. We are building a chatbot for WhatsApp, Instagram and Facebook that will help travel agencies reply to enquiries. Agencies who join early access tell us which enquiries they would want automated, and that feedback shapes what we build first.",
    icon: "message",
    audience,
    features: [
      {
        title: "WhatsApp enquiries",
        description:
          "We plan for it to reply to common WhatsApp enquiries, so fewer messages wait until the morning.",
        status: "in-development",
        problems: ["after-hours-messages"],
      },
      {
        title: "Instagram and Facebook messages",
        description:
          "The same help is planned for enquiries that arrive through Instagram and Facebook.",
        status: "in-development",
        problems: ["after-hours-messages"],
      },
    ],
    customisation: [
      "Tell us which enquiries you'd want automated",
      "Early-access agencies help decide what the chatbot does first",
    ],
    delivery: "Not available yet. Early-access agencies help shape it.",
    planIds: ["chatbot"],
    proof: { projectSlugs: [], liveUrl: null, liveLabel: null },
    faqCategory: "Travel",
  },
]);

export function getProduct(slug: string) {
  return products.find((product) => product.slug === slug);
}
