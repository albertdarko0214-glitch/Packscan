import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2024-06-20",
});

export const PLANS = {
  FREE: {
    name: "Free",
    scansPerMonth: 50,
    priceId: null,
    price: 0,
    features: ["50 scans/month", "JSON export", "7-day history", "Email support"],
  },
  STARTER: {
    name: "Starter",
    scansPerMonth: 1000,
    priceId: process.env.STRIPE_PRICE_STARTER,
    price: 29,
    features: ["1,000 scans/month", "JSON + CSV export", "90-day history", "Webhook delivery", "Priority support"],
  },
  PRO: {
    name: "Pro",
    scansPerMonth: 10000,
    priceId: process.env.STRIPE_PRICE_PRO,
    price: 99,
    features: ["10,000 scans/month", "All export formats", "Unlimited history", "Custom schema builder", "Human-in-the-loop review", "SLA 99.9%"],
  },
  ENTERPRISE: {
    name: "Enterprise",
    scansPerMonth: Infinity,
    priceId: process.env.STRIPE_PRICE_ENTERPRISE,
    price: null,
    features: ["Unlimited scans", "Dedicated infrastructure", "On-premise option", "Custom SLA", "Account manager", "SSO / SAML"],
  },
} as const;

export type PlanKey = keyof typeof PLANS;
