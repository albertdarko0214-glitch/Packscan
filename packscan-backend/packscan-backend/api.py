import os
import json
import re
import time
import base64
import shutil
import tempfile
from typing import List
from pydantic import BaseModel

from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
from openai import OpenAI  # ✅ CHANGED FROM GROQ
from barcode_reader import scan_all_images

app = FastAPI(title="PackScan AI", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["*"], allow_methods=["*"], allow_headers=["*"])
app.mount("/static", StaticFiles(directory="static"), name="static")

client = OpenAI(
    api_key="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",  # ✅ PASTE YOUR KEY HERE
    base_url="https://openrouter.ai/api/v1"
)

EXTRACTION_PROMPT = """Look at this product image and fill in all 13 fields below.
Use UPPERCASE. Leave a field as empty string if not clearly visible. Do not guess.
Rules:
- BARCODE: digits only, 8-14 characters
- WEIGHT: exact format as printed (e.g. 250G, 1.5 KG, 500 ML)
- PACKAGING_TYPE: TUB, GLASS JAR, SACHET, BOTTLE, PLASTIC BOTTLE, CAN, BOX, TIN, TETRA PAK, PLASTIC BAG, POUCH
- COUNTRY: country name only
- TYPE: single short word only - POWDER, MARGARINE, SOAP, JUICE, DETERGENT, BUTTER, MAYONNAISE, DRINK, TEA, CEREAL, PASTE
- MANUFACTURER: look for Manufactured by or Produced by or Distributed by
- FRAGRANCE_FLAVOR: short form only
- VARIANT: only if explicitly stated
- PROMOTION: on-pack promo text only
- ADDONS: extra pack contents
- TAGLINE: short brand tagline
Return exactly this JSON and nothing else:
{"ITEM_NAME":"","BARCODE":"","MANUFACTURER":"","BRAND":"","WEIGHT":"","PACKAGING_TYPE":"","COUNTRY":"","VARIANT":"","TYPE":"","FRAGRANCE_FLAVOR":"","PROMOTION":"","ADDONS":"","TAGLINE":""}"""

EMPTY_RECORD = {
    "ITEM_NAME":"","BARCODE":"","MANUFACTURER":"","BRAND":"","WEIGHT":"",
    "PACKAGING_TYPE":"","COUNTRY":"","VARIANT":"","TYPE":"",
    "FRAGRANCE_FLAVOR":"","PROMOTION":"","ADDONS":"","TAGLINE":""
}
COLUMNS = ["ITEM_NAME","BARCODE","MANUFACTURER","BRAND","WEIGHT","PACKAGING_TYPE",
           "COUNTRY","VARIANT","TYPE","FRAGRANCE_FLAVOR","PROMOTION","ADDONS","TAGLINE"]
results_store = []

def encode_image(path):
    with open(path, "rb") as f:
        return base64.b64encode(f.read()).decode("utf-8")

def extract_from_image(image_path):
    try:
        b64 = encode_image(image_path)
        content = [
            {"type":"image_url","image_url":{"url":f"data:image/jpeg;base64,{b64}"}},
            {"type":"text","text":EXTRACTION_PROMPT}
        ]
        response = client.chat.completions.create(
            model="meta-llama/llama-4-scout-17b-16e-instruct",
            messages=[{"role":"user","content":content}],
            max_tokens=1000,
            temperature=0.1
        )
        raw = response.choices[0].message.content.strip()
        raw = re.sub(r"```json|```", "", raw).strip()
        if not raw:
            return {}
        return {k:str(v).strip().upper() for k,v in json.loads(raw).items()}
    except Exception as e:
        print(f"Error: {e}")
        return {}

def merge_records(records):
    merged = dict(EMPTY_RECORD)
    for r in records:
        for k in EMPTY_RECORD:
            if not merged.get(k) and r.get(k):
                merged[k] = r[k]
    return merged

@app.get("/")
async def root():
    return FileResponse("static/index.html")

@app.post("/extract")
async def extract(files: List[UploadFile] = File(...)):
    temp_dir = tempfile.mkdtemp()
    try:
        paths = []
        for f in files:
            if not f.content_type.startswith("image/"):
                continue
            dest = os.path.join(temp_dir, f.filename)
            with open(dest, "wb") as out:
                shutil.copyfileobj(f.file, out)
            paths.append(dest)
        if not paths:
            raise HTTPException(400, "No valid images")
        records = []
        for p in paths:
            r = extract_from_image(p)
            if r:
                records.append(r)
            time.sleep(1.5)
        merged = merge_records(records)

        # Barcode scanner override — pyzbar is more accurate than AI vision
        scanned = scan_all_images(paths)
        if scanned:
            merged["BARCODE"] = scanned

        results_store.append(merged)
        return JSONResponse({"success":True,"data":merged,"images_processed":len(paths)})
    finally:
        shutil.rmtree(temp_dir, ignore_errors=True)

@app.get("/results")
async def get_results():
    return JSONResponse({"count":len(results_store),"results":results_store})

@app.delete("/results")
async def clear_results():
    results_store.clear()
    return JSONResponse({"success":True})

@app.get("/export/csv")
async def export_csv():
    if not results_store:
        raise HTTPException(404, "No results")
    os.makedirs("output", exist_ok=True)
    pd.DataFrame(results_store)[COLUMNS].fillna("").to_csv("output/predictions.csv", index=False)
    return FileResponse("output/predictions.csv", media_type="text/csv", filename="predictions.csv")

@app.get("/export/excel")
async def export_excel():
    if not results_store:
        raise HTTPException(404, "No results")
    os.makedirs("output", exist_ok=True)
    with pd.ExcelWriter("output/predictions.xlsx", engine="openpyxl") as w:
        pd.DataFrame(results_store)[COLUMNS].fillna("").to_excel(w, index=False, sheet_name="Predictions")
    return FileResponse("output/predictions.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        filename="predictions.xlsx")

@app.get("/health")
async def health():
    return {"status":"ok","count":len(results_store)}

# ── Chatbot Request Model ────────────────────────────────────
class ChatRequest(BaseModel):
    message: str

# ── Chatbot Route ────────────────────────────────────────────
@app.post("/chat")
async def chat(req: ChatRequest):
    """Chat with your PackScan data"""
    
    user_message = req.message.lower()
    
    # Build context from scanned results
    context = f"You are PackScan AI Assistant. Total products scanned: {len(results_store)}\n\n"
    
    if results_store:
        context += "Recent Products:\n"
        for i, record in enumerate(results_store[-5:], 1):
            name = record.get('ITEM_NAME', 'Unknown')
            brand = record.get('BRAND', '')
            barcode = record.get('BARCODE', '')
            context += f"{i}. {name} - {brand} - {barcode}\n"
    
    # Simple rule-based responses (no API call needed!)
    if "how many" in user_message or "count" in user_message:
        reply = f"Total products scanned: {len(results_store)}"
    elif "barcode" in user_message:
        barcodes = [r.get('BARCODE', '') for r in results_store if r.get('BARCODE')]
        reply = f"Found {len(barcodes)} barcodes: " + ", ".join(barcodes[:5])
    elif "list" in user_message or "show" in user_message:
        reply = "Scanned Products:\n" + "\n".join([f"- {r.get('ITEM_NAME', 'Unknown')}" for r in results_store[-10:]])
    elif "export" in user_message:
        reply = "You can export results at: https://packscan-backend.fly.dev/export/excel"
    else:
        reply = f"I can help with your PackScan data! Try asking: 'How many products?', 'Show barcodes', or 'List products'"
    
    return {"success": True, "reply": reply}

@app.get("/chat")
async def chat_page():
    return FileResponse("static/chat.html")