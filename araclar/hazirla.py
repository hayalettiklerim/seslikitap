#!/usr/bin/env python3
"""Sesli Kitaplık hazırlık aracı (yalnızca Python standart kütüphanesi).

Ne yapar?
  1) Ahenk Cep model dosyalarını (ONNX, f16 sürümü, ~17 MB) Hugging Face'ten indirip models/ klasörüne koyar
     ve her dosyayı sha256 ile doğrular. Dosyalar zaten varsa ve doğruysa tekrar indirmez.
  2) sesler/ klasöründeki ses dosyalarının listesini sesler/liste.json olarak yazar.
  3) hikayeler/ klasöründeki .txt / .md hikâyelerin listesini hikayeler/liste.json olarak yazar.
  4) Uygulama dosyaya çift tıklanarak (file://) da açılabilsin diye gömülü kopyaları yazar:
     klasor-listesi.js, models/model-veri.js (model), ahenk/ort/ort-wasm-veri.js (ses motoru).

Kullanım (proje klasöründe):
  python3 araclar/hazirla.py              # hepsi
  python3 araclar/hazirla.py --model      # yalnız model
  python3 araclar/hazirla.py --liste      # yalnız listeler (ses ya da hikâye ekledikten sonra)

GitHub'da bu işi .github/workflows/yayinla.yml her yüklemede kendisi yapar.

Model: Ahenk Cep, Ahenk (https://github.com/ozguradmin/ahenk-turkish-tts), CC BY 4.0
"""

import argparse
import base64
import hashlib
import json
import os
import sys
import urllib.request
from pathlib import Path

KOK = Path(__file__).resolve().parent.parent
HF = "https://huggingface.co/ozgurguler/ahenk-cep-tr/resolve/main/onnx/"
MANIFEST = "ahenk-cep.json"
GRAFLAR = ["text", "cond", "step", "decoder"]
SURUM = "f16"  # uygulamanın kullandığı sürüm (ahenk/js/engine.js VARIANTS.f16)

SES_UZANTI = {".mp3", ".m4a", ".aac", ".ogg", ".oga", ".opus", ".wav", ".flac", ".webm", ".mp4"}
METIN_UZANTI = {".txt", ".md"}


def indir(url):
    req = urllib.request.Request(url, headers={"User-Agent": "sesli-kitaplik/1.0"})
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def sha(b):
    return hashlib.sha256(b).hexdigest()


def model_indir():
    hedef = KOK / "models"
    hedef.mkdir(exist_ok=True)
    yerel = hedef / MANIFEST
    if yerel.exists():
        m_bytes = yerel.read_bytes()  # depodaki model bilgisi esas alınır
        print("Model bilgisi: models/ahenk-cep.json (depodan)")
    else:
        print("Ahenk Cep model bilgisi indiriliyor...")
        m_bytes = indir(HF + MANIFEST)
        yerel.write_bytes(m_bytes)
    manifest = json.loads(m_bytes)
    toplam = 0
    for g in GRAFLAR:
        bilgi = manifest["files"][g][SURUM]
        yol = hedef / bilgi["file"]
        if yol.exists() and sha(yol.read_bytes()) == bilgi["sha256"]:
            print(f"  ✓ {bilgi['file']} zaten var")
            toplam += bilgi["bytes"]
            continue
        print(f"  ↓ {bilgi['file']} ({bilgi['bytes'] / 1e6:.1f} MB)")
        veri = indir(HF + bilgi["file"])
        if len(veri) != bilgi["bytes"] or sha(veri) != bilgi["sha256"]:
            sys.exit(f"HATA: {bilgi['file']} doğrulanamadı (boyut/sha256 tutmuyor)")
        yol.write_bytes(veri)
        toplam += len(veri)
    print(f"Model hazır: models/ ({toplam / 1e6:.1f} MB)")


def baslik_yap(ad):
    s = Path(ad).stem.replace("_", " ").replace("-", " ").strip()
    return s[:1].upper() + s[1:] if s else ad


def ses_listesi():
    klasor = KOK / "sesler"
    klasor.mkdir(exist_ok=True)
    ogeler = []
    for p in sorted(klasor.rglob("*"), key=lambda x: str(x).lower()):
        if p.is_file() and p.suffix.lower() in SES_UZANTI:
            rel = p.relative_to(klasor).as_posix()
            ogeler.append({"dosya": rel, "baslik": baslik_yap(p.name), "boyut": p.stat().st_size})
    (klasor / "liste.json").write_text(json.dumps(ogeler, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"sesler/liste.json: {len(ogeler)} ses dosyası")
    return ogeler


def hikaye_listesi():
    klasor = KOK / "hikayeler"
    klasor.mkdir(exist_ok=True)
    ogeler = []
    for p in sorted(klasor.rglob("*"), key=lambda x: str(x).lower()):
        if p.is_file() and p.suffix.lower() in METIN_UZANTI and p.name.lower() != "beni-oku.md":
            rel = p.relative_to(klasor).as_posix()
            baslik = baslik_yap(p.name)
            metin = ""
            try:
                metin = p.read_text(encoding="utf-8-sig")
            except UnicodeDecodeError:
                metin = p.read_text(encoding="cp1254", errors="replace")  # Windows Türkçe
            ilk = metin.lstrip().split("\n", 1)[0]
            if ilk.startswith("# "):
                baslik = ilk[2:].strip()
            ogeler.append({"dosya": rel, "baslik": baslik, "_metin": metin})
    temiz = [{k: v for k, v in o.items() if k != "_metin"} for o in ogeler]
    (klasor / "liste.json").write_text(json.dumps(temiz, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"hikayeler/liste.json: {len(ogeler)} hikâye dosyası")
    return ogeler


def klasor_js(sesler, hikayeler):
    """file:// modunda fetch çalışmadığı için listeler (ve hikâye metinleri) bir <script> dosyasına yazılır."""
    eklenenler = []
    try:
        eklenenler = json.loads((KOK / "eklenenler" / "liste.json").read_text(encoding="utf-8"))
    except Exception:
        pass
    veri = {
        "eklenenler": eklenenler,
        "sesler": sesler,
        "hikayeler": [{"dosya": h["dosya"], "baslik": h["baslik"], "metin": h["_metin"]} for h in hikayeler],
    }
    (KOK / "klasor-listesi.js").write_text(
        "// araclar/hazirla.py üretir; elle düzenlemeyin.\nwindow.SK_KLASOR = "
        + json.dumps(veri, ensure_ascii=False) + ";\n", encoding="utf-8")
    print("klasor-listesi.js yazıldı")


PARCA = 4 * 1024 * 1024  # GitHub web yüklemesinde sorun çıkmasın diye gömülü veriler 4 MB'lık parçalara bölünür


def parcala(veri, klasor, onek):
    """veriyi base64 parçaları olarak klasor/onek-N.js dosyalarına yazar; yolların listesini döndürür."""
    klasor.mkdir(parents=True, exist_ok=True)
    for eski in klasor.glob(f"{onek}-*.js"):
        eski.unlink()
    yollar = []
    for n, bas in enumerate(range(0, len(veri), PARCA), 1):
        b64 = base64.b64encode(veri[bas:bas + PARCA]).decode("ascii")
        ad = f"{onek}-{n}.js"
        (klasor / ad).write_text(f'(window.AHENK_PARCA = window.AHENK_PARCA || {{}})["{onek}-{n}"] = "{b64}";\n', encoding="utf-8")
        yollar.append(f"{klasor.relative_to(KOK).as_posix()}/{ad}")
    return yollar


def parcalari_dogrula(klasor, onek, beklenen):
    import re
    yollar = sorted(klasor.glob(f"{onek}-*.js"), key=lambda p: int(p.stem.rsplit("-", 1)[1]))
    if not yollar:
        return None
    veri = b"".join(base64.b64decode(re.search(r'= "([^"]*)"', p.read_text(encoding="utf-8")).group(1)) for p in yollar)
    if sha(veri) != beklenen:
        return None
    return [f"{klasor.relative_to(KOK).as_posix()}/{p.name}" for p in yollar]


def gomulu_model():
    """models/ içindeki doğrulanmış dosyaları parçalı gömülü kopyalara yazar (eksik olan atlanır; uygulama onu ister)."""
    hedef = KOK / "models"
    yerel = hedef / MANIFEST
    if not yerel.exists():
        print("UYARI: models/ahenk-cep.json yok, model-veri.js yazılmadı")
        return
    manifest = json.loads(yerel.read_bytes())
    dosyalar, eksik = {}, []
    for g in GRAFLAR:
        bilgi = manifest["files"][g][SURUM]
        yol = hedef / bilgi["file"]
        if yol.exists():
            veri = yol.read_bytes()
            if sha(veri) == bilgi["sha256"]:
                dosyalar[g] = parcala(veri, hedef / "gomulu", g)
                continue
            print(f"UYARI: {bilgi['file']} bozuk (sha256 tutmuyor), gömülmedi")
        mevcut = parcalari_dogrula(hedef / "gomulu", g, bilgi["sha256"])
        if mevcut:  # ham dosya yok ama doğru parçalar zaten var
            dosyalar[g] = mevcut
            continue
        eksik.append(bilgi["file"])
    (hedef / "model-veri.js").write_text(
        "// Ahenk Cep, Ahenk (https://github.com/ozguradmin/ahenk-turkish-tts), CC BY 4.0 — araclar/hazirla.py üretir.\n"
        "// Model, models/gomulu/ klasöründeki parçalardan yüklenir.\n"
        "window.AHENK_MODEL = " + json.dumps({"manifest": manifest, "parcalar": dosyalar}) + ";\n", encoding="utf-8")
    print(f"models/model-veri.js yazıldı ({len(dosyalar)}/4 dosya gömülü" + (f"; eksik: {', '.join(eksik)}" if eksik else "") + ")")


def gomulu_wasm():
    wasm = KOK / "ahenk" / "ort" / "ort-wasm-simd-threaded.wasm"
    hedef = KOK / "ahenk" / "ort" / "ort-wasm-veri.js"
    if not wasm.exists():
        return  # ham .wasm yok: depodaki parçalar kullanılır
    eski_buyuk = hedef.exists() and hedef.stat().st_size > 1_000_000
    if hedef.exists() and not eski_buyuk and hedef.stat().st_mtime >= wasm.stat().st_mtime:
        return
    yollar = parcala(wasm.read_bytes(), KOK / "ahenk" / "ort" / "gomulu", "wasm")
    hedef.write_text("// onnxruntime-web 1.30.0 (MIT) .wasm dosyası, file:// modu için parçalı olarak gömülü (ahenk/ort/gomulu/).\n"
                     "window.AHENK_WASM_PARCALAR = " + json.dumps(yollar) + ";\n", encoding="utf-8")
    print(f"ahenk/ort/ort-wasm-veri.js yazıldı ({len(yollar)} parça)")


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--model", action="store_true", help="yalnız model dosyalarını indir")
    ap.add_argument("--liste", action="store_true", help="yalnız ses/hikâye listelerini yaz")
    a = ap.parse_args()
    hepsi = not (a.model or a.liste)
    if hepsi or a.liste:
        klasor_js(ses_listesi(), hikaye_listesi())
    if hepsi or a.model:
        try:
            model_indir()
        except Exception as e:  # internet yoksa ya da Hugging Face erişilemezse eldekilerle devam
            print(f"UYARI: model indirilemedi ({e}); models/ içindekiler kullanılacak")
        gomulu_model()
        gomulu_wasm()


if __name__ == "__main__":
    os.chdir(KOK)
    main()
