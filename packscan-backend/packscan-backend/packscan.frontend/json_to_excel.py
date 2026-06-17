import pandas as pd
import json
import os

def convert_json_to_excel(json_file, excel_file="output.xlsx"):
    """Convert JSON file to Excel"""
    
    # Read JSON
    with open(json_file, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    # Handle nested JSON
    if isinstance(data, dict) and "data" in data:
        data = data["data"]
    
    # Convert to list if single record
    if isinstance(data, dict):
        data = [data]
    
    # Create DataFrame
    df = pd.DataFrame(data)
    
    # Create output folder
    os.makedirs("output", exist_ok=True)
    
    # Save to Excel
    df.to_excel(excel_file, index=False, sheet_name="Data")
    
    print(f"✅ Excel saved: {excel_file}")
    print(f"📊 Total records: {len(df)}")
    
    return excel_file

# Example Usage
if __name__ == "__main__":
    # Sample JSON response
    sample_data = {
        "success": True,
        "data": [
            {"ITEM_NAME": "MOK SOAP", "BRAND": "MOK", "BARCODE": "6030057221077", "WEIGHT": "100G"},
            {"ITEM_NAME": "KALYPPO JUICE", "BRAND": "KALYPPO", "BARCODE": "9501053210534", "WEIGHT": "500ML"},
            {"ITEM_NAME": "TASTY TOM", "BRAND": "TASTY TOM", "BARCODE": "100017442", "WEIGHT": "50G"}
        ]
    }
    
    convert_json_to_excel(sample_data, "output/products.xlsx")