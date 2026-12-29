import pathlib, sys, json
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / ".pylibs"))
from playwright.sync_api import sync_playwright

URL = (ROOT / "index.html").as_uri()
SHOTS = ROOT / "screenshots"

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    ctx = b.new_context(viewport={"width": 1440, "height": 950})
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append("console." + m.type + ": " + m.text[:200]) if m.type == "error" else None)
    page.goto(URL); page.wait_for_timeout(300)
    page.evaluate("localStorage.clear()"); page.reload(); page.wait_for_timeout(300)
    page.click("#cta-start"); page.wait_for_timeout(200)

    # —— step 0 motto ——
    n_motto = page.eval_on_selector_all('[data-preset="motto"]', "els => els.length")
    first_motto = page.inner_text('[data-preset="motto"][data-i="0"]').strip()
    page.click('[data-preset="motto"][data-i="0"]'); page.wait_for_timeout(150)
    print("motto chips:", n_motto, "| filled:", page.input_value('[data-bind="motto"]') == first_motto, "|", page.input_value('[data-bind="motto"]'))
    page.screenshot(path=str(SHOTS / "presets-step1.png"), full_page=True)

    # —— step 1 words ——
    page.click('#stepper button[data-step="1"]'); page.wait_for_timeout(150)
    print("word chips:", page.eval_on_selector_all('[data-preset="kw"]', "els => els.length"))
    w0 = page.inner_text('[data-preset="kw"][data-i="0"]').strip()
    w1 = page.inner_text('[data-preset="kw"][data-i="1"]').strip()
    page.click('[data-preset="kw"][data-i="0"]'); page.wait_for_timeout(150)
    print("word0 filled:", page.input_value('[data-bind="kw:0:word"]') == w0, "| on:", page.eval_on_selector('[data-preset="kw"][data-i="0"]', "el=>el.classList.contains('on')"))
    page.click('[data-preset="kw"][data-i="1"]'); page.wait_for_timeout(150)
    page.click('[data-preset="kw"][data-i="0"]'); page.wait_for_timeout(150)   # toggle off
    print("toggle off word0:", repr(page.input_value('[data-bind="kw:0:word"]')), "| word1 kept:", page.input_value('[data-bind="kw:1:word"]') == w1,
          "| on:", page.eval_on_selector('[data-preset="kw"][data-i="0"]', "el=>el.classList.contains('on')"))
    page.screenshot(path=str(SHOTS / "presets-step2.png"), full_page=True)

    # —— step 2 numbers ——
    page.click('#stepper button[data-step="2"]'); page.wait_for_timeout(150)
    print("number chips:", page.eval_on_selector_all('[data-preset="number"]', "els => els.length"))
    page.click('[data-preset="number"][data-i="0"]'); page.wait_for_timeout(150)
    print("number preset -> unit:", page.input_value('[data-bind="num:0:unit"]'), "| label:", page.input_value('[data-bind="num:0:label"]'))

    # —— step 3 highlights ——
    page.click('#stepper button[data-step="3"]'); page.wait_for_timeout(150)
    moment_text = page.inner_text('[data-preset="moment"][data-i="0"]').strip()
    page.click('[data-preset="moment"][data-i="0"]'); page.wait_for_timeout(150)
    print("moment title filled:", page.input_value('[data-bind="hl:0:title"]') == moment_text, "|", moment_text)
    note_text = page.inner_text('[data-preset="momentNote"][data-i="0"]').strip()
    page.click('[data-preset="momentNote"][data-i="0"]'); page.wait_for_timeout(150)
    print("moment note filled:", page.input_value('[data-bind="hl:0:note"]') == note_text)
    page.select_option('[data-bind="hl:0:month"]', "11")
    page.screenshot(path=str(SHOTS / "presets-step4.png"), full_page=True)

    # —— step 4 favourites + note preset ——
    page.click('#stepper button[data-step="4"]'); page.wait_for_timeout(150)
    page.fill('[data-bind="fav:0:name"]', "《小王子》")
    fav_note = page.inner_text('[data-preset="favNote"][data-i="0"]').strip()
    page.click('[data-preset="favNote"][data-i="0"]'); page.wait_for_timeout(150)
    print("fav note filled:", page.input_value('[data-bind="fav:0:note"]') == fav_note)

    # —— step 5 photos + caption preset ——
    page.click('#stepper button[data-step="5"]'); page.wait_for_timeout(150)
    page.set_input_files("#photo-file", str(ROOT / ".tmp" / "test_photo.jpg"))
    page.wait_for_timeout(700)
    caption = page.inner_text('[data-preset="caption"][data-i="0"]').strip()
    page.click('[data-preset="caption"][data-i="0"]'); page.wait_for_timeout(150)
    print("caption filled:", page.input_value('[data-bind="photo:0:caption"]') == caption, "|", page.input_value('[data-bind="photo:0:caption"]'))

    # —— step 6 letter presets ——
    page.click('#stepper button[data-step="6"]'); page.wait_for_timeout(150)
    print("letter chips:", page.eval_on_selector_all('[data-preset="letter"]', "els => els.length"))
    for i in (0, 20, 30):
        page.click('[data-preset="letter"][data-i="%d"]' % i); page.wait_for_timeout(120)
    letter = page.input_value('[data-bind="letter"]')
    print("letter lines:", len(letter.split("\n")), "| sample:", letter.replace("\n", " / ")[:120])
    page.screenshot(path=str(SHOTS / "presets-step7-letter.png"), full_page=True)

    # —— persisted state ——
    page.wait_for_timeout(500)
    st = json.loads(page.evaluate("localStorage.getItem('annual-issue.draft.v1')"))
    print("persisted:", st["motto"], "| kw:", [k["word"] for k in st["keywords"]], "| num:", st["numbers"][0], "| hl:", st["highlights"][0]["title"][:12])
    print("errors:", errs)
    ctx.close(); b.close()
