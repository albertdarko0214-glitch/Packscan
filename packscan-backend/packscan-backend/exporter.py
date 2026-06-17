import pandas as pd
import os

COLUMNS = [
    "ITEM_NAME", "BARCODE", "MANUFACTURER", "BRAND", "WEIGHT",
    "PACKAGING TYPE", "COUNTRY", "VARIANT", "TYPE",
    "FRAGRANCE_FLAVOR", "PROMOTION", "ADDONS", "TAGLINE"
]


def export_predictions(records: list, output_dir: str = "output"):
    os.makedirs(output_dir, exist_ok=True)

    # Keep only the 13 required columns â€” drop _product_id and duplicates
    seen = set()
    clean = []
    for r in records:
        key = r.get("ITEM_NAME", "") + r.get("BARCODE", "")
        if key not in seen:
            seen.add(key)
            clean.append({col: r.get(col, "") for col in COLUMNS})

    df = pd.DataFrame(clean).fillna("")

    csv_path = os.path.join(output_dir, "predictions.csv")
    df.to_csv(csv_path, index=False, encoding="utf-8")
    print(f"[Exporter] âœ“ CSV saved: {csv_path}")

    xlsx_path = os.path.join(output_dir, "predictions.xlsx")
    with pd.ExcelWriter(xlsx_path, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Predictions")
        ws = writer.sheets["Predictions"]
        for col_idx, col_name in enumerate(df.columns, 1):
            max_len = max(df[col_name].astype(str).map(len).max(), len(col_name)) + 2
            col_letter = ws.cell(row=1, column=col_idx).column_letter
            ws.column_dimensions[col_letter].width = min(max_len, 50)

    print(f"[Exporter] âœ“ Excel saved: {xlsx_path}")
    print(f"[Exporter] Total products exported: {len(clean)}")

    return csv_path, xlsx_path
