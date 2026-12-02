// Sesli Kitaplık — "dosyadan açılma" (file://) modu için Ahenk Cep işçisi.
// Tarayıcı file:// sayfada ağ isteklerini ve modül işçilerini engellediği için bu işçi tek bir klasik dosyaya
// paketlenir (araclar/paketle.mjs) ve sayfaya gömülür. Model ve onnxruntime'ın .wasm dosyası ağdan değil,
// sayfanın gönderdiği ArrayBuffer'lardan açılır. Mesajlaşma, ahenk/js/worker.js ile aynıdır.
//
// Gelen:  {type:'init', manifest, buffers:{text,cond,step,decoder}, wasm}   {type:'say', id, text, style, steps, speed, seed}
// Giden:  {type:'status', stage} {type:'ready', info} {type:'progress', id, ...} {type:'audio', id, audio, sampleRate}
//         {type:'error', stage?, id?, kind, message}

import * as ort from '../ahenk/ort/ort.wasm.bundle.min.mjs';
import { CepEngine, GRAPHS } from '../ahenk/js/engine.js';
import { prepare } from '../ahenk/js/front-native.js';

let engine = null;
let hazir = null;

async function baslat({ manifest, buffers, wasm }) {
  const t0 = performance.now();
  self.postMessage({ type: 'status', stage: 'sessions', threads: 1 });
  ort.env.wasm.numThreads = 1;
  ort.env.wasm.proxy = false;
  ort.env.wasm.wasmBinary = wasm;
  const opts = { executionProviders: ['wasm'], graphOptimizationLevel: 'all', logSeverityLevel: 3 };
  const sessions = {};
  for (const g of GRAPHS) sessions[g] = await ort.InferenceSession.create(new Uint8Array(buffers[g]), opts);
  const vocab = manifest.vocab;
  engine = new CepEngine(ort, sessions, manifest, async (text, speed) => {
    try {
      return prepare(text, speed, vocab);
    } catch (e) {
      e.where = 'front';
      throw e;
    }
  });
  await engine.say('Merhaba.', { steps: 2 });
  const bytes = GRAPHS.reduce((n, g) => n + buffers[g].byteLength, 0);
  self.postMessage({
    type: 'ready',
    info: { backend: 'wasm', threads: 1, variant: 'f16', bytes, fromCache: true, isolated: false, front: 'js', ms: performance.now() - t0, sampleRate: manifest.sample_rate },
  });
}

async function soyle({ id, text, style = 'neutral', steps = 16, speed = 1, seed = 0 }) {
  await hazir;
  const out = await engine.say(text, {
    style, steps, cfg: 2.0, speed, seed,
    onProgress: (p) => self.postMessage({ type: 'progress', id, ...p }),
  });
  self.postMessage({ type: 'audio', id, audio: out.audio, sampleRate: out.sampleRate, spoken: out.spoken }, [out.audio.buffer]);
}

function tur(e) {
  const m = String((e && e.message) || e);
  if (/memory|allocation|RangeError/i.test(m)) return 'memory';
  return 'engine';
}

self.onmessage = ({ data }) => {
  if (data.type === 'init') {
    hazir = baslat(data);
    hazir.catch((e) => { console.error(e); self.postMessage({ type: 'error', stage: 'init', kind: tur(e), message: String(e?.message || e) }); });
  } else if (data.type === 'say') {
    soyle(data).catch((e) => { console.error(e); self.postMessage({ type: 'error', id: data.id, kind: tur(e), message: String(e?.message || e), broken: e?.where !== 'front' && tur(e) === 'memory' }); });
  }
};
