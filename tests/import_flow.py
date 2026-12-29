import pathlib, sys, json
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / ".pylibs"))
from playwright.sync_api import sync_playwright

SHOTS = ROOT / "screenshots"
URL = (ROOT / "index.html").as_uri()

BI_TEXT = (
    "今年你在B站看了 320 小时\n"
    "共观看 1234 个视频\n"
    "发过 56 条弹幕\n"
    "最常看的分区 知识\n"
    "年度UP主 老师好我叫何同学\n"
    "年度视频 《我的年度总结》\n"
    "年度关键词 学习 编程\n"
    "年度参考：你一共收藏了 88 个视频\n"
)

NE_TEXT = (
    "2026 年度听歌报告\n"
    "今年你和网易云音乐一起听了 1234 小时\n"
    "一共听过 5678 首歌曲\n"
    "你的年度歌手是 周杰伦\n"
    "年度歌曲 《晴天》\n"
    "最常听的时间是 深夜\n"
    "年度关键词 单曲循环\n"
)


def state(page):
    raw = page.evaluate("localStorage.getItem('annual-issue.draft.v1')")
    return json.loads(raw) if raw else None


def run():
    with sync_playwright() as p:
        b = p.chromium.launch(channel="msedge", headless=True)
        ctx = b.new_context(viewport={"width": 1440, "height": 900})
        page = ctx.new_page()
        errs = []
        ext = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.on("console", lambda m: errs.append("console." + m.type + ": " + m.text[:200]) if m.type == "error" else None)
        page.on("request", lambda r: ext.append(r.url) if r.url.startswith("http") else None)
        page.goto(URL); page.wait_for_timeout(300)
        page.evaluate("localStorage.clear()")
        page.reload(); page.wait_for_timeout(300)

        # —— 从落地页的入口进 ——
        page.click('#view-landing [data-open-import="bilibili"]')
        page.wait_for_timeout(300)
        print("landing entry -> editor:", not page.eval_on_selector("#view-editor", "el=>el.hidden"),
              "| modal:", not page.eval_on_selector("#import-modal", "el=>el.hidden"))
        page.screenshot(path=str(SHOTS / "import-modal-desktop.png"))

        # —— B站文字导入 ——
        page.fill("#import-text", BI_TEXT)
        page.click("#import-run")
        page.wait_for_timeout(400)
        titles = page.eval_on_selector_all("#import-result .ana-title", "els=>els.map(e=>e.innerText.replace(/\\n/g,' / '))")
        txts = page.eval_on_selector_all("#import-result .ana-item .txt", "els=>els.map(e=>e.innerText.replace(/\\n/g,' '))")
        print("BILI titles:", titles)
        print("BILI items:", txts)
        page.screenshot(path=str(SHOTS / "import-bili-text-result.png"))
        page.click("#import-apply-all")
        page.wait_for_timeout(700)
        st = state(page)
        print("after apply-all:")
        print("  numbers:", st["numbers"])
        print("  keywords:", [k["word"] for k in st["keywords"]])
        print("  favourites:", st["favourites"])
        print("  highlights:", [h["title"] for h in st["highlights"]])
        page.click("#import-close"); page.wait_for_timeout(200)
        page.evaluate("localStorage.clear()")
        page.reload(); page.wait_for_timeout(300)

        # —— 网易云文字导入（从落地页入口进，干净草稿）——
        page.click('#view-landing [data-open-import="netease"]')
        page.wait_for_timeout(250)
        print("tab on:", page.eval_on_selector("#import-tabs button.on", "el=>el.innerText"))
        page.fill("#import-text", NE_TEXT)
        page.click("#import-run"); page.wait_for_timeout(400)
        print("NETEASE titles:", page.eval_on_selector_all("#import-result .ana-title", "els=>els.map(e=>e.innerText.replace(/\\n/g,' / '))"))
        print("NETEASE items:", page.eval_on_selector_all("#import-result .ana-item .txt", "els=>els.map(e=>e.innerText.replace(/\\n/g,' '))"))
        page.screenshot(path=str(SHOTS / "import-netease-text-result.png"))
        # 单点：给歌手 / 歌 各点一次
        for btn in page.query_selector_all('#import-result button[data-imp="fav"]'):
            btn.click(); page.wait_for_timeout(80)
        page.wait_for_timeout(600)
        st = state(page)
        print("  favourites after:", st["favourites"])
        print("  numbers:", [(n["value"], n["unit"], n["label"]) for n in st["numbers"]])
        print("  keywords:", [k["word"] for k in st["keywords"]])

        # —— 截图 OCR（完全内嵌：file:// 页面、不开任何服务、不联网）——
        page.click("#import-close"); page.wait_for_timeout(150)
        page.click('.import-bar [data-open-import="bilibili"]')
        page.wait_for_timeout(200)
        page.set_input_files("#import-files", str(ROOT / ".tmp" / "sample-bili-report.png"))
        page.wait_for_timeout(400)
        print("thumbs:", page.eval_on_selector_all(".import-thumb", "els=>els.length"),
              "| run label:", page.inner_text("#import-run"))
        page.click("#import-run")
        page.wait_for_selector("#import-result .ana-title", timeout=180000)
        ocr_text = page.input_value("#import-text")
        print("OCR textarea first 300:", ocr_text[:300].replace("\n", " | "))
        print("BILI OCR result items:", page.eval_on_selector_all("#import-result .ana-item .txt", "els=>els.map(e=>e.innerText.replace(/\\n/g,' '))"))
        page.screenshot(path=str(SHOTS / "import-bili-ocr-result.png"))

        page.click("#import-close"); page.wait_for_timeout(150)
        page.click('.import-bar [data-open-import="netease"]')
        page.wait_for_timeout(200)
        page.set_input_files("#import-files", str(ROOT / ".tmp" / "sample-netease-report.png"))
        page.wait_for_timeout(400)
        page.click("#import-run")
        page.wait_for_selector("#import-result .ana-title", timeout=180000)
        print("NETEASE OCR textarea first 300:", page.input_value("#import-text")[:300].replace("\n", " | "))
        print("NETEASE OCR result items:", page.eval_on_selector_all("#import-result .ana-item .txt", "els=>els.map(e=>e.innerText.replace(/\\n/g,' '))"))
        page.screenshot(path=str(SHOTS / "import-netease-ocr-result.png"))

        print("external http requests during whole run:", ext)
        print("errors:", errs)
        ctx.close(); b.close()


if __name__ == "__main__":
    run()
