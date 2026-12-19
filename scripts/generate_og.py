import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def load_font(candidates: list[str], size: int):
    for path in candidates:
        p = Path(path)
        if p.exists():
            return ImageFont.truetype(str(p), size)
    return ImageFont.load_default()


def main():
    root = Path.cwd()
    W, H = 1200, 630
    img = Image.new("RGB", (W, H), "#EAE3D4")
    draw = ImageDraw.Draw(img)

    # Subtle horizontal archival paper grain
    for y in range(0, H, 4):
        draw.line([(0, y), (W, y)], fill="#E5DEC9", width=1)

    # Continuous vertical crimson silk ribbon on left
    rx = 58
    draw.rectangle([rx, 0, rx + 6, H], fill="#4B5D3B")
    # Two target-ring nodes
    for ny in (86, 518):
        draw.ellipse([rx - 12, ny - 15, rx + 18, ny + 15], fill="#EAE3D4", outline="#4B5D3B", width=4)
        draw.ellipse([rx - 4, ny - 7, rx + 10, ny + 7], fill="#4B5D3B")

    serif_bold = load_font(
        [
            r"C:\Windows\Fonts\georgiab.ttf",
            r"C:\Windows\Fonts\timesbd.ttf",
        ],
        49,
    )
    brand_font = load_font(
        [
            r"C:\Windows\Fonts\georgiab.ttf",
            r"C:\Windows\Fonts\timesbd.ttf",
        ],
        28,
    )
    body_font = load_font(
        [
            r"C:\Windows\Fonts\segoeui.ttf",
            r"C:\Windows\Fonts\arial.ttf",
        ],
        25,
    )
    mono_font = load_font(
        [
            r"C:\Windows\Fonts\consolab.ttf",
            r"C:\Windows\Fonts\courbd.ttf",
        ],
        18,
    )
    badge_font = load_font(
        [
            r"C:\Windows\Fonts\segoeuib.ttf",
            r"C:\Windows\Fonts\arialbd.ttf",
        ],
        20,
    )

    left_x = 112
    # Brand title
    draw.text((left_x, 70), "LA CASITA", fill="#25211E", font=brand_font)

    # Main headline
    draw.text((left_x, 148), "Manteles a medida,", fill="#25211E", font=serif_bold)
    draw.text((left_x, 214), "cotizados para", fill="#25211E", font=serif_bold)
    draw.text((left_x, 280), "tu mesa.", fill="#4B5D3B", font=serif_bold)

    # Supporting copy
    draw.text((left_x, 372), "156 telas 100% poliéster antimanchas", fill="#5A534A", font=body_font)
    draw.text((left_x, 408), "Ancho 1,50 m · Sin blanqueador", fill="#5A534A", font=body_font)

    # Notched crimson ribbon CTA badge
    bx, by, bw, bh = left_x, 488, 395, 60
    poly = [(bx, by), (bx + bw - 18, by), (bx + bw, by + bh // 2), (bx + bw - 18, by + bh), (bx, by + bh)]
    draw.polygon(poly, fill="#4B5D3B")
    draw.text((bx + 24, by + 17), "Elegí tu tela y cotizá tu mesa", fill="#FDFBF7", font=badge_font)

    # Right-side 2x3 real archival swatch showcase
    fabrics = json.loads((root / "src" / "data" / "fabrics.json").read_text(encoding="utf-8"))
    by_code = {f["code"]: f for f in fabrics}
    pick_codes = ["B-21", "L-03", "E-01", "L-01", "B-04", "R-05"]
    chosen = [by_code[c] for c in pick_codes if c in by_code]
    if len(chosen) < 6:
        chosen = fabrics[:6]

    grid_x = 655
    grid_y = 54
    tile = 228
    gap = 20

    for idx, f in enumerate(chosen[:6]):
        col = idx % 2
        row = idx // 2
        if row >= 2:
            break
        # 2 cols x 2 rows of large framed archival plates (looks cleaner than cramped 3 rows)
        tx = grid_x + col * (tile + gap)
        ty = grid_y + row * (tile + 42 + gap)

        # Parchment card frame
        draw.rectangle([tx, ty, tx + tile, ty + tile + 42], fill="#F7F3EA", outline="#C9BFA9", width=2)
        sw_path = root / "public" / f["image"].lstrip("/")
        sw = Image.open(sw_path).convert("RGB").resize((tile - 16, tile - 16), Image.Resampling.LANCZOS)
        img.paste(sw, (tx + 8, ty + 8))

        # Code badge
        draw.rectangle([tx + 16, ty + 16, tx + 76, ty + 42], fill="#25211E")
        draw.text((tx + 24, ty + 20), f["code"], fill="#FDFBF7", font=mono_font)

        # Fabric name
        label = f["name"][:19] + ("…" if len(f["name"]) > 19 else "")
        draw.text((tx + 10, ty + tile + 8), label, fill="#25211E", font=mono_font)

    out_path = root / "public" / "og-la-casita.png"
    img.save(out_path, "PNG", optimize=True)
    print(f"Generated {out_path} ({W}x{H})")


if __name__ == "__main__":
    main()
