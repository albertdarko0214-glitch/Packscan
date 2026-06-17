import os
import json
import re
import time
import google.generativeai as genai
from PIL import Image
from dotenv import load_dotenv

load_dotenv()

genai.configure(api_key=os.getenv("GEMINI_API_KEY"))
model = genai.GenerativeModel("gemini-1.5-pro")

SYSTEM_INSTRUCTION = "You are a product data extractor. Return only JSON, no extra text, no markdown, no backticks."

EXTRACTION_PROMPT = """
Look at these product images and fill in all 13 fields below.
Use UPPERCASE for all string values.
Leave a field as empty string "" if not clearly visible on the packaging.
Do not guess. Do not invent values.

Rules:
- BARCODE: digits only, no spaces or dashes (e.g. "6033000303264")
- WEIGHT: exact format as printed (e.g. "250G", "1.5 KG", "500 ML", "1L")
- PACKAGING_TYPE: one of TUB, GLASS JAR, SACHET, BOTTLE, PLASTIC BOTTLE, CAN, BOX, TIN, TETRA PAK, PLASTIC BAG, POUCH
- COUNTRY: country name only (e.g. "GHANA", "CHINA", "NIGERIA")
- VARIANT: only if explicitly stated (e.g. "ORIGINAL", "LOW FAT"). Empty if not applicable.
- FRAGRANCE_FLAVOR: flavor or fragrance if shown (e.g. "STRAWBERRY", "LEMON"). Empty if not applicable.
- PROMOTION: on-pack promo text only (e.g. "50% OFF", "BUY NOW GHS33"). Empty if none.
- ADDONS: extra pack contents (e.g. "SPOON INCLUDED"). Empty if none.
- TAGLINE: short brand tagline if visible. Empty if none.

Return exactly this JSON and nothing else:
{
  "ITEM_NAME": "",
  "BARCODE": "",
  "MANUFACTURER": "",
  "BRAND": "",
  "WEIGHT": "",
  "PACKAGING_TYPE": "",
  "COUNTRY": "",
  "VARIANT": "",
  "TYPE": "",
  "FRAGRANCE_FLAVOR": "",
  "PROMOTION": "",
  "ADDONS": "",
  "TAGLINE": ""
}
"""

EMPTY_RECORD = {
    "ITEM_NAME": "", "BARCODE": "", "MANUFACTURER": "", "BRAND": "",
    "WEIGHT": "", "PACKAGING_TYPE": "", "COUNTRY": "", "VARIANT": "",
    "TYPE": "", "FRAGRANCE_FLAVOR": "", "PROMOTION": "", "ADDONS": "", "TAGLINE": ""
}


def load_images(image_paths: list[str]) -> list:
    """Load PIL images, skip unreadable ones."""
    images = []
    for path in image_paths:
        try:
            img = Image.open(path)
            img.verify()
            img = Image.open(path)  # reopen after verify
            images.append(img)
        except Exception as e:
            print(f"[Extractor] Skipping unreadable image {path}: {e}")
    return images


def extract_product_data(image_paths: list[str], product_id: str = "") -> dict:
    """
    Send all images for one product to Gemini and extract 13 IMDB fields.

    Args:
        image_paths: list of local file paths for this product's images
        product_id: used for logging only

    Returns:
        dict with 13 IMDB fields
    """
    images = load_images(image_paths)
    if not images:
        print(f"[Extractor] No valid images for {product_id}. Returning empty record.")
        return dict(EMPTY_RECORD)

    contents = images + [EXTRACTION_PROMPT]

    for attempt in range(3):
        try:
            response = model.generate_content(
                contents,
                generation_config=genai.types.GenerationConfig(
                    temperature=0.1,
                    max_output_tokens=1024,
                )
            )
            raw = response.text.strip()
            raw = re.sub(r"```json|```", "", raw).strip()

            result = json.loads(raw)

            # Ensure all 13 keys exist
            for key in EMPTY_RECORD:
                if key not in result:
                    result[key] = ""
                else:
                    result[key] = str(result[key]).strip().upper()

            print(f"[Extractor] ✓ {product_id} — {result.get('BRAND', '?')} {result.get('ITEM_NAME', '?')[:40]}")
            return result

        except json.JSONDecodeError as e:
            print(f"[Extractor] JSON parse error for {product_id} (attempt {attempt+1}): {e}")
            print(f"[Extractor] Raw response: {raw[:200]}")
        except Exception as e:
            print(f"[Extractor] API error for {product_id} (attempt {attempt+1}): {e}")
            time.sleep(2 ** attempt)  # exponential backoff

    print(f"[Extractor] All attempts failed for {product_id}. Returning empty record.")
    return dict(EMPTY_RECORD)
