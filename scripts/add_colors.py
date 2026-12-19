import colorsys
import json
from collections import Counter
from pathlib import Path

from PIL import Image

COLOR_GROUPS = {
    "verdes": "Verdes",
    "azules": "Azules",
    "neutros": "Neutros y Crudos",
    "rojos": "Rojos y Rosas",
    "amarillos": "Ocre y Amarillos",
    "oscuros": "Grises y Oscuros",
}


def classify_pixel(r: int, g: int, b: int) -> str:
    h, s, v = colorsys.rgb_to_hsv(r / 255.0, g / 255.0, b / 255.0)
    deg = h * 360.0

    # Very dark pixels -> oscuros
    if v < 0.28:
        return "oscuros"
    # Low saturation -> neutrals vs dark/mid gray
    if s < 0.16:
        return "neutros" if v >= 0.58 else "oscuros"
    # Warm beige/sand/linen low-mid saturation
    if s < 0.28 and 18 <= deg <= 55 and v >= 0.52:
        return "neutros"

    if deg < 18 or deg >= 325:
        return "rojos"
    if 18 <= deg < 68:
        return "amarillos" if v >= 0.48 else "rojos"
    if 68 <= deg < 170:
        return "verdes"
    if 170 <= deg < 265:
        return "azules"
    # Purples/magentas -> rojos/rosas or azules
    return "rojos" if deg >= 295 else "azules"


def detect_fabric_color(img_path: Path, name: str) -> str:
    low = name.lower()
    # Respect explicit strong color words in the official fabric name when present
    name_hints = [
        ("negro", "oscuros"),
        ("grafito", "oscuros"),
        ("plomo", "oscuros"),
        ("gris", "oscuros"),
        ("plata", "oscuros"),
        ("azul", "azules"),
        ("celeste", "azules"),
        ("marino", "azules"),
        ("índigo", "azules"),
        ("indigo", "azules"),
        ("petróleo", "azules"),
        ("petroleo", "azules"),
        ("aquamarina", "azules"),
        ("náutic", "azules"),
        ("verde", "verdes"),
        ("oliva", "verdes"),
        ("salvia", "verdes"),
        ("musgo", "verdes"),
        ("menta", "verdes"),
        ("eucalipto", "verdes"),
        ("helecho", "verdes"),
        ("rojo", "rojos"),
        ("roja", "rojos"),
        ("rosa", "rojos"),
        ("coral", "rojos"),
        ("terracota", "rojos"),
        ("borgoña", "rojos"),
        ("malbec", "rojos"),
        ("peonía", "rojos"),
        ("peonia", "rojos"),
        ("amapola", "rojos"),
        ("cereza", "rojos"),
        ("frutilla", "rojos"),
        ("ocre", "amarillos"),
        ("girasol", "amarillos"),
        ("limon", "amarillos"),
        ("naranj", "amarillos"),
        ("oro", "amarillos"),
        ("sol", "amarillos"),
        ("natural", "neutros"),
        ("arena", "neutros"),
        ("trigo", "neutros"),
        ("crudo", "neutros"),
        ("tostado", "neutros"),
        ("topo", "neutros"),
    ]

    img = Image.open(img_path).convert("RGB").resize((48, 48), Image.Resampling.BILINEAR)
    counts = Counter()
    chromatic = Counter()
    for r, g, b in img.getdata():
        bucket = classify_pixel(r, g, b)
        counts[bucket] += 1
        if bucket not in ("neutros", "oscuros"):
            chromatic[bucket] += 1

    total = sum(counts.values())
    # If there is a strong chromatic presence (>= 22% of pixels), prefer the dominant hue
    if chromatic:
        top_chrom, top_chrom_n = chromatic.most_common(1)[0]
        if top_chrom_n / total >= 0.22:
            # Check if name explicitly overrides (e.g. "Eucalipto Azul")
            for kw, group in name_hints:
                if kw in low:
                    return group
            return top_chrom

    # Otherwise check name hints first, then overall dominant pixel bucket
    for kw, group in name_hints:
        if kw in low:
            return group

    return counts.most_common(1)[0][0]


def main():
    root = Path.cwd()
    json_path = root / "src" / "data" / "fabrics.json"
    fabrics = json.loads(json_path.read_text(encoding="utf-8"))

    dist = Counter()
    for f in fabrics:
        img_rel = f["image"].lstrip("/")
        img_path = root / "public" / img_rel
        color_id = detect_fabric_color(img_path, f["name"])
        f["color"] = color_id
        f["colorLabel"] = COLOR_GROUPS[color_id]
        dist[color_id] += 1

    json_path.write_text(json.dumps(fabrics, ensure_ascii=False, indent=2), encoding="utf-8")
    print("Updated 156 fabrics with dominant color:", dict(dist))


if __name__ == "__main__":
    main()
