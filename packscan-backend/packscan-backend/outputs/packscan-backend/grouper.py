import re
from collections import defaultdict


def group_images_by_product(image_list: list[dict]) -> dict:
    """
    Groups images by product based on shared filename prefix.
    e.g. S223266096_557429181.jpg and S223266096_557429182.jpg
         both belong to product group 'S223266096'

    Args:
        image_list: list of dicts with keys 'name' and 'path'

    Returns:
        dict: { 'S223266096': [ {name, path}, ... ], ... }
    """
    groups = defaultdict(list)

    for img in image_list:
        filename = img["name"]
        match = re.match(r"(S\d+)_", filename)
        if match:
            prefix = match.group(1)
            groups[prefix].append(img)
        else:
            # fallback: use full filename without extension as group key
            key = os.path.splitext(filename)[0]
            groups[key].append(img)

    print(f"[Grouper] {len(image_list)} images grouped into {len(groups)} products.")
    return dict(groups)


import os
