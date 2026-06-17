import pandas as pd
import os

COLUMNS = [
    "ITEM_NAME", "BARCODE", "MANUFACTURER", "BRAND", "WEIGHT",
    "PACKAGING_TYPE", "COUNTRY", "VARIANT", "TYPE",
    "FRAGRANCE_FLAVOR", "PROMOTION", "ADDONS", "TAGLINE"
]


def export_predictions(records: list[dict], output_dir: str = "output"):
    """
    Export extracted product records to predictions.csv and predictions.xlsx

    Args:
        records: list of dicts, each with 13 IMDB fields
        output_dir: folder to save output files
    """
    os.makedirs(output_dir, exist_ok=True)

    # Build dataframe with exact column order
    df = pd.DataFrame(records)

    # Ensure all required columns exist
    for col in COLUMNS:
        if col not in df.columns:
            df[col] = ""

    # Keep only the 13 required columns in correct order
    df = df[COLUMNS]

    # Fill NaN with empty string
    df = df.fillna("")

    # Export CSV
    csv_path = os.path.join(output_dir, "predictions.csv")
    df.to_csv(csv_path, index=False, encoding="utf-8")
    print(f"[Exporter] ✓ CSV saved: {csv_path}")

    # Export Excel
    xlsx_path = os.path.join(output_dir, "predictions.xlsx")
    with pd.ExcelWriter(xlsx_path, engine="openpyxl") as writer:
        df.to_excel(writer, index=False, sheet_name="Predictions")

        # Auto-fit column widths
        worksheet = writer.sheets["Predictions"]
        for col_idx, col_name in enumerate(df.columns, 1):
            max_len = max(
                df[col_name].astype(str).map(len).max(),
                len(col_name)
            ) + 2
            col_letter = worksheet.cell(row=1, column=col_idx).column_letter
            worksheet.column_dimensions[col_letter].width = min(max_len, 50)

    print(f"[Exporter] ✓ Excel saved: {xlsx_path}")
    print(f"[Exporter] Total products exported: {len(df)}")

    return csv_path, xlsx_path
