# vendor/tesseract —— 截图导入用的本地 OCR 组件

按需加载（不内联进 index.html）；需要 `python serve.py` 在 127.0.0.1:8765 把这些文件发出来。
2026-12-29 从 unpkg.com 与 tessdata.projectnaptha.com 下载。

| 文件 | 来源 | 许可 |
|---|---|---|
| tesseract.min.js、worker.min.js | [tesseract.js](https://github.com/naptha/tesseract.js) v7.0.0 | Apache-2.0 |
| tesseract-core-simd-lstm.wasm.js | [tesseract.js-core](https://github.com/naptha/tesseract.js-core) v7.0.0 | Apache-2.0 |
| chi_sim.traineddata.gz、eng.traineddata.gz | [tessdata_fast](https://github.com/tesseract-ocr/tessdata_fast) 4.0.0（projectnaptha 镜像） | Apache-2.0 |

说明：只用了 `chi_sim+eng`、OEM 1（LSTM），WebAssembly 内核是 SIMD 版（现代 Chrome / Edge 支持）。
