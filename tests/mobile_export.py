import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / ".pylibs"))
from playwright.sync_api import sync_playwright
ROOT = HERE.parent; TMP = ROOT / ".tmp"
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    ctx = b.new_context(viewport={"width":390,"height":844}, device_scale_factor=2, is_mobile=True, has_touch=True, accept_downloads=True)
    page = ctx.new_page()
    errs=[]; page.on("pageerror", lambda e: errs.append(str(e)))
    page.goto((ROOT/"index.html").as_uri()); page.wait_for_timeout(400)
    page.click("#cta-sample"); page.wait_for_timeout(400)
    with page.expect_download(timeout=180000) as dl:
        page.click("#tb-png")
    d = dl.value; out = TMP/"exported-from-mobile.png"; d.save_as(str(out))
    print("mobile-triggered png:", d.suggested_filename, out.stat().st_size)
    print("errors:", errs)
    ctx.close(); b.close()
