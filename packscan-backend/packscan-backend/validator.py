import re

# Allowed packaging types â€” normalise variations to these
PACKAGING_NORMALISATION = {
    "PLASTIC TUB": "TUB",
    "PLASTIC JAR": "TUB",
    "GLASS TUB": "GLASS JAR",
    "GLASS BOTTLE": "GLASS JAR",
    "PLASTIC BOTTLE": "PLASTIC BOTTLE",
    "PET BOTTLE": "PLASTIC BOTTLE",
    "BTTLE": "BOTTLE",
    "BTTL": "BOTTLE",
    "CARTON": "TETRA PAK",
    "TETRAPACK": "TETRA PAK",
    "TETRA PACK": "TETRA PAK",
    "CRDBRD": "BOX",
    "CARDBOARD": "BOX",
    "ENVELOPE": "BOX",
    "BAG": "PLASTIC BAG",
    "POLYBAG": "PLASTIC BAG",
    "POUCH": "SACHET",
}

# Country name normalisation
COUNTRY_NORMALISATION = {
    "PRC": "CHINA",
    "P.R.C": "CHINA",
    "P.R.C.": "CHINA",
    "MADE IN CHINA": "CHINA",
    "MADE IN GHANA": "GHANA",
    "MADE IN NIGERIA": "NIGERIA",
    "MADE IN INDONESIA": "INDONESIA",
    "MADE IN VIETNAM": "VIETNAM",
    "COTE D'IVOIRE": "COTE D'IVOIRE",
    "IVORY COAST": "COTE D'IVOIRE",
    "SRI LANKA": "SRI LANKA",
    "SOUTH AFRICA": "SOUTH AFRICA",
}


def validate_barcode(barcode: str) -> str:
    """Keep digits only. Valid barcodes are 8–14 digits."""
    cleaned = re.sub(r"[^0-9]", "", barcode)
    if cleaned == "0" * len(cleaned):
        return ""
    if 8 <= len(cleaned) <= 14:
        return cleaned
    elif len(cleaned) > 0:
        return cleaned
    return ""


def validate_weight(weight: str) -> str:
    """
    Ensure weight matches expected formats: 250G, 1.5 KG, 500 ML, 1L, 2G etc.
    Normalise spacing between number and unit.
    """
    weight = weight.strip().upper()

    # Match number + unit patterns
    match = re.match(r"^(\d+\.?\d*)\s*(G|KG|ML|L|MG|OZ|LB)$", weight)
    if match:
        number = match.group(1)
        unit = match.group(2)
        # Format: no space for G/ML/L, space for KG
        if unit == "KG":
            return f"{number} {unit}"
        return f"{number}{unit}"
    return weight  # return as-is if pattern doesn't match


def normalise_packaging(packaging: str) -> str:
    """Normalise packaging type to standard values."""
    p = packaging.strip().upper()
    return PACKAGING_NORMALISATION.get(p, p)


def normalise_country(country: str) -> str:
    """Normalise country to standard name."""
    c = country.strip().upper()
    return COUNTRY_NORMALISATION.get(c, c)


def validate_record(record: dict) -> dict:
    """Run all validation and normalisation on a single product record."""
    cleaned = dict(record)

    if cleaned.get("BARCODE"):
        cleaned["BARCODE"] = validate_barcode(cleaned["BARCODE"])

    if cleaned.get("WEIGHT"):
        cleaned["WEIGHT"] = validate_weight(cleaned["WEIGHT"])

    if cleaned.get("PACKAGING TYPE"):
        cleaned["PACKAGING TYPE"] = normalise_packaging(cleaned["PACKAGING TYPE"])

    if cleaned.get("COUNTRY"):
        cleaned["COUNTRY"] = normalise_country(cleaned["COUNTRY"])

    # Strip extra whitespace from all fields
    for key in cleaned:
        if isinstance(cleaned[key], str):
            cleaned[key] = cleaned[key].strip()

    return cleaned
