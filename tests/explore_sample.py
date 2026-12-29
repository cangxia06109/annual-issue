import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / ".pylibs"))
from playwright.sync_api import sync_playwright

ROOT = HERE.parent
URL = (ROOT / "index.html").as_uri()
SHOTS = ROOT / "screenshots"

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge", headless=True)
    ctx = browser.new_context(viewport={"width": 1440, "height": 900})
    page = ctx.new_page()
    errors = []
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    page.goto(URL)
    page.wait_for_timeout(400)
    page.click("#cta-sample")
    page.wait_for_timeout(700)
    print("report view hidden:", page.eval_on_selector("#view-report", "el => el.hidden"))
    print("report height:", page.eval_on_selector("#report", "el => el.getBoundingClientRect().height"))
    print("report width:", page.eval_on_selector("#report", "el => el.getBoundingClientRect().width"))
    page.screenshot(path=str(SHOTS / "sample-paper-top.png"))
    # scroll through to trigger reveals
    h = page.eval_on_selector("#report", "el => el.getBoundingClientRect().height")
    y = 0
    while y < h:
        page.evaluate("(y) => window.scrollTo(0, y)", y)
        page.wait_for_timeout(120)
        y += 700
    page.wait_for_timeout(800)
    page.evaluate("window.scrollTo(0, 0)")
    page.wait_for_timeout(300)
    page.screenshot(path=str(SHOTS / "sample-paper-full.png"), full_page=True)
    # night
    page.click('#theme-switch button[data-theme="night"]')
    page.wait_for_timeout(400)
    page.screenshot(path=str(SHOTS / "sample-night-full.png"), full_page=True)
    print("errors:", errors)
    print("night class:", page.eval_on_selector("#report", "el => el.className"))
    browser.close()
