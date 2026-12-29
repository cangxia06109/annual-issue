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
    page.on("console", lambda m: errs.append("console."+m.type+": "+m.text[:200]) if m.type=="error" else None)
    page.goto((ROOT/"index.html").as_uri()); page.wait_for_timeout(400)
    page.screenshot(path=str(ROOT/"screenshots"/"landing-with-import.png"))
    page.click('#view-landing [data-open-import="bilibili"]')
    page.wait_for_timeout(400)
    print("view editor visible:", not page.eval_on_selector("#view-editor","el=>el.hidden"))
    print("import modal visible:", not page.eval_on_selector("#import-modal","el=>el.hidden"))
    page.screenshot(path=str(ROOT/"screenshots"/"import-modal-desktop.png"))
    print("hint:", page.inner_text("#import-hint"))
    print("errors:", errs)
    ctx.close(); b.close()
