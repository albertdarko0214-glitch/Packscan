from pyzbar.pyzbar import decode
from PIL import Image

def read_barcode(image_path: str) -> str:
    try:
        img = Image.open(image_path)
        barcodes = decode(img)
        if barcodes:
            code = barcodes[0].data.decode("utf-8").strip()
            print(f"[Barcode] Found: {code}")
            return code
    except Exception as e:
        print(f"[Barcode] Error on {image_path}: {e}")
    return ""

def scan_all_images(image_paths: list) -> str:
    for path in image_paths:
        code = read_barcode(path)
        if code:
            return code
    return ""
