# ahenk/ — Ahenk Cep tarayıcı motoru

Bu klasördeki dosyalar (tek değişiklik aşağıda) Ahenk deposunun `site/` klasöründen alınmıştır:
https://github.com/ozguradmin/ahenk-turkish-tts (Copyright 2026 Özgür Güler, Apache License 2.0 — bkz. `LICENSE`).

- `js/worker.js`, `js/engine.js`, `js/backend.js`, `js/randn.js`, `js/config.js`, `js/wav.js`, `js/front.js`, `js/front-native.js`
- `js/trnorm/` — trnorm-js 0.1.2 (https://github.com/ozguradmin/trnorm-js, Apache-2.0)
- `py/` — trnorm ve ahenk_front.py (JavaScript ön ucu çalışmazsa Pyodide ile yedek)

Model ağırlıkları (models/ klasörüne indirilir): **Ahenk Cep, Ahenk (https://github.com/ozguradmin/ahenk-turkish-tts), CC BY 4.0**
— https://huggingface.co/ozgurguler/ahenk-cep-tr

Ahenk'in sesi yapaydır; gerçek bir kişinin sesi değildir. Üretilen sesler paylaşılırken yapay olduğu belirtilmelidir.

## Değişiklik ve ekler (Sesli Kitaplık)

- `js/config.js`: `CDN.ortDist` artık `ahenk/ort/` klasörünü gösteriyor (internetsiz çalışma için). Başka değişiklik yok.
- `ort/`: onnxruntime-web 1.30.0 (Microsoft, MIT lisansı) — `ort.wasm.min.mjs`, `ort-wasm-simd-threaded.mjs`,
  `ort-wasm-simd-threaded.wasm`. Yalnız WebAssembly sürümü; WebGPU sürümü pakette yok.
