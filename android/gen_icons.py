# -*- coding: utf-8 -*-
"""生成 年度特刊 的 launcher 图标（一张 512 母图 → 各密度 mipmap）。"""
from PIL import Image, ImageDraw, ImageFont
from pathlib import Path

ROOT = Path(__file__).resolve().parent
RES = ROOT / "res"

TITLE = "年"
PAPER = (243, 237, 224, 255)
RED = (194, 57, 43, 255)
INK = (27, 25, 23, 255)


def draw_master():
    S = 512
    img = Image.new("RGBA", (S, S), RED)
    d = ImageDraw.Draw(img)
    # 纸色内框（印章感）
    d.rounded_rectangle([36, 36, S - 36, S - 36], radius=40, outline=PAPER, width=10)
    font = ImageFont.truetype(r"C:\Windows\Fonts\NotoSerifSC-VF.ttf", 280)
    try:
        font.set_variation_by_axes([700])
    except Exception:
        pass
    bbox = d.textbbox((0, 0), TITLE, font=font, anchor="mm")
    x = S // 2 - (bbox[2] - bbox[0]) // 2 - bbox[0]
    y = S // 2 - (bbox[3] - bbox[1]) // 2 - bbox[1] + 2
    d.text((x, y), TITLE, font=font, fill=PAPER, anchor="mm")
    return img


def main():
    master = draw_master()
    master.save(ROOT / "icon-master.png")
    sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
    for name, px in sizes.items():
        out_dir = RES / ("mipmap-" + name)
        out_dir.mkdir(parents=True, exist_ok=True)
        master.resize((px, px), Image.LANCZOS).save(out_dir / "ic_launcher.png")
    print("icons written")


if __name__ == "__main__":
    main()
