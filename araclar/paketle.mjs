// Geliştirici aracı: kaynak kodu tarayıcının dosyadan (file://) da açabileceği klasik dosyalara paketler.
//   npm i esbuild@0.24.0  &&  node araclar/paketle.mjs
// Üretir: js/uygulama.paket.js (uygulama) ve ahenk/isci-dosya.js (file:// modu için Ahenk işçisi, metin olarak)
import { build } from 'esbuild';
import { writeFileSync } from 'node:fs';

const kok = new URL('..', import.meta.url).pathname;
await build({
  entryPoints: [`${kok}js/uygulama.js`], bundle: true, format: 'iife', target: 'es2020', minify: false,
  outfile: `${kok}js/uygulama.paket.js`, legalComments: 'inline',
  banner: { js: '// Sesli Kitaplık — paketlenmiş uygulama (kaynak: js/*.js, araclar/paketle.mjs ile üretildi)' },
});
const isci = await build({
  entryPoints: [`${kok}kaynak/isci-dosya.js`], bundle: true, format: 'iife', target: 'es2020', minify: true,
  write: false, legalComments: 'inline', define: { 'import.meta.url': '"file:///ahenk/"', 'location.origin': 'undefined' }, logLevel: 'error',
});
const kod = isci.outputFiles[0].text;
writeFileSync(`${kok}ahenk/isci-dosya.js`,
  `// Ahenk Cep işçisi (file:// modu): onnxruntime-web 1.30.0 (MIT) + Ahenk motoru (Apache-2.0). araclar/paketle.mjs üretir.\nwindow.AHENK_ISCI_KODU = ${JSON.stringify(kod)};\n`);
console.log('paket tamam:', (kod.length / 1e3).toFixed(0), 'KB işçi');
