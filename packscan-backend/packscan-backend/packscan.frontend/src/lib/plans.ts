export const PLANS = {
  FREE: {
    name: "Free",
    scansPerMonth: 25,
    price: 0,
    priceId: null,
    features: [
      "25 scans / month",
      "10 extractable fields",
      "JSON export",
      "7-day history",
    ],
  },
  STARTER: {
    name: "Starter",
    scansPerMonth: 500,
    price: 29,
    priceId: process.env.STRIPE_PRICE_STARTER,
    features: [
      "500 scans / month",
      "All extractable fields",
      "CSV + JSON export",
      "30-day history",
      "Webhook delivery",
    ],
  },
  PRO: {
    name: "Pro",
    scansPerMonth: 5000,
    price: 99,
    priceId: process.env.STRIPE_PRICE_PRO,
    features: [
      "5,000 scans / month",
      "All extractable fields",
      "All export formats",
      "Unlimited history",
      "Webhook delivery",
      "Human-in-loop verification",
      "Priority support",
    ],
  },
  ENTERPRISE: {
    name: "Enterprise",
    scansPerMonth: Infinity,
    price: null,
    priceId: process.env.STRIPE_PRICE_ENTERPRISE,
    features: [
      "Unlimited scans",
      "Custom schema builder",
      "Dedicated infrastructure",
      "SLA guarantee",
      "SSO / SAML",
      "Custom integrations",
    ],
  },
} as const;

export type PlanKey = keyof typeof PLANS;

export const ALL_FIELDS = [
  { key: "product_name", label: "Product name" },
  { key: "brand", label: "Brand" },
  { key: "category", label: "Category" },
  { key: "price", label: "Price" },
  { key: "weight_volume", label: "Weight / volume" },
  { key: "ingredients", label: "Ingredients" },
  { key: "allergens", label: "Allergens" },
  { key: "barcode", label: "Barcode / SKU" },
  { key: "country_of_origin", label: "Country of origin" },
  { key: "certifications", label: "Certifications" },
  { key: "nutritional_info", label: "Nutritional info" },
  { key: "storage_instructions", label: "Storage instructions" },
  { key: "manufacturer_contact", label: "Manufacturer contact" },
  { key: "shelf_life", label: "Shelf life" },
] as const;
