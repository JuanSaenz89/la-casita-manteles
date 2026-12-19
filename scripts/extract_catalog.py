import hashlib
import io
import json
import os
import re
import sys
import unicodedata
from pathlib import Path

import pymupdf
from PIL import Image

DEFAULT_PDF = r"c:\Users\j2sae\AppData\Local\Packages\5319275A.WhatsAppDesktop_cv1g1gvanyjgm\LocalState\sessions\1B585A3882D8ADE3775E2CEC61DCF5D1F42D01A4\transfers\2026-51\LA CASITA, catalogo para manteles.pdf"


def slugify(text: str) -> str:
    norm = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode("ascii")
    norm = re.sub(r"[^a-zA-Z0-9]+", "-", norm.lower()).strip("-")
    return norm or "tela"


def classify_fabric(name: str, page_num: int) -> tuple[str, str]:
    """Returns (category_id, category_label)."""
    low = name.lower()
    if page_num == 14 or any(
        k in low
        for k in (
            "navidad",
            "navideñ",
            "invierno",
            "nochebuena",
            "acebo",
            "copos",
            "nevado",
            "cardenales",
            "campanas",
        )
    ):
        return ("navidad", "Navidad e Invierno")
    if low.startswith("lino ") or "jaspeado" in low or "liso" in low:
        return ("linos", "Linos y Lisos")
    if "escocés" in low or "escoces" in low or "vichy" in low or "cuadro" in low or "cuadrill" in low:
        return ("escoceses", "Escoceses")
    if "toldo" in low or "raya" in low or "guardapampa" in low:
        return ("rayas", "Rayas y Toldos")
    if any(
        k in low
        for k in (
            "arlequín",
            "arlequin",
            "geométr",
            "geometr",
            "rombo",
            "mosaico",
            "azulejo",
            "zig",
            "espiga",
            "damasco",
            "arabesco",
            "medallón",
            "medallon",
            "toile",
            "herradura",
            "estrella",
            "coraz",
            "lunares",
            "puntos",
            "trama",
        )
    ):
        return ("geometricos", "Geométricos y Clásicos")
    return ("botanicos", "Botánicos y Florales")


PREFIX_MAP = {
    "linos": "L",
    "escoceses": "E",
    "rayas": "R",
    "geometricos": "G",
    "botanicos": "B",
    "navidad": "N",
}


def extract(pdf_path: str, out_dir: Path):
    swatches_dir = out_dir / "public" / "swatches"
    swatches_dir.mkdir(parents=True, exist_ok=True)
    for old_file in swatches_dir.glob("*.webp"):
        old_file.unlink()
    data_dir = out_dir / "src" / "data"
    data_dir.mkdir(parents=True, exist_ok=True)

    doc = pymupdf.open(pdf_path)
    raw_items = []

    row_text_bands = [(152, 208), (358, 414), (566, 620), (770, 838)]
    col_x_bands = [(0, 208), (208, 392), (392, 600)]

    for page_idx in range(1, len(doc)):
        page_num = page_idx + 1
        page = doc[page_idx]
        words = page.get_text("words")  # (x0, y0, x1, y1, word, block, line, word_no)

        candidates = []
        seen_xrefs = set()
        for img_info in page.get_images(full=True):
            xref = img_info[0]
            if xref in seen_xrefs:
                continue
            seen_xrefs.add(xref)
            rects = page.get_image_rects(xref)
            for rect in rects:
                # Filter out full-page backgrounds and tiny decorative elements
                if 100 <= rect.width <= 260 and 100 <= rect.height <= 300:
                    candidates.append((xref, rect))

        # Sort in 4x3 reading order (row then column using top-left)
        candidates.sort(key=lambda item: (round(item[1].y0 / 150), round(item[1].x0 / 150)))

        for idx, (xref, rect) in enumerate(candidates):
            row = min(3, idx // 3)
            col = idx % 3
            cx_min, cx_max = col_x_bands[col]
            y_min, y_max = row_text_bands[row]

            matched = []
            for w in words:
                wx0, wy0, wx1, wy1, text = w[0], w[1], w[2], w[3], w[4]
                wcx = (wx0 + wx1) / 2
                wcy = (wy0 + wy1) / 2
                if cx_min <= wcx < cx_max and y_min <= wcy <= y_max:
                    matched.append((wy0, wx0, text))

            # Sort by line (grouping within ~10pt vertically) then left-to-right
            matched.sort(key=lambda item: (round(item[0] / 10), item[1]))
            name = " ".join(m[2] for m in matched).strip()
            name = re.sub(r"\s+", " ", name)

            base_img = doc.extract_image(xref)
            img_bytes = base_img["image"]
            img_hash = hashlib.sha256(img_bytes).hexdigest()[:12]

            raw_items.append(
                {
                    "page": page_num,
                    "name": name or f"Diseño P{page_num}",
                    "img_bytes": img_bytes,
                    "img_hash": img_hash,
                }
            )

    # Deduplicate exact (name + hash) duplicates, and disambiguate same-name different-image items
    seen_exact = set()
    name_counts: dict[str, int] = {}
    cat_counters: dict[str, int] = {k: 0 for k in PREFIX_MAP}
    fabrics = []
    skipped_dupes = []

    for item in raw_items:
        key = (item["name"].lower(), item["img_hash"])
        if key in seen_exact:
            skipped_dupes.append((item["page"], item["name"]))
            continue
        seen_exact.add(key)

        base_name = item["name"]
        low_name = base_name.lower()
        name_counts[low_name] = name_counts.get(low_name, 0) + 1
        display_name = (
            base_name if name_counts[low_name] == 1 else f"{base_name} II"
        )

        cat_id, cat_label = classify_fabric(display_name, item["page"])
        cat_counters[cat_id] += 1
        code = f"{PREFIX_MAP[cat_id]}-{cat_counters[cat_id]:02d}"
        slug = slugify(f"{code}-{display_name}")
        filename = f"{slug}.webp"

        # Center-crop to 1:1 square and resize to max 400x400 WebP
        pil_img = Image.open(io.BytesIO(item["img_bytes"])).convert("RGB")
        side = min(pil_img.width, pil_img.height)
        left = (pil_img.width - side) // 2
        top = (pil_img.height - side) // 2
        pil_img = pil_img.crop((left, top, left + side, top + side))
        if side > 400:
            pil_img = pil_img.resize((400, 400), Image.Resampling.LANCZOS)
        pil_img.save(swatches_dir / filename, "WEBP", quality=84, method=6)

        fabrics.append(
            {
                "id": slug,
                "code": code,
                "name": display_name,
                "category": cat_id,
                "categoryLabel": cat_label,
                "image": f"/swatches/{filename}",
                "width": pil_img.width,
                "height": pil_img.height,
                "page": item["page"],
                "available": True,
                "tier": "standard",
            }
        )

    out_json = data_dir / "fabrics.json"
    out_json.write_text(json.dumps(fabrics, ensure_ascii=False, indent=2), encoding="utf-8")

    print(f"Extracted {len(fabrics)} unique fabrics (raw: {len(raw_items)}, exact dupes skipped: {len(skipped_dupes)})")
    if skipped_dupes:
        print("Skipped exact dupes:", skipped_dupes)
    print("By category:", cat_counters)
    missing_names = [f for f in fabrics if f["name"].startswith("Diseño P")]
    if missing_names:
        print("WARNING missing names:", missing_names)
    print("Sample first 10:", [(f["code"], f["name"], f["category"]) for f in fabrics[:10]])
    print("Sample last 10:", [(f["code"], f["name"], f["category"]) for f in fabrics[-10:]])


if __name__ == "__main__":
    pdf = sys.argv[1] if len(sys.argv) > 1 else DEFAULT_PDF
    extract(pdf, Path.cwd())
