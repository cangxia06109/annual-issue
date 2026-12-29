import pathlib, sys
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / ".pylibs"))
from playwright.sync_api import sync_playwright

ROOT = HERE.parent
URL = (ROOT / "index.html").as_uri()
TMP = ROOT / ".tmp"
SHOTS = ROOT / "screenshots"


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)

        # ---------- 1) 持久化 ----------
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        page = ctx.new_page()
        errors = []
        page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))
        page.goto(URL)
        page.click("#cta-start")
        page.fill('[data-bind="name"]', "保存测试")
        page.fill('[data-bind="motto"]', "草稿要留下来。")
        page.wait_for_timeout(700)
        saved = page.evaluate("localStorage.getItem('annual-issue.draft.v1')")
        print("draft saved:", bool(saved), "len", len(saved or ""))
        page.reload()
        page.wait_for_timeout(400)
        print("landing label after reload:", page.inner_text("#cta-start-label"))
        page.click("#cta-start")
        page.wait_for_timeout(200)
        print("persisted name:", page.input_value('[data-bind="name"]'))
        print("persisted motto:", page.input_value('[data-bind="motto"]'))

        # ---------- 2) 校验 ----------
        page.evaluate("localStorage.clear()")
        page.reload()
        page.wait_for_timeout(300)
        page.click("#cta-start")
        # 直接跳到最后一章
        page.click('#stepper button[data-step="6"]')
        page.wait_for_timeout(150)
        page.click("#btn-next")
        page.wait_for_timeout(200)
        print("still in editor after invalid generate:", not page.eval_on_selector("#view-editor", "el => el.hidden"))
        print("step after invalid:", page.eval_on_selector("#stepper", "el => Array.from(el.querySelectorAll('button')).findIndex(b => b.classList.contains('on'))"))
        print("error text:", page.inner_text("#form-err"))

        # ---------- 3) 行增删 ----------
        page.click('#stepper button[data-step="2"]')
        page.wait_for_timeout(150)
        print("num rows initially:", page.eval_on_selector_all(".nrow", "els => els.length"))
        page.click('[data-act="num-add"]')
        page.wait_for_timeout(120)
        print("num rows after add:", page.eval_on_selector_all(".nrow", "els => els.length"),
              "add button:", page.query_selector('[data-act="num-add"]') is not None)
        page.click('[data-act="num-remove"]')
        page.wait_for_timeout(120)
        print("num rows after remove:", page.eval_on_selector_all(".nrow", "els => els.length"))
        page.click('#stepper button[data-step="4"]')
        page.wait_for_timeout(150)
        page.click('[data-act="fav-remove"]')
        page.wait_for_timeout(120)
        print("fav rows after remove:", page.eval_on_selector_all(".frow", "els => els.length"))
        page.click('[data-act="fav-add"]')
        page.wait_for_timeout(120)
        print("fav rows after add:", page.eval_on_selector_all(".frow", "els => els.length"))

        # ---------- 4) 样刊 -> 夜航 -> 导出 PNG（深色） ----------
        page.click("#editor-home")
        page.wait_for_timeout(200)
        page.click("#cta-sample")
        page.wait_for_timeout(400)
        page.click('#theme-switch button[data-theme="night"]')
        page.wait_for_timeout(300)
        with page.expect_download(timeout=180000) as dl:
            page.click("#tb-png")
        d = dl.value
        night_png = TMP / "exported-night.png"
        d.save_as(str(night_png))
        print("night png:", d.suggested_filename, night_png.stat().st_size)

        # ---------- 5) 导出 HTML：无外部请求 + 滚动显现 ----------
        page.click('#theme-switch button[data-theme="paper"]')
        page.wait_for_timeout(150)
        with page.expect_download(timeout=30000) as dl2:
            page.click("#tb-html")
        d2 = dl2.value
        html_path = TMP / "exported-night-sample.html"
        d2.save_as(str(html_path))

        page2 = ctx.new_page()
        reqs = []
        page2.on("request", lambda r: reqs.append(r.url) if not r.url.startswith("file:") else None)
        errs2 = []
        page2.on("pageerror", lambda e: errs2.append(str(e)))
        page2.set_viewport_size({"width": 390, "height": 844})
        page2.goto(html_path.as_uri())
        page2.wait_for_timeout(500)
        print("exported html external requests:", reqs)
        in_before = page2.eval_on_selector_all("#report .reveal.in", "els => els.length")
        total_rev = page2.eval_on_selector_all("#report .reveal", "els => els.length")
        y = 0
        while y < 5000:
            page2.evaluate("(y) => window.scrollTo(0, y)", y)
            page2.wait_for_timeout(120)
            y += 500
        in_after = page2.eval_on_selector_all("#report .reveal.in", "els => els.length")
        print("reveal before/after scroll:", in_before, "->", in_after, "of", total_rev)
        print("exported html name:", page2.title(), "has name:", "小鱼" in page2.inner_text("body"))
        page2.screenshot(path=str(SHOTS / "exported-html-mobile-full.png"), full_page=True)
        print("exported html errors:", errs2)
        ctx.close()

        print("errors:", errors)
        browser.close()


if __name__ == "__main__":
    run()
