/*! coi-serviceworker v0.1.7 - Guido Zuidhof and contributors, licensed under MIT */
/* Sesli Kitaplık için değiştirildi: çevrimdışı önbellek eklendi (aynı MIT lisansı). */
let coepCredentialless = false;
if (typeof window === 'undefined') {
    // ---- Sesli Kitaplık eklemesi: internetsiz çalışma (önbellek) + COOP/COEP başlıkları ----
    // Büyük ve değişmeyen dosyalar (model, onnxruntime, yazı tipleri) "önce önbellek"; uygulama dosyaları
    // "önce ağ, olmazsa önbellek" (çevrimiçiyken güncel kalır, çevrimdışıyken önbellekten açılır).
    const KABUK = 'sk-kabuk-v4';
    const BUYUK = 'sk-buyuk-v2';
    const BUYUK_DESEN = /\/(models|ahenk\/ort|fonts)\//;
    const KABUK_DOSYALAR = [
        './', 'index.html', 'manifest.webmanifest', 'ikon-192.png', 'ikon-512.png', 'css/stil.css',
        'js/uygulama.paket.js', 'klasor-listesi.js',
        'ahenk/js/worker.js', 'ahenk/js/engine.js', 'ahenk/js/backend.js', 'ahenk/js/randn.js', 'ahenk/js/config.js',
        'ahenk/js/wav.js', 'ahenk/js/front.js', 'ahenk/js/front-native.js',
        'ahenk/js/trnorm/index.js', 'ahenk/js/trnorm/casing.js', 'ahenk/js/trnorm/itn.js', 'ahenk/js/trnorm/lexicon.js',
        'ahenk/js/trnorm/normalizer.js', 'ahenk/js/trnorm/numbers.js', 'ahenk/js/trnorm/py.js',
        'ahenk/js/trnorm/unassigned.js', 'ahenk/js/trnorm/case_tables.js',
        'sesler/liste.json', 'hikayeler/liste.json',
    ];
    const BUYUK_DOSYALAR = [
        'fonts/fonts.css', 'fonts/nunito-latin-wght-normal.woff2', 'fonts/nunito-latin-ext-wght-normal.woff2',
        'fonts/baloo-2-latin-wght-normal.woff2', 'fonts/baloo-2-latin-ext-wght-normal.woff2',
        'ahenk/ort/ort.wasm.min.mjs', 'ahenk/ort/ort-wasm-simd-threaded.mjs', 'ahenk/ort/ort-wasm-simd-threaded.wasm',
        'models/ahenk-cep.json', 'models/text.f16.onnx', 'models/cond.f16.onnx', 'models/step.f16.onnx', 'models/decoder.f16.onnx',
    ];
    const tam = (yol) => new URL(yol, self.registration.scope).href;

    async function teker(onbellek, adresler) {
        // biri eksikse (örn. henüz yüklenmemiş bir model) ötekiler yine önbelleğe girsin
        await Promise.all(adresler.map(async (a) => {
            try {
                if (await onbellek.match(a)) return;
                const r = await fetch(a, { cache: 'no-cache' });
                if (r.ok) await onbellek.put(a, r);
            } catch (e) { /* çevrimdışı ya da yok */ }
        }));
    }
    async function klasorDosyalari(klasor) {
        try {
            const r = await fetch(tam(klasor + '/liste.json'), { cache: 'no-cache' });
            if (!r.ok) return [];
            const liste = await r.json();
            return liste.map((o) => tam(klasor + '/' + o.dosya.split('/').map(encodeURIComponent).join('/')));
        } catch (e) { return []; }
    }
    async function hepsiniOnbellege() {
        const kabuk = await caches.open(KABUK);
        await teker(kabuk, KABUK_DOSYALAR.map(tam));
        await teker(kabuk, await klasorDosyalari('hikayeler'));
        await teker(await caches.open(BUYUK), BUYUK_DOSYALAR.map(tam));
        await teker(kabuk, await klasorDosyalari('sesler'));
    }

    self.addEventListener("install", (event) => {
        self.skipWaiting();
        event.waitUntil(hepsiniOnbellege());
    });
    self.addEventListener("activate", (event) => event.waitUntil((async () => {
        for (const ad of await caches.keys()) if (ad.startsWith('sk-') && ad !== KABUK && ad !== BUYUK) await caches.delete(ad);
        await self.clients.claim();
    })()));

    self.addEventListener("message", (ev) => {
        if (!ev.data) {
            return;
        } else if (ev.data.type === "deregister") {
            self.registration
                .unregister()
                .then(() => {
                    return self.clients.matchAll();
                })
                .then(clients => {
                    clients.forEach((client) => client.navigate(client.url));
                });
        } else if (ev.data.type === "coepCredentialless") {
            coepCredentialless = ev.data.value;
        } else if (ev.data.type === "onbellekYenile") {
            ev.waitUntil(hepsiniOnbellege());
        }
    });

    function basliklar(response) {
        if (response.status === 0) return response;
        const newHeaders = new Headers(response.headers);
        newHeaders.set("Cross-Origin-Embedder-Policy", coepCredentialless ? "credentialless" : "require-corp");
        if (!coepCredentialless) newHeaders.set("Cross-Origin-Resource-Policy", "cross-origin");
        newHeaders.set("Cross-Origin-Opener-Policy", "same-origin");
        return new Response(response.body, { status: response.status, statusText: response.statusText, headers: newHeaders });
    }

    // Ses dosyaları "Range" ile istenir; önbellekteki tam dosyadan istenen parçayı (206) üret.
    async function parcaYanit(request, cached) {
        const aralik = request.headers.get('range');
        if (!aralik) return cached;
        const m = /bytes=(\d*)-(\d*)/.exec(aralik);
        if (!m) return cached;
        const veri = await cached.arrayBuffer();
        const bas = m[1] ? Number(m[1]) : Math.max(0, veri.byteLength - Number(m[2]));
        const son = m[1] && m[2] ? Math.min(Number(m[2]), veri.byteLength - 1) : veri.byteLength - 1;
        const h = new Headers(cached.headers);
        h.set('Content-Range', `bytes ${bas}-${son}/${veri.byteLength}`);
        h.set('Content-Length', String(son - bas + 1));
        return new Response(veri.slice(bas, son + 1), { status: 206, statusText: 'Partial Content', headers: h });
    }

    async function yanitla(event) {
        const r = event.request;
        const url = new URL(r.url);
        const ayniKaynak = url.origin === self.location.origin;
        const request = (coepCredentialless && r.mode === "no-cors") ? new Request(r, { credentials: "omit" }) : r;
        if (r.method !== 'GET' || !ayniKaynak || url.pathname.endsWith('/coi-serviceworker.js')) {
            return fetch(request);
        }
        const anahtar = url.origin + url.pathname; // ?models=… gibi ekleri yok say
        const buyuk = BUYUK_DESEN.test(url.pathname);
        const onbellek = await caches.open(buyuk ? BUYUK : KABUK);
        const bul = async () => (await onbellek.match(anahtar)) || (await caches.match(anahtar)) ||
            (r.mode === 'navigate' ? await caches.match(tam('index.html')) : undefined);

        if (buyuk) {
            const c = await bul();
            if (c) return parcaYanit(r, c);
        }
        try {
            const yanit = await fetch(request);
            if (yanit.ok && yanit.status === 200 && !r.headers.get('range')) {
                onbellek.put(anahtar, yanit.clone()).catch(() => {});
            }
            return yanit;
        } catch (e) {
            const c = await bul();
            if (c) return parcaYanit(r, c);
            throw e;
        }
    }

    self.addEventListener("fetch", function (event) {
        const r = event.request;
        if (r.cache === "only-if-cached" && r.mode !== "same-origin") {
            return;
        }
        event.respondWith(yanitla(event).then(basliklar).catch((e) => {
            console.error(e);
            return new Response('Çevrimdışı: bu dosya önbellekte yok.', { status: 504, headers: { 'content-type': 'text/plain; charset=utf-8' } });
        }));
    });

} else {
    (() => {
        const reloadedBySelf = window.sessionStorage.getItem("coiReloadedBySelf");
        window.sessionStorage.removeItem("coiReloadedBySelf");
        const coepDegrading = (reloadedBySelf == "coepdegrade");

        // You can customize the behavior of this script through a global `coi` variable.
        const coi = {
            shouldRegister: () => !reloadedBySelf,
            shouldDeregister: () => false,
            coepCredentialless: () => true,
            coepDegrade: () => true,
            doReload: () => window.location.reload(),
            quiet: false,
            ...window.coi
        };

        const n = navigator;
        const controlling = n.serviceWorker && n.serviceWorker.controller;

        // Record the failure if the page is served by serviceWorker.
        if (controlling && !window.crossOriginIsolated) {
            window.sessionStorage.setItem("coiCoepHasFailed", "true");
        }
        const coepHasFailed = window.sessionStorage.getItem("coiCoepHasFailed");

        if (controlling) {
            // Reload only on the first failure.
            const reloadToDegrade = coi.coepDegrade() && !(
                coepDegrading || window.crossOriginIsolated
            );
            n.serviceWorker.controller.postMessage({
                type: "coepCredentialless",
                value: (reloadToDegrade || coepHasFailed && coi.coepDegrade())
                    ? false
                    : coi.coepCredentialless(),
            });
            if (reloadToDegrade) {
                !coi.quiet && console.log("Reloading page to degrade COEP.");
                window.sessionStorage.setItem("coiReloadedBySelf", "coepdegrade");
                coi.doReload("coepdegrade");
            }

            if (coi.shouldDeregister()) {
                n.serviceWorker.controller.postMessage({ type: "deregister" });
            }
        }

        // If we're already coi: do nothing. Perhaps it's due to this script doing its job, or COOP/COEP are
        // already set from the origin server. Also if the browser has no notion of crossOriginIsolated, just give up here.
        if (window.crossOriginIsolated !== false || !coi.shouldRegister()) return;

        if (!window.isSecureContext) {
            !coi.quiet && console.log("COOP/COEP Service Worker not registered, a secure context is required.");
            return;
        }

        // In some environments (e.g. Firefox private mode) this won't be available
        if (!n.serviceWorker) {
            !coi.quiet && console.error("COOP/COEP Service Worker not registered, perhaps due to private mode.");
            return;
        }

        n.serviceWorker.register(window.document.currentScript.src).then(
            (registration) => {
                !coi.quiet && console.log("COOP/COEP Service Worker registered", registration.scope);

                registration.addEventListener("updatefound", () => {
                    !coi.quiet && console.log("Reloading page to make use of updated COOP/COEP Service Worker.");
                    window.sessionStorage.setItem("coiReloadedBySelf", "updatefound");
                    coi.doReload();
                });

                // If the registration is active, but it's not controlling the page
                if (registration.active && !n.serviceWorker.controller) {
                    !coi.quiet && console.log("Reloading page to make use of COOP/COEP Service Worker.");
                    window.sessionStorage.setItem("coiReloadedBySelf", "notcontrolling");
                    coi.doReload();
                }
            },
            (err) => {
                !coi.quiet && console.error("COOP/COEP Service Worker failed to register:", err);
            }
        );
    })();
}
