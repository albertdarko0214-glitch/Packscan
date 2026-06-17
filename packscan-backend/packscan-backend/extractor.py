import json
import re
import time
import base64
import os
from dotenv import load_dotenv
from openai import OpenAI

load_dotenv()

from openai import OpenAI

client = OpenAI(
    api_key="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",  # ← Hardcoded or missing
    base_url="https://openrouter.ai/api/v1"
)

EXTRACTION_PROMPT = """Look at this product image and fill in all 13 fields below.
Use UPPERCASE. Leave a field as empty string if not clearly visible. Do not guess.
Rules:
- BRAND: read from the product packaging only. Ignore any text tags or labels at the bottom of the image — those are image identifiers not product information.
- ITEM_NAME: construct from BRAND + product description + WEIGHT + PACKAGING TYPE. Do not use image tags or file names.
- BARCODE: read every digit carefully from the barcode strip. Must be 8-14 digits. No spaces or dashes. If not visible leave empty.
- WEIGHT: exact format as printed (e.g. 250G, 1.5 KG, 500 ML)
- PACKAGING TYPE: TUB, GLASS JAR, SACHET, BOTTLE, PLASTIC BOTTLE, CAN, BOX, TIN, TETRA PAK, PLASTIC BAG, POUCH
- COUNTRY: country name only (e.g. GHANA, CHINA)
- TYPE: single short word only - POWDER, MARGARINE, SOAP, JUICE, DETERGENT, BUTTER, MAYONNAISE, DRINK, TEA, CEREAL, PASTE
- MANUFACTURER: look for small print saying Manufactured by or Produced by or Distributed by
- FRAGRANCE_FLAVOR: use exact short form - GINGER & GARLIC not GINGER AND GARLIC, MULTI FRUIT not MULTIFRUTA
- VARIANT: only if explicitly stated. Empty if not applicable.
- PROMOTION: on-pack promo text only. Empty if none.
- ADDONS: extra pack contents. Empty if none.
- TAGLINE: short brand tagline if visible. Empty if none.
Return exactly this JSON and nothing else:
{"ITEM_NAME":"","BARCODE":"","MANUFACTURER":"","BRAND":"","WEIGHT":"","PACKAGING TYPE":"","COUNTRY":"","VARIANT":"","TYPE":"","FRAGRANCE_FLAVOR":"","PROMOTION":"","ADDONS":"","TAGLINE":""}"""

EMPTY_RECORD = {
    "ITEM_NAME": "", "BARCODE": "", "MANUFACTURER": "", "BRAND": "",
    "WEIGHT": "", "PACKAGING TYPE": "", "COUNTRY": "", "VARIANT": "",
    "TYPE": "", "FRAGRANCE_FLAVOR": "", "PROMOTION": "", "ADDONS": "", "TAGLINE": ""
}



def encode_image(path: str) -> str:
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")


def extract_product_data(image_paths: list, product_id: str = "") -> dict:
    merged = dict(EMPTY_RECORD)

    for path in image_paths:
        try:
            b64 = encode_image(path)
            content = [
                {"type": "image_url", "image_url": {"url": f"data:image/jpeg;base64,{b64}"}},
                {"type": "text", "text": EXTRACTION_PROMPT}
            ]
            response = client.chat.completions.create(
                model="meta-llama/llama-3.2-11b-vision-instruct",
                messages=[{"role": "user", "content": content}],
                max_tokens=1000,
                temperature=0.1
            )
            raw = response.choices[0].message.content.strip()
            raw = re.sub(r"```json|```", "", raw).strip()
            if not raw:
                continue
            result = json.loads(raw)
            for key in EMPTY_RECORD:
                if not merged.get(key) and result.get(key):
                    merged[key] = str(result[key]).strip().upper()
            time.sleep(2)
        except Exception as e:
            print(f"[Extractor] Error on {path}: {e}")
            continue

    if merged.get("BRAND"):
        print(f"[Extractor] OK {product_id} - {merged.get('BRAND')} | {merged.get('ITEM_NAME','')[:40]}")
    else:
        print(f"[Extractor] Empty result for {product_id}")

    return merged
