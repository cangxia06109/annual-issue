#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""年度特刊 · 构建脚本

把 src/ 里的外壳、样式、脚本，以及：
  - vendor/html-to-image.js（导出长图）
  - vendor/tesseract/*（截图 OCR：tesseract.js 7 + wasm 核心 + 中英 fast 模型）
全部内联进单文件 index.html。无第三方依赖，只用标准库：  python build.py
"""
import base64
import json
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
TESS = ROOT / "vendor" / "tesseract"
OUT = ROOT / "index.html"


def read(p):
    return p.read_text(encoding="utf-8")


def b64(p):
    return base64.b64encode(p.read_bytes()).decode("ascii")


def safe_script(s):
    return s.replace("</script", "<\\/script")


def safe_style(s):
    return s.replace("</style", "<\\/style")


def build():
    shell = read(SRC / "shell.html")
    app_css = read(SRC / "app.css")
    report_css = read(SRC / "report.css").replace("__NOISE_B64__", read(SRC / "noise.b64").strip())
    vendor = read(ROOT / "vendor" / "html-to-image.js")
    report_js = read(SRC / "report.js")
    app_js = read(SRC / "app.js")

    tesseract_js = read(TESS / "tesseract.min.js")
    ocr_assets = {
        "core": b64(TESS / "tesseract-core-simd-lstm.wasm.js"),
        "worker": b64(TESS / "worker.min.js"),
        "chi_sim": b64(TESS / "chi_sim.traineddata.gz"),
        "eng": b64(TESS / "eng.traineddata.gz"),
    }
    ocr_assets_js = "window.__OCR_ASSETS__ = " + json.dumps(ocr_assets, ensure_ascii=True) + ";"

    parts = {
        "/*__APP_CSS__*/": safe_style(app_css),
        "/*__REPORT_CSS__*/": safe_style(report_css),
        "/*__VENDOR__*/": safe_script(vendor),
        "/*__TESSERACT_JS__*/": safe_script(tesseract_js),
        "/*__OCR_ASSETS__*/": safe_script(ocr_assets_js),
        "/*__REPORT_JS__*/": safe_script(report_js),
        "/*__APP_JS__*/": safe_script(app_js),
    }
    html = shell
    for k, v in parts.items():
        if k not in html:
            print("missing token:", k)
            return 1
        html = html.replace(k, v)

    OUT.write_text(html, encoding="utf-8", newline="\n")
    size = OUT.stat().st_size
    print("built %s  (%.2f MB / %d bytes)" % (OUT.name, size / 1024.0 / 1024.0, size))
    return 0


if __name__ == "__main__":
    sys.exit(build())
