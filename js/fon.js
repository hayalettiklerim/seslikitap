// Fon sesleri: hepsi Web Audio ile kodla üretilir (dosya yok, internetsiz çalışır).
// tur: 'kapali' | 'muzik' | 'yagmur' | 'orman' | 'deniz'

let ctx = null;
let ana = null;
let aktif = null; // { tur, durdur() }
let seviye = 0.5;

function baglam() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return null;
    ctx = new AC();
    ana = ctx.createGain();
    ana.gain.value = 0;
    ana.connect(ctx.destination);
  }
  return ctx;
}

function gurultu(sure = 2, tur = 'beyaz') {
  const b = ctx.createBuffer(1, ctx.sampleRate * sure, ctx.sampleRate);
  const d = b.getChannelData(0);
  let son = 0;
  for (let i = 0; i < d.length; i++) {
    const w = Math.random() * 2 - 1;
    if (tur === 'kahve') { son = (son + 0.02 * w) / 1.02; d[i] = son * 3.5; } else d[i] = w;
  }
  return b;
}
function dongu(buffer) {
  const s = ctx.createBufferSource();
  s.buffer = buffer;
  s.loop = true;
  return s;
}

const URETICILER = {
  muzik() {
    // Yumuşak pentatonik melodi + alçak bir taban sesi
    const cikis = ctx.createGain(); cikis.gain.value = 0.5;
    const filtre = ctx.createBiquadFilter(); filtre.type = 'lowpass'; filtre.frequency.value = 2200;
    const yanki = ctx.createDelay(1.5); yanki.delayTime.value = 0.42;
    const geri = ctx.createGain(); geri.gain.value = 0.32;
    filtre.connect(cikis); filtre.connect(yanki); yanki.connect(geri); geri.connect(yanki); geri.connect(cikis);
    cikis.connect(ana);
    const taban = [130.81, 146.83, 164.81, 196.0, 220.0];
    const notalar = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25, 587.33, 659.25];
    const pad = ctx.createOscillator(); pad.type = 'sine';
    const padG = ctx.createGain(); padG.gain.value = 0.06;
    pad.connect(padG); padG.connect(filtre); pad.start();
    let zaman = 0;
    const cal = () => {
      const t = ctx.currentTime + 0.05;
      const f = notalar[Math.floor(Math.random() * notalar.length)];
      const o = ctx.createOscillator(); o.type = Math.random() < 0.5 ? 'triangle' : 'sine'; o.frequency.value = f;
      const g = ctx.createGain(); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.09, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0008, t + 1.8);
      o.connect(g); g.connect(filtre); o.start(t); o.stop(t + 1.9);
      if (Math.random() < 0.25) pad.frequency.setTargetAtTime(taban[Math.floor(Math.random() * taban.length)], t, 1.5);
      zaman = setTimeout(cal, 550 + Math.random() * 900);
    };
    pad.frequency.value = taban[0];
    cal();
    return () => { clearTimeout(zaman); pad.stop(); cikis.disconnect(); };
  },
  yagmur() {
    const kaynak = dongu(gurultu(3));
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 900;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 6500;
    const g = ctx.createGain(); g.gain.value = 0.18;
    kaynak.connect(hp); hp.connect(lp); lp.connect(g); g.connect(ana); kaynak.start();
    let zaman = 0;
    const damla = () => {
      const t = ctx.currentTime;
      const s = ctx.createBufferSource(); s.buffer = gurultu(0.05);
      const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800 + Math.random() * 3000; bp.Q.value = 8;
      const dg = ctx.createGain(); dg.gain.setValueAtTime(0.25 * Math.random(), t); dg.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
      s.connect(bp); bp.connect(dg); dg.connect(ana); s.start(t);
      zaman = setTimeout(damla, 30 + Math.random() * 160);
    };
    damla();
    return () => { clearTimeout(zaman); kaynak.stop(); g.disconnect(); };
  },
  orman() {
    // Rüzgâr + ara ara kuş cıvıltısı
    const kaynak = dongu(gurultu(4, 'kahve'));
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 500;
    const g = ctx.createGain(); g.gain.value = 0.22;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.1;
    lfo.connect(lfoG); lfoG.connect(g.gain); lfo.start();
    kaynak.connect(lp); lp.connect(g); g.connect(ana); kaynak.start();
    let zaman = 0;
    const kus = () => {
      const t = ctx.currentTime;
      const tekrar = 1 + Math.floor(Math.random() * 4);
      const temel = 2200 + Math.random() * 1800;
      for (let i = 0; i < tekrar; i++) {
        const b = t + i * (0.09 + Math.random() * 0.06);
        const o = ctx.createOscillator(); o.type = 'sine';
        o.frequency.setValueAtTime(temel, b); o.frequency.exponentialRampToValueAtTime(temel * (1.3 + Math.random() * 0.5), b + 0.07);
        const kg = ctx.createGain(); kg.gain.setValueAtTime(0, b); kg.gain.linearRampToValueAtTime(0.05, b + 0.01); kg.gain.exponentialRampToValueAtTime(0.0005, b + 0.09);
        o.connect(kg); kg.connect(ana); o.start(b); o.stop(b + 0.1);
      }
      zaman = setTimeout(kus, 1500 + Math.random() * 4500);
    };
    zaman = setTimeout(kus, 800);
    return () => { clearTimeout(zaman); kaynak.stop(); lfo.stop(); g.disconnect(); };
  },
  deniz() {
    // Dalgalar: yavaşça yükselip alçalan kahverengi gürültü
    const kaynak = dongu(gurultu(5, 'kahve'));
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 900;
    const g = ctx.createGain(); g.gain.value = 0.16;
    const lfo = ctx.createOscillator(); lfo.frequency.value = 0.11;
    const lfoG = ctx.createGain(); lfoG.gain.value = 0.14;
    const lfo2 = ctx.createOscillator(); lfo2.frequency.value = 0.11;
    const lfo2G = ctx.createGain(); lfo2G.gain.value = 500;
    lfo.connect(lfoG); lfoG.connect(g.gain); lfo2.connect(lfo2G); lfo2G.connect(lp.frequency);
    lfo.start(); lfo2.start();
    kaynak.connect(lp); lp.connect(g); g.connect(ana); kaynak.start();
    return () => { kaynak.stop(); lfo.stop(); lfo2.stop(); g.disconnect(); };
  },
};

export const FON_TURLERI = [['kapali', 'Kapalı', '🔇'], ['muzik', 'Hafif müzik', '🎵'], ['yagmur', 'Yağmur', '🌧️'], ['orman', 'Orman', '🌳'], ['deniz', 'Deniz', '🌊']];

export const fon = {
  tur: 'kapali',
  acikMi: false,
  kilidiAc() { const c = baglam(); if (c?.state === 'suspended') c.resume().catch(() => {}); },
  sec(tur) {
    this.tur = tur;
    if (aktif) { aktif.durdur(); aktif = null; }
    if (this.acikMi) this.esle(true);
  },
  seviyeAyarla(v) { seviye = v; if (ana && this.acikMi) ana.gain.setTargetAtTime(seviye * 0.6, ctx.currentTime, 0.3); },
  // oynatıcıyla eşle: çalarken fon da çalar, durunca yavaşça susar
  esle(caliyor) {
    this.acikMi = caliyor;
    if (this.tur === 'kapali') { if (ana) ana.gain.setTargetAtTime(0, ctx.currentTime, 0.2); return; }
    const c = baglam();
    if (!c) return;
    if (caliyor) {
      if (c.state === 'suspended') c.resume().catch(() => {});
      if (!aktif || aktif.tur !== this.tur) {
        if (aktif) aktif.durdur();
        aktif = { tur: this.tur, durdur: URETICILER[this.tur]() };
      }
      ana.gain.setTargetAtTime(seviye * 0.6, c.currentTime, 0.6);
    } else if (ana) {
      ana.gain.setTargetAtTime(0, c.currentTime, 0.4);
    }
  },
};
