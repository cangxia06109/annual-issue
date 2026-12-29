import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / ".pylibs"))
from playwright.sync_api import sync_playwright

SHOTS = ROOT / "screenshots"
URL = (ROOT / "index.html").as_uri()

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    ctx = b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    page = ctx.new_page()
    errs = []
    ext = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("request", lambda r: ext.append(r.url) if r.url.startswith("http") else None)

    page.goto(URL); page.wait_for_timeout(500)
    page.evaluate("localStorage.clear()"); page.reload(); page.wait_for_timeout(500)
    page.screenshot(path=str(SHOTS / "landing-mobile-import.png"), full_page=True)
    page.click('#view-landing [data-open-import="netease"]')
    page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / "import-modal-mobile.png"))
    print("mobile overflow (modal):", page.evaluate("document.documentElement.scrollWidth - window.innerWidth"))

    page.set_input_files("#import-files", str(ROOT / ".tmp" / "sample-netease-report.png"))
    page.wait_for_timeout(400)
    print("thumbs:", page.eval_on_selector_all(".import-thumb", "els=>els.length"), "| button:", page.inner_text("#import-run"))
    page.click("#import-run")
    # 完全内嵌的 OCR，不需要任何本机服务；第一次要解压 + 建 worker，给足时间
    page.wait_for_selector("#import-result .ana-title", timeout=180000)
    print("ocr text head:", page.input_value("#import-text")[:120].replace("\n", " | "))
    print("result items head:", page.eval_on_selector_all("#import-result .ana-item .txt", "els=>els.map(e=>e.innerText.replace(/\\n/g,' '))")[:5])
    page.screenshot(path=str(SHOTS / "import-mobile-result.png"))
    print("mobile overflow after:", page.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
    print("external http requests:", ext)
    print("errors:", errs)
    ctx.close(); b.close()
