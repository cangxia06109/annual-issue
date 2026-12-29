import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / ".pylibs"))
from playwright.sync_api import sync_playwright

ROOT = HERE.parent
URL = (ROOT / "index.html").as_uri()
SHOTS = ROOT / "screenshots"


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        ctx = browser.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
        page = ctx.new_page()
        errors = []
        page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))

        page.goto(URL)
        page.wait_for_timeout(500)
        page.screenshot(path=str(SHOTS / "landing-mobile.png"), full_page=True)
        print("landing width overflow:", page.evaluate("document.documentElement.scrollWidth - window.innerWidth"))

        # 样刊（手机）
        page.click("#cta-sample")
        page.wait_for_timeout(500)
        page.screenshot(path=str(SHOTS / "report-mobile-top.png"))
        page.screenshot(path=str(SHOTS / "report-mobile-full.png"), full_page=True)
        page.click("#tb-edit")   # 用这份样稿开始 -> editor
        page.wait_for_timeout(400)
        page.screenshot(path=str(SHOTS / "editor-mobile-sample-step1.png"))
        print("editor title after sample:", page.inner_text("#step-panel h2"))

        # 用空草稿走一遍手机端
        page.evaluate("localStorage.clear()")
        page.goto(URL)
        page.wait_for_timeout(300)
        page.click("#cta-start")
        page.wait_for_timeout(300)
        page.screenshot(path=str(SHOTS / "editor-mobile-step1.png"))
        page.fill('[data-bind="name"]', "手机小测")
        page.fill('[data-bind="motto"]', "把这一年，收进一页里。")
        page.click("#btn-next")
        page.fill('[data-bind="kw:0:word"]', "出发")
        page.fill('[data-bind="kw:0:note"]', "第一次一个人去远方。")
        page.click("#btn-next")
        page.fill('[data-bind="num:0:value"]', "7")
        page.fill('[data-bind="num:0:unit"]', "座")
        page.fill('[data-bind="num:0:label"]', "去过的城市")
        page.click("#btn-next")
        page.select_option('[data-bind="hl:0:month"]', "05")
        page.fill('[data-bind="hl:0:title"]', "第一次一个人出发")
        page.fill('[data-bind="hl:0:note"]', "火车开了一整夜。")
        page.click("#btn-next")
        page.screenshot(path=str(SHOTS / "editor-mobile-step5.png"))
        page.click("#btn-next")
        page.click("#btn-next")
        page.screenshot(path=str(SHOTS / "editor-mobile-step7.png"))
        page.click("#btn-next")
        page.wait_for_timeout(500)
        print("report visible:", not page.eval_on_selector("#view-report", "el => el.hidden"))
        print("chapters:", page.eval_on_selector_all("#report .ch-titles h2", "els => els.map(e => e.innerText)"))
        page.screenshot(path=str(SHOTS / "report-mobile-minimal-top.png"))
        page.screenshot(path=str(SHOTS / "report-mobile-minimal-full.png"), full_page=True)
        print("mobile overflow (report):", page.evaluate("document.documentElement.scrollWidth - window.innerWidth"))
        print("toolbar box:", page.eval_on_selector("#report-toolbar", "el => JSON.stringify(el.getBoundingClientRect())"))
        print("errors:", errors)
        browser.close()


if __name__ == "__main__":
    run()
