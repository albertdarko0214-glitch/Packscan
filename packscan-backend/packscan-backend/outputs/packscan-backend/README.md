# PackScan AI — Backend

Extracts 13 IMDB fields from product images using Gemini Vision.
Downloads images from Google Drive → extracts → validates → exports CSV + Excel.

---

## Setup

### 1. Install dependencies
```bash
pip install -r requirements.txt
```

### 2. Add your credentials
```bash
cp .env.example .env
```
Edit `.env` and fill in:
```
GEMINI_API_KEY=your_actual_gemini_api_key
GOOGLE_SERVICE_ACCOUNT_JSON=service_account.json
DRIVE_FOLDER_ID=1Ug02cjlzpkh0ig8SfusIEIvRQwh9mc59
```

Place your `service_account.json` in this folder.

### 3. Run the pipeline
```bash
python main.py
```

---

## Output

```
output/
├── predictions.csv    ← UTF-8, comma separated, 13 columns
└── predictions.xlsx   ← Excel, auto-formatted, 13 columns
```

---

## File Structure

```
packscan-backend/
├── main.py          ← Run this — full pipeline
├── drive.py         ← Downloads images from Google Drive
├── grouper.py       ← Groups images by product prefix
├── extractor.py     ← Gemini Vision extraction (13 fields)
├── validator.py     ← Normalises barcode, weight, country, packaging
├── exporter.py      ← Outputs predictions.csv + predictions.xlsx
├── requirements.txt
├── .env.example
└── service_account.json  ← You provide this
```

---

## 13 Output Columns

| Column | Example |
|---|---|
| ITEM_NAME | BLUE BAND ORIGINAL MARGARINE 250G TUB |
| BARCODE | 6034000482027 |
| MANUFACTURER | UPFIELD |
| BRAND | BLUE BAND |
| WEIGHT | 250G |
| PACKAGING_TYPE | TUB |
| COUNTRY | GHANA |
| VARIANT | ORIGINAL |
| TYPE | MARGARINE |
| FRAGRANCE_FLAVOR | |
| PROMOTION | |
| ADDONS | |
| TAGLINE | LOW FAT SPREAD FOR BREAD |
