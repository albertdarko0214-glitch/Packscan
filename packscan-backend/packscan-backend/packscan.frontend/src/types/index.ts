export interface ScanResult {
  product_name?: string | null;
  brand?: string | null;
  category?: string | null;
  price?: string | null;
  weight_volume?: string | null;
  ingredients?: string | string[] | null;
  allergens?: string | string[] | null;
  barcode?: string | null;
  country_of_origin?: string | null;
  certifications?: string | string[] | null;
  nutritional_info?: Record<string, string> | null;
  storage_instructions?: string | null;
  manufacturer_contact?: string | null;
  shelf_life?: string | null;
  confidence: number;
  notes?: string;
  [key: string]: unknown;
}

export const SCAN_FIELDS = [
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
  { key: "storage_instructions", label: "Storage" },
  { key: "manufacturer_contact", label: "Manufacturer" },
  { key: "shelf_life", label: "Shelf life" },
] as const;

export type ScanField = typeof SCAN_FIELDS[number]["key"];
