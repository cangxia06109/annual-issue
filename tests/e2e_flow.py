import pathlib, sys, os
HERE = pathlib.Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / ".pylibs"))
from playwright.sync_api import sync_playwright

ROOT = HERE.parent
URL = (ROOT / "index.html").as_uri()
TMP = ROOT / ".tmp"
SHOTS = ROOT / "screenshots"
TMP.mkdir(exist_ok=True)

PASTED = (
    "2026 年，我终于把坚持了很久的晨跑捡了回来，一共跑了 86 公里。\n"
    "三月，我第一次把课设做完并跑通了，那一刻觉得之前熬的夜都值了。\n"
    "今年读完了12本书，也一个人去了3座城市。\n"
    "遗憾的是没有把那个作品投出去。但明年，我想再试一次。"
)


def run():
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="msedge", headless=True)
        ctx = browser.new_context(viewport={"width": 1440, "height": 900}, accept_downloads=True)
        page = ctx.new_page()
        errors = []
        page.on("console", lambda msg: errors.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
        page.on("pageerror", lambda e: errors.append("pageerror: " + str(e)))

        page.goto(URL)
        page.wait_for_timeout(400)
        page.click("#cta-start")
        page.wait_for_timeout(300)
        print("step title:", page.inner_text("#step-panel h2"))
        page.screenshot(path=str(SHOTS / "editor-step1-desktop.png"))

        # --- 贴文字找素材 ---
        page.click("#btn-text-assist")
        page.wait_for_timeout(200)
        page.fill("#text-input", PASTED)
        page.click("#text-analyze")
        page.wait_for_timeout(200)
        print("analysis sections:", page.eval_on_selector_all("#text-result .ana-title", "els => els.map(e => e.innerText)"))
        print("suggestion count:", page.eval_on_selector_all("#text-result .ana-item", "els => els.length"))
        page.screenshot(path=str(SHOTS / "editor-text-modal.png"))
        # 当封面语
        page.click('#text-result button[data-act="sug-motto"]')
        page.wait_for_timeout(150)
        print("motto after analysis:", page.input_value('[data-bind="motto"]'))
        # 加进年度数字
        btn = page.query_selector('#text-result button[data-act="sug-num"]')
        if btn:
            btn.click()
            page.wait_for_timeout(150)
        # 已加进的关键词（如果有）
        kw_btns = page.query_selector_all('#text-result button[data-act="sug-kw"]')
        print("kw suggestions:", len(kw_btns))
        page.click("#modal-close")
        page.wait_for_timeout(150)

        # --- 第 1 章 ---
        page.fill('[data-bind="name"]', "测试小鱼")
        page.fill('[data-bind="motto"]', "这一年，我学会了把日子走慢一点。")
        page.click("#btn-next")

        # --- 第 2 章 三个词 ---
        print("step title:", page.inner_text("#step-panel h2"))
        page.fill('[data-bind="kw:0:word"]', "重启")
        page.fill('[data-bind="kw:0:note"]', "把断了很久的早起捡回来。")
        page.fill('[data-bind="kw:1:word"]', "试错")
        page.fill('[data-bind="kw:2:word"]', "出发")
        page.screenshot(path=str(SHOTS / "editor-step2-desktop.png"), full_page=True)
        page.click("#btn-next")

        # --- 第 3 章 数字 ---
        # 第一组可能已被分析填入，统一覆盖
        page.fill('[data-bind="num:0:value"]', "86")
        page.fill('[data-bind="num:0:unit"]', "公里")
        page.fill('[data-bind="num:0:label"]', "跑过的路")
        page.fill('[data-bind="num:1:value"]', "12")
        page.fill('[data-bind="num:1:unit"]', "本")
        page.fill('[data-bind="num:1:label"]', "读完的书")
        page.click('[data-act="num-add"]')
        page.wait_for_timeout(100)
        print("number rows:", page.eval_on_selector_all(".nrow", "els => els.length"))
        page.fill('[data-bind="num:3:value"]', "3")
        page.fill('[data-bind="num:3:unit"]', "座")
        page.fill('[data-bind="num:3:label"]', "去过的城市")
        page.click("#btn-next")

        # --- 第 4 章 高光 ---
        page.select_option('[data-bind="hl:0:month"]', "03")
        page.fill('[data-bind="hl:0:title"]', "第一次把课设做完并跑通了")
        page.fill('[data-bind="hl:0:note"]', "凌晨两点，屏幕上的灯终于亮起来。")
        page.click('[data-act="hl-add"]')
        page.wait_for_timeout(100)
        page.select_option('[data-bind="hl:3:month"]', "07")
        page.fill('[data-bind="hl:3:title"]', "一个人去看了海")
        page.fill('[data-bind="hl:3:note"]', "海风很咸，把没想明白的事都想了一遍。")
        page.click("#btn-next")

        # --- 第 5 章 年度最爱 ---
        page.fill('[data-bind="fav:0:name"]', "《也许你该找个人聊聊》")
        page.fill('[data-bind="fav:0:note"]', "第二次才读懂自己。")
        page.click("#btn-next")

        # --- 第 6 章 照片 ---
        print("step title:", page.inner_text("#step-panel h2"))
        page.set_input_files("#photo-file", str(TMP / "test_photo.jpg"))
        page.wait_for_timeout(700)
        print("photo count:", page.eval_on_selector_all(".photo-item", "els => els.length"))
        if page.query_selector(".photo-item input"):
            page.fill(".photo-item input", "那天的海")
        page.screenshot(path=str(SHOTS / "editor-step6-desktop.png"), full_page=True)
        page.click("#btn-next")

        # --- 第 7 章 信 ---
        page.fill('[data-bind="letter"]', "明年的你：\n\n别急，慢慢来。\n\n2026 年的测试小鱼")
        page.screenshot(path=str(SHOTS / "editor-step7-desktop.png"), full_page=True)
        page.click("#btn-next")
        page.wait_for_timeout(600)

        print("report visible:", not page.eval_on_selector("#view-report", "el => el.hidden"))
        print("report text includes name:", "测试小鱼" in page.inner_text("#report"))
        print("chapters:", page.eval_on_selector_all("#report .ch-titles h2", "els => els.map(e => e.innerText)"))
        print("report height:", page.eval_on_selector("#report", "el => Math.round(el.getBoundingClientRect().height)"))
        page.screenshot(path=str(SHOTS / "flow-report-top.png"))

        # 慢慢滚一遍，触发动画
        h = page.eval_on_selector("#report", "el => el.getBoundingClientRect().height")
        y = 0
        while y < h:
            page.evaluate("(y) => window.scrollTo(0, y)", y)
            page.wait_for_timeout(90)
            y += 650
        page.wait_for_timeout(500)
        page.evaluate("window.scrollTo(0, 0)")
        page.wait_for_timeout(200)
        page.screenshot(path=str(SHOTS / "flow-report-full.png"), full_page=True)

        # --- 导出 HTML ---
        with page.expect_download(timeout=30000) as dl:
            page.click("#tb-html")
        d = dl.value
        html_path = TMP / "exported-annual-issue.html"
        d.save_as(str(html_path))
        print("downloaded html:", d.suggested_filename, html_path.stat().st_size)

        # --- 导出长图 ---
        with page.expect_download(timeout=180000) as dl2:
            page.click("#tb-png")
        d2 = dl2.value
        png_path = TMP / "exported-annual-issue.png"
        d2.save_as(str(png_path))
        print("downloaded png:", d2.suggested_filename, png_path.stat().st_size)
        page.wait_for_timeout(600)
        print("after export btn:", page.inner_text("#tb-png"))
        print("export class removed:", page.eval_on_selector("#report", "el => el.className"))

        # --- 离线打开导出 HTML ---
        page2 = ctx.new_page()
        errs2 = []
        page2.on("console", lambda msg: errs2.append(f"console.{msg.type}: {msg.text}") if msg.type == "error" else None)
        page2.on("pageerror", lambda e: errs2.append("pageerror: " + str(e)))
        page2.goto(html_path.as_uri())
        page2.wait_for_timeout(600)
        print("export page title:", page2.title())
        print("export page errors:", errs2)
        print("export page has name:", "测试小鱼" in page2.inner_text("body"))
        page2.screenshot(path=str(SHOTS / "exported-html-top.png"))
        page2.close()

        print("errors:", errors)
        browser.close()


if __name__ == "__main__":
    run()
