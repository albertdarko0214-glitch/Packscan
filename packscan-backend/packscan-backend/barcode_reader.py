import logging
from pyzbar.pyzbar import decode
from PIL import Image

logger = logging.getLogger(__name__)


def read_barcode(image_path: str) -> str:
    """Read the first valid barcode from a single image.

    Returns the decoded barcode string, or "" if none found.
    """
    try:
        img = Image.open(image_path)
        barcodes = decode(img)
        if barcodes:
            # Collect all decoded values and return the first non-empty one
            for barcode in barcodes:
                code = barcode.data.decode("utf-8").strip()
                if code:
                    logger.info(f"[Barcode] Found: {code} in {image_path}")
                    return code
            logger.debug(f"[Barcode] Decoded {len(barcodes)} symbols but none had valid data in {image_path}")
        else:
            logger.debug(f"[Barcode] No barcode detected in {image_path}")
    except FileNotFoundError:
        logger.error(f"[Barcode] File not found: {image_path}")
    except Exception as e:
        logger.error(f"[Barcode] Error reading {image_path}: {e}", exc_info=True)
    return ""


def read_all_barcodes(image_path: str) -> list[str]:
    """Read ALL barcodes from a single image.

    Returns a list of decoded barcode strings (may be empty).
    """
    results = []
    try:
        img = Image.open(image_path)
        barcodes = decode(img)
        for barcode in barcodes:
            code = barcode.data.decode("utf-8").strip()
            if code:
                results.append(code)
        if results:
            logger.info(f"[Barcode] Found {len(results)} barcode(s) in {image_path}: {results}")
    except FileNotFoundError:
        logger.error(f"[Barcode] File not found: {image_path}")
    except Exception as e:
        logger.error(f"[Barcode] Error reading {image_path}: {e}", exc_info=True)
    return results


def scan_all_images(image_paths: list) -> str:
    """Scan a list of images and return the first barcode found.

    This is the primary entry point used by the pipeline.
    """
    for path in image_paths:
        code = read_barcode(path)
        if code:
            return code
    logger.warning(f"[Barcode] No barcode found in any of {len(image_paths)} image(s)")
    return ""
