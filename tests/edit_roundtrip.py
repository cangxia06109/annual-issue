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
    page.goto((ROOT/"index.html").as_uri()); page.wait_for_timeout(300)
    page.click("#cta-sample"); page.wait_for_timeout(300)
    page.click("#tb-edit"); page.wait_for_timeout(300)
    print("after sample->edit: editor visible", not page.eval_on_selector("#view-editor", "el => el.hidden"), "| name:", page.input_value('[data-bind="name"]'))
    page.click('#stepper button[data-step="6"]'); page.wait_for_timeout(150)
    page.click("#btn-next"); page.wait_for_timeout(400)
    print("regenerated; report visible:", not page.eval_on_selector("#view-report", "el => el.hidden"))
    page.click("#tb-edit"); page.wait_for_timeout(300)
    print("back to editor:", not page.eval_on_selector("#view-editor", "el => el.hidden"), "| step:", page.inner_text("#step-panel h2"))
    page.click('#stepper button[data-step="1"]'); page.wait_for_timeout(150)
    print("kw0:", page.input_value('[data-bind="kw:0:word"]'))
    # copy share text toast check (may or may not work in headless)
    page.click('#stepper button[data-step="6"]'); page.wait_for_timeout(100)
    page.click("#btn-next"); page.wait_for_timeout(400)
    page.click("#tb-copy"); page.wait_for_timeout(300)
    print("toast:", page.inner_text("#toast"))
    print("errors:", errs)
    ctx.close(); b.close()
