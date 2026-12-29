import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / ".pylibs"))
from playwright.sync_api import sync_playwright

ROOT = HERE.parent
URL = (ROOT / "index.html").as_uri()

with sync_playwright() as p:
    browser = p.chromium.launch(channel="msedge", headless=True)
    page = browser.new_page(viewport={"width": 1440, "height": 900})
    errors = []
    page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type in ("error",) else None)
    page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
    page.goto(URL)
    page.wait_for_timeout(600)
    page.screenshot(path=str(ROOT / "screenshots" / "landing-desktop.png"), full_page=True)
    print("title:", page.title())
    print("errors:", errors)
    print("landing-mini height:", page.eval_on_selector("#landing-mini", "el => el.getBoundingClientRect().height"))
    browser.close()
