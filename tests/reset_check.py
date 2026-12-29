import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / ".pylibs"))
from playwright.sync_api import sync_playwright
ROOT = HERE.parent
with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    ctx = b.new_context(viewport={"width":1440,"height":900})
    page = ctx.new_page(); errs=[]
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto((ROOT/"index.html").as_uri()); page.wait_for_timeout(300)
    page.click("#cta-start"); page.fill('[data-bind="name"]', "要被清掉的"); page.wait_for_timeout(600)
    page.click("#btn-reset"); page.wait_for_timeout(300)
    print("after reset name:", repr(page.input_value('[data-bind="name"]')))
    print("draft in storage:", page.evaluate("localStorage.getItem('annual-issue.draft.v1')"))
    print("toast:", page.inner_text("#toast"))
    page.screenshot(path=str(ROOT/"screenshots"/"editor-refreshed-empty.png"))
    print("errors:", errs)
    ctx.close(); b.close()
