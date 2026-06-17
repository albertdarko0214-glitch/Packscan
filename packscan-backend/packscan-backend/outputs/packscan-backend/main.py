import os
import time
from dotenv import load_dotenv

from drive import download_all_images
from grouper import group_images_by_product
from extractor import extract_product_data
from validator import validate_record
from exporter import export_predictions

load_dotenv()


def run_pipeline():
    print("\n" + "="*60)
    print("  PACKSCAN AI — IMDB Extraction Pipeline")
    print("="*60 + "\n")

    # ── Step 1: Download all images from Google Drive ──────────
    print("[Step 1] Downloading images from Google Drive...")
    images = download_all_images(dest_dir="images")
    print(f"         {len(images)} images downloaded.\n")

    # ── Step 2: Group images by product ───────────────────────
    print("[Step 2] Grouping images by product...")
    groups = group_images_by_product(images)
    print(f"         {len(groups)} product groups found.\n")

    # ── Step 3: Extract IMDB fields for each product ──────────
    print("[Step 3] Extracting IMDB data via Gemini Vision...")
    records = []
    total = len(groups)

    for idx, (product_id, img_list) in enumerate(groups.items(), 1):
        print(f"\n  [{idx}/{total}] Product ID: {product_id} ({len(img_list)} images)")
        image_paths = [img["path"] for img in img_list]

        raw_record = extract_product_data(image_paths, product_id=product_id)

        # ── Step 4: Validate and normalise ──────────────────
        clean_record = validate_record(raw_record)
        clean_record["_product_id"] = product_id  # optional tracking column
        records.append(clean_record)

        # Rate limit: pause briefly between products
        if idx < total:
            time.sleep(1)

    print(f"\n[Step 3+4] Extraction complete. {len(records)} records processed.\n")

    # ── Step 5: Export to CSV and Excel ───────────────────────
    print("[Step 5] Exporting predictions...")
    csv_path, xlsx_path = export_predictions(records, output_dir="output")

    print("\n" + "="*60)
    print("  PIPELINE COMPLETE")
    print(f"  CSV  → {csv_path}")
    print(f"  Excel → {xlsx_path}")
    print("="*60 + "\n")


if __name__ == "__main__":
    run_pipeline()
