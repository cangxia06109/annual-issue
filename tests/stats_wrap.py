import pathlib, sys, json
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / ".pylibs"))
from playwright.sync_api import sync_playwright

URL = (ROOT / "index.html").as_uri()
SHOTS = ROOT / "screenshots"
DRAFT = {
    "v": 1, "year": "2026", "name": "小测", "motto": "一年一页。",
    "keywords": [{"word": "重启", "note": ""}, {"word": "", "note": ""}, {"word": "", "note": ""}],
    "numbers": [
        {"value": "1197", "unit": "小时", "label": "b站观看时长"},
        {"value": "599", "unit": "小时", "label": "网易云音乐时长"},
        {"value": "9.4", "unit": "kg", "label": "减掉的体重"},
        {"value": "3", "unit": "次", "label": "参加的比赛"}
    ],
    "highlights": [{"month": "11", "title": "第三次站上赛场", "note": "每次都紧张，但三次都上场了。"}],
    "favourites": [], "photos": [], "letter": "", "theme": "paper"
}

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    for w, h in ((390, 844), (600, 900), (800, 900), (1440, 900)):
        ctx = b.new_context(viewport={"width": w, "height": h})
        page = ctx.new_page()
        errs = []
        page.on("pageerror", lambda e: errs.append(str(e)))
        page.goto(URL); page.wait_for_timeout(250)
        page.evaluate("d => localStorage.setItem('annual-issue.draft.v1', JSON.stringify(d))", DRAFT)
        page.reload(); page.wait_for_timeout(300)
        page.click("#cta-start"); page.wait_for_timeout(200)
        page.click('#stepper button[data-step="6"]'); page.wait_for_timeout(150)
        page.click("#btn-next"); page.wait_for_timeout(400)
        page.evaluate("window.scrollTo(0, document.querySelector('.stats').getBoundingClientRect().top + window.scrollY - 100)")
        page.wait_for_timeout(1600)
        info = page.evaluate("""() => Array.from(document.querySelectorAll('#report .stat')).map(s => {
            const v = s.querySelector('.stat-value');
            const u = s.querySelector('.stat-unit');
            const r = v.getBoundingClientRect(), sr = s.getBoundingClientRect();
            return {
              text: v.textContent, cls: v.className,
              h: Math.round(r.height), w: Math.round(r.width),
              statW: Math.round(sr.width),
              rightOverflow: Math.round(r.right - sr.right),
              oneLine: r.height <= parseFloat(getComputedStyle(v).fontSize) * 1.35,
              unitTop: u ? Math.round(u.getBoundingClientRect().top - r.top) : null
            };
        })""")
        print("=== width", w)
        for it in info: print("   ", it)
        page.screenshot(path=str(SHOTS / ("stats-fixed-%d.png" % w)))
        print("   errors:", errs)
        ctx.close()
    b.close()
