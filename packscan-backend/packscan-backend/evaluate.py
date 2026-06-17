"""
PackScan AI — Accuracy Evaluator
Compares predictions.xlsx against ground_truth.xlsx and prints a full report.

Usage:
    python evaluate.py
    python evaluate.py --predictions output/predictions.xlsx --ground_truth ground_truth.xlsx
"""

import argparse
import pandas as pd
from pathlib import Path

FIELDS = [
    "ITEM_NAME", "BARCODE", "MANUFACTURER", "BRAND",
    "WEIGHT", "PACKAGING_TYPE", "COUNTRY", "VARIANT",
    "TYPE", "FRAGRANCE_FLAVOR", "PROMOTION", "ADDONS", "TAGLINE"
]

EXACT_FIELDS = {"BARCODE", "WEIGHT"}

def normalise(val) -> str:
    if pd.isna(val):
        return ""
    return str(val).strip().upper()

def is_match(pred: str, truth: str, field: str) -> bool:
    pred = normalise(pred)
    truth = normalise(truth)
    if not truth:
        return True
    if field in EXACT_FIELDS:
        return pred == truth
    return truth in pred or pred in truth

def evaluate(predictions_path: str, ground_truth_path: str):
    print("\n" + "="*60)
    print("  PACKSCAN AI — ACCURACY REPORT")
    print("="*60)

    pred_df = pd.read_excel(predictions_path)
    truth_df = pd.read_excel(ground_truth_path)

    pred_df.columns = [c.strip().upper().replace(" ", "_") for c in pred_df.columns]
    truth_df.columns = [c.strip().upper().replace(" ", "_") for c in truth_df.columns]

    if "PRODUCT_ID" in pred_df.columns and "PRODUCT_ID" in truth_df.columns:
        merged = truth_df.merge(pred_df, on="PRODUCT_ID", suffixes=("_truth", "_pred"))
    else:
        print("No PRODUCT_ID column — comparing row by row.")
        n = min(len(pred_df), len(truth_df))
        pred_df = pred_df.head(n).reset_index(drop=True)
        truth_df = truth_df.head(n).reset_index(drop=True)
        merged = pd.concat([
            truth_df.add_suffix("_truth"),
            pred_df.add_suffix("_pred")
        ], axis=1)

    total_products = len(merged)
    print(f"\nProducts compared: {total_products}\n")

    field_scores = {}

    for field in FIELDS:
        truth_col = f"{field}_truth" if f"{field}_truth" in merged.columns else field
        pred_col  = f"{field}_pred"  if f"{field}_pred"  in merged.columns else field

        if truth_col not in merged.columns or pred_col not in merged.columns:
            print(f"  {field:<20} — column missing, skipping")
            continue

        correct = 0
        results = []
        for _, row in merged.iterrows():
            match = is_match(row[pred_col], row[truth_col], field)
            correct += int(match)
            results.append({
                "truth": normalise(row[truth_col]),
                "pred":  normalise(row[pred_col]),
                "match": match,
            })

        pct = (correct / total_products * 100) if total_products else 0
        field_scores[field] = pct
        bar = "█" * int(pct / 5) + "░" * (20 - int(pct / 5))
        status = "✓" if pct >= 80 else "△" if pct >= 50 else "✗"
        print(f"  {status} {field:<22} [{bar}] {pct:5.1f}%")

        mismatches = [r for r in results if not r["match"] and r["truth"]]
        for m in mismatches[:3]:
            print(f"      Expected: {m['truth'][:60]}")
            print(f"      Got:      {m['pred'][:60]}")

    if field_scores:
        overall = sum(field_scores.values()) / len(field_scores)
        print("\n" + "-"*60)
        print(f"  OVERALL ACCURACY: {overall:.1f}%")

        if overall >= 85:
            grade = "EXCELLENT ✓"
        elif overall >= 70:
            grade = "GOOD — minor tuning needed"
        elif overall >= 50:
            grade = "FAIR — prompt needs improvement"
        else:
            grade = "POOR — significant issues found"
        print(f"  GRADE: {grade}")

        worst = sorted(field_scores.items(), key=lambda x: x[1])[:3]
        print(f"\n  Fields needing most improvement:")
        for field, score in worst:
            print(f"    - {field}: {score:.1f}%")

    print("="*60 + "\n")

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--predictions",  default="output/predictions.xlsx")
    parser.add_argument("--ground_truth", default="ground_truth.xlsx")
    args = parser.parse_args()

    if not Path(args.predictions).exists():
        print(f"Predictions file not found: {args.predictions}")
        print("Run main.py first.")
        exit(1)

    if not Path(args.ground_truth).exists():
        print(f"Ground truth file not found: {args.ground_truth}")
        print("Download it from Drive and place it next to this script.")
        exit(1)

    evaluate(args.predictions, args.ground_truth)
