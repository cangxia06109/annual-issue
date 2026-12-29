import pathlib, sys, base64, struct
HERE = pathlib.Path(__file__).resolve().parent
ROOT = HERE.parent
sys.path.insert(0, str(ROOT / ".pylibs"))
from playwright.sync_api import sync_playwright

URL = (ROOT / "index.html").as_uri()
TMP = ROOT / ".tmp"

MOCK = """
(function(){
  window.__androidSaves = {};
  window.__androidSaveOrder = [];
  window.__androidSeq = 0;
  window.AndroidFile = {
    beginFile: function(name, mime){
      var id = 't' + (++window.__androidSeq);
      window.__androidSaves[id] = { name: name, mime: mime, chunks: [], done: false };
      window.__androidSaveOrder.push(id);
      return id;
    },
    writeBase64: function(id, chunk){
      var s = window.__androidSaves[id];
      if (!s || s.cancelled) return false;
      s.chunks.push(chunk);
      return true;
    },
    endFile: function(id){
      var s = window.__androidSaves[id];
      if (!s) return '';
      s.done = true;
      return '下载/年度特刊';
    },
    cancelFile: function(id){ var s = window.__androidSaves[id]; if (s) s.cancelled = true; }
  };
})();
"""

with sync_playwright() as p:
    b = p.chromium.launch(channel="msedge", headless=True)
    ctx = b.new_context(viewport={"width": 1280, "height": 900})
    page = ctx.new_page()
    errs = []
    page.on("pageerror", lambda e: errs.append(str(e)))
    page.on("console", lambda m: errs.append("console." + m.type + ": " + m.text[:200]) if m.type == "error" else None)
    page.add_init_script(script=MOCK)
    page.goto(URL); page.wait_for_timeout(300)
    page.click("#cta-sample"); page.wait_for_timeout(600)

    # —— 长图：走 AndroidFile 桥 ——
    page.click("#tb-png")
    page.wait_for_function("window.__androidSaveOrder.length >= 1 && window.__androidSaves[window.__androidSaveOrder[0]].done", timeout=120000)
    page.wait_for_timeout(300)
    print("toast after png:", page.inner_text("#toast"))
    meta = page.evaluate("""() => {
      const id = window.__androidSaveOrder[0]; const s = window.__androidSaves[id];
      const b64 = s.chunks.join(''); const bin = atob(b64); const u = new Uint8Array(bin.length);
      for (let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i);
      return { name: s.name, mime: s.mime, chunks: s.chunks.length, size: u.length,
               png: u[0]===137 && u[1]===80 && u[2]===78 && u[3]===71,
               w: (u[16]<<24)|(u[17]<<16)|(u[18]<<8)|u[19], h: (u[20]<<24)|(u[21]<<16)|(u[22]<<8)|u[23], b64 };
    }""")
    print("png meta:", {k: meta[k] for k in ("name","mime","chunks","size","png","w","h")})
    (TMP / "mock-android-export.png").write_bytes(base64.b64decode(meta["b64"]))

    # —— 单文件 HTML：走 AndroidFile 桥 ——
    page.click("#tb-html")
    page.wait_for_function("window.__androidSaveOrder.length >= 2 && window.__androidSaves[window.__androidSaveOrder[1]].done", timeout=30000)
    page.wait_for_timeout(300)
    print("toast after html:", page.inner_text("#toast"))
    html_meta = page.evaluate("""() => {
      const id = window.__androidSaveOrder[1]; const s = window.__androidSaves[id];
      const bin = atob(s.chunks.join('')); const u = new Uint8Array(bin.length);
      for (let i=0;i<bin.length;i++) u[i] = bin.charCodeAt(i);
      const txt = new TextDecoder('utf-8').decode(u);
      return { name: s.name, mime: s.mime, chunks: s.chunks.length, size: u.length,
               ok: txt.indexOf('<!doctype html>')===0, hasName: txt.indexOf('小鱼')>=0, tail: txt.slice(-140) };
    }""")
    print("html meta:", {k: html_meta[k] for k in ("name","mime","chunks","size","ok","hasName")})
    print("html tail:", html_meta["tail"].replace("\n", " ")[:120])
    print("errors:", errs)
    ctx.close(); b.close()
