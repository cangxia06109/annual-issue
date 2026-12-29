#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""年度特刊 · 打包脚本

生成（全在 发布/ 下）：
  - 年度特刊-v1.2.zip           分享包：年度特刊.html + 使用说明.txt + 样刊封面.png
  - 年度特刊-v1.2-源码包.zip    源码 + vendor + tests + 文档 + 关键截图 + index.html
  - 年度特刊-v1.2/              解压好的分享包目录，方便直接看
  - SHA256.txt

用法： python make_release.py
"""
import hashlib
import pathlib
import shutil
import zipfile

ROOT = pathlib.Path(__file__).resolve().parent
VERSION = "1.2"
DIST = "年度特刊-v" + VERSION
OUT = ROOT / "发布"

USAGE = """年度特刊 · v1.2
================

【怎么打开】
电脑：双击「年度特刊.html」，用 Chrome 或 Edge 打开（越新越好）。
安卓手机：把「年度特刊-v1.2.apk」发到手机、点开安装（第一次要允许安装未知来源应用）。
不用安装、不用联网、不用登录；所有内容只存在你自己的浏览器 / 手机里。
网页文件约 10 MB —— 截图识别（OCR）用的组件和中英文模型都内嵌在里面，所以大。

【七章问卷】
01 封面     称呼、年份（必填）；封面语（可选）
02 三个词   3 个年度关键词，至少写 1 个；每个词可以带一句注脚
03 年度数字 数字 + 单位 + 它是什么（比如 12 本 读完的书），最多 4 组，至少 1 组
04 高光时刻 选月份 + 写那一刻 + 可选一句话，最多 4 件，至少 1 件
05 年度最爱 书 / 电影 / 歌曲 / UP主 / 地方…… 可跳过
06 年度画面 最多 3 张照片，自动压缩；可跳过
07 写给明年 给明年自己的一封信；可跳过

顶部的 01~07 可以直接点，跳着填。
桌面右边有实时封面预览；草稿自动保存（关掉再开还在），右上角「清空」可从零开始。

【导入 B站 / 网易云年报】
落地页「已经有年报了？」或编辑器上方「有现成年报？」→ 选择 B站年度报告 / 网易云年度报告。
  · 丢截图：最多 6 张，可一次选多张 / 拖进去
  · 或贴文字：把年报页面上能复制的文字贴进去
点「识别截图并提取」/「提取素材」→ 得到候选：年度数字 / 关键词 / 年度最爱 / 可用的句子
逐条点「加进数字」「＋关键词」「加进最爱」「当封面语」「当高光」，或点「全部填入草稿」。
截图识别在本机浏览器里跑，第一次等几秒；OCR 可能认错花字 / 大数字，
识别出来的文字会填在文字框里，改错后再点一次「提取素材」即可。

【生成与分享】
最后一章点右下「生成年度特刊 ✦」，往下滚着读：
  · 导出长图：1080 宽完整长图 PNG（发朋友圈 / 小红书）
  · 下载 HTML：单文件，发给朋友双击能看，带动效
    （电脑上会进「下载」文件夹；安卓上存到手机的「下载/年度特刊/」）
  · 复制分享文案
  · 纸刊 / 夜航：两套主题随时切
  · ← 重新编辑：回问卷接着改（草稿还在）

【小提示】
· 草稿存在当前浏览器里；换浏览器 / 换电脑不会同步。要带走用「导出长图」或「下载 HTML」。
· 换手机浏览器打开：把 html 文件存到手机再选浏览器打开即可（手机上的长图导出会慢一些）。
· 截图识别需要较新的 Chrome / Edge。老浏览器或 Safari 可能跑不了 OCR，但问答、生成、导出仍可用（长图导出也建议 Chrome / Edge）。
· 整个文件不发任何网络请求；你的填写内容不会上传。
"""

KEEP_SCREENSHOTS = [
    "landing-with-import.png",
    "sample-paper-full.png",
    "sample-paper-top.png",
    "sample-night-full.png",
    "flow-report-full.png",
    "import-modal-desktop.png",
    "import-bili-text-result.png",
    "import-bili-ocr-result.png",
    "stats-fixed-1440.png",
    "stats-fixed-390.png",
]

SOURCE_FILES = [
    "README.md",
    "产品方案.md",
    "调研-GitHub现成项目.md",
    "build.py",
    "make_release.py",
    "build_apk.ps1",
    "requirements-dev.txt",
    ".gitignore",
    ".nojekyll",
    "index.html",
]
SOURCE_DIRS = ["src", "vendor", "tests", "android"]


def sha256(path):
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1024 * 1024), b""):
            h.update(chunk)
    return h.hexdigest()


def main():
    if not (ROOT / "index.html").exists():
        print("index.html 不存在，先运行 python build.py")
        return 1

    OUT.mkdir(exist_ok=True)
    stage = OUT / DIST
    if stage.exists():
        shutil.rmtree(stage)
    stage.mkdir()

    # ---- 分享包 ----
    shutil.copyfile(ROOT / "index.html", stage / "年度特刊.html")
    with open(stage / "使用说明.txt", "w", encoding="utf-8-sig", newline="\r\n") as f:
        f.write(USAGE)
    shot = ROOT / "screenshots" / "sample-paper-top.png"
    if shot.exists():
        shutil.copyfile(shot, stage / "样刊封面.png")
    apk = ROOT / ("年度特刊-v%s.apk" % VERSION)
    if apk.exists():
        shutil.copyfile(apk, stage / apk.name)

    share_zip = OUT / (DIST + ".zip")
    with zipfile.ZipFile(share_zip, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for f in sorted(stage.rglob("*")):
            if f.is_file():
                z.write(f, (DIST + "/" + f.relative_to(stage).as_posix()))

    # ---- 源码包 ----
    src_zip = OUT / (DIST + "-源码包.zip")
    prefix = DIST + "-源码"
    with zipfile.ZipFile(src_zip, "w", zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        def add_file(abs_path, arc):
            z.write(abs_path, prefix + "/" + arc)

        for name in SOURCE_FILES:
            p = ROOT / name
            if p.exists():
                add_file(p, name)
        for d in SOURCE_DIRS:
            base = ROOT / d
            for f in sorted(base.rglob("*")):
                if f.is_file() and "__pycache__" not in f.parts and f.suffix != ".pyc":
                    add_file(f, d + "/" + f.relative_to(base).as_posix())
        for name in KEEP_SCREENSHOTS:
            p = ROOT / "screenshots" / name
            if p.exists():
                add_file(p, "screenshots/" + name)
        readme = OUT / "打包说明.txt"
        with open(readme, "w", encoding="utf-8") as f:
            f.write("这是年度特刊 v%s 的源码包。\n改 src/ 后运行 python build.py 重新生成 index.html。\n"
                    "运行测试需要 playwright（见 requirements-dev.txt）。\n" % VERSION)
        add_file(readme, "打包说明.txt")
        readme.unlink()

    # ---- 校验和 ----
    lines = []
    for zp in (share_zip, src_zip):
        lines.append("%s  %s" % (sha256(zp), zp.name))
    (OUT / "SHA256.txt").write_text("\n".join(lines) + "\n", encoding="utf-8")

    for zp in (share_zip, src_zip):
        print("%-36s %8.2f MB  sha256=%s" % (zp.name, zp.stat().st_size / 1024.0 / 1024.0, sha256(zp)[:16]))
    print("stage:", stage)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
