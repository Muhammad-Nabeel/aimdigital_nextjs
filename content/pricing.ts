import { z } from "zod";

// Plans (roadmap §6). Every price stays null until the owner supplies it (Q5):
// null shows "Price on request". Never ship invented numbers. GBP only for the
// UK launch; VAT wording waits on Q5.

const price = z.number().positive().nullable();

export const planSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(1),
  product: z.enum(["crm", "website", "bundle", "chatbot", "custom"]),
  status: z.enum(["available", "early-access"]),
  recommended: z.boolean().default(false),
  setupFeeGBP: price,
  monthlyGBP: price,
  annualGBP: price,
  includes: z.array(z.string().min(1)).min(1),
});
export type Plan = z.infer<typeof planSchema>;

export const plans = z.array(planSchema).parse([
  {
    id: "crm-starter",
    name: "CRM Starter",
    product: "crm",
    status: "available",
    setupFeeGBP: null,
    monthlyGBP: null,
    annualGBP: null,
    includes: ["Travel CRM", "Email support"],
  },
  {
    id: "crm-growth",
    name: "CRM Growth",
    product: "crm",
    status: "available",
    setupFeeGBP: null,
    monthlyGBP: null,
    annualGBP: null,
    includes: ["Travel CRM", "Onboarding and training", "Priority support"],
  },
  {
    id: "travel-website",
    name: "Travel Website",
    product: "website",
    status: "available",
    setupFeeGBP: null,
    monthlyGBP: null,
    annualGBP: null,
    includes: ["Website build", "Hosting and care"],
  },
  {
    id: "agency-bundle",
    name: "Agency Bundle",
    product: "bundle",
    status: "available",
    recommended: true,
    setupFeeGBP: null,
    monthlyGBP: null,
    annualGBP: null,
    includes: [
      "CRM Growth and Travel Website together",
      "One team supports both",
    ],
  },
  {
    id: "chatbot",
    name: "Chatbot early access",
    product: "chatbot",
    status: "early-access",
    setupFeeGBP: null,
    monthlyGBP: null,
    annualGBP: null,
    includes: ["Help shape the chatbot before it launches"],
  },
  {
    id: "customisation",
    name: "Customisation",
    product: "custom",
    status: "available",
    setupFeeGBP: null,
    monthlyGBP: null,
    annualGBP: null,
    includes: ["Features built to your requirements, quoted after discovery"],
  },
]);

const gbp = new Intl.NumberFormat("en-GB", {
  style: "currency",
  currency: "GBP",
  maximumFractionDigits: 0,
});

// The headline price for a plan, or the honest fallback when it isn't set.
export function planPriceLabel(plan: Plan) {
  if (plan.product === "custom") return "Quoted after discovery";
  if (plan.status === "early-access") return "Early-access terms on request";
  if (plan.monthlyGBP === null) return "Price on request";
  return `${gbp.format(plan.monthlyGBP)}/month`;
}
