// Voix enregistrées (pistes groupées), bruitages et ambiances fabriqués en direct
const Son = (() => {
  let A, master, vBus, fBus, mBus, an, buf, amb, cur = null, mus = null; const bufs = new Map(), set = { muet: 0, voix: 1, fx: 1, mus: 1 };
  function start() {
    if (A) { if (A.state !== "running") A.resume().catch(() => {}); return; }
    try { A = new (window.AudioContext || window.webkitAudioContext)(); } catch { return; }
    const comp = A.createDynamicsCompressor(); master = A.createGain(); master.connect(comp); comp.connect(A.destination);
    [vBus, fBus, mBus] = [1, .55, .5].map(g => { const n = A.createGain(); n.gain.value = g; n.connect(master); return n; });
    an = A.createAnalyser(); an.fftSize = 512; an.connect(vBus); buf = new Uint8Array(512); apply(); A.resume?.();
  }
  function apply() { if (!A) return; master.gain.setTargetAtTime(set.muet ? 0 : 1, A.currentTime, .03); if (set.muet) stop(); fBus.gain.value = set.fx ? .55 : 0; mBus.gain.setTargetAtTime(set.mus ? .5 : 0, A.currentTime, .3); }
  const level = () => { if (!cur || !an) return null; an.getByteTimeDomainData(buf); let s = 0; for (const v of buf) s += ((v - 128) / 128) ** 2; return Math.sqrt(s / buf.length); };
  function piste(n) {
    if (!bufs.has(n)) { const p = fetch(`audio/${n}.mp3`).then(r => { if (!r.ok) throw 0; return r.arrayBuffer(); }).then(b => new Promise((ok, ko) => A.decodeAudioData(b, ok, ko))).catch(() => { bufs.delete(n); return null; }); bufs.set(n, p); while (bufs.size > 5) bufs.delete(bufs.keys().next().value); }
    else { const p = bufs.get(n); bufs.delete(n); bufs.set(n, p); } return bufs.get(n);
  }
  function stop() { const c = cur; cur = null; if (c) { c.end(); try { c.s.stop(); } catch {} } }
  // Se résout quand la réplique est finie (tout de suite si le son est coupé ou absent)
  async function dire(qui, fam, id, on) {
    stop(); const n = `${qui}_${fam}`, q = window.CUES?.[n]?.[id]; if (!A || !q || set.muet || !set.voix) return false;
    const tok = dire.t = Symbol(), b = await Promise.race([piste(n), new Promise(r => setTimeout(r, 6000, null))]); if (tok !== dire.t || !b) return false;
    return new Promise(res => { const s = A.createBufferSource(); s.buffer = b; const g = A.createGain(); s.connect(g); g.connect(an); let fini = 0; const end = () => { if (fini) return; fini = 1; if (cur?.s === s) cur = null; clearTimeout(tm); on?.(false); res(true); }; const tm = setTimeout(end, q[1] * 1000 + 250); cur = { s, end }; s.onended = end; on?.(true); s.start(0, q[0], q[1] + .06); });
  }
  const env = (g, t, a, p, d) => { g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(p, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + a + d); };
  function ton(f, d = .2, type = "sine", p = .3, dt = 0, bus = fBus, f2) { if (!A) return; const t = A.currentTime + dt, o = A.createOscillator(), g = A.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); env(g, t, .006, p, d); o.connect(g); g.connect(bus); o.start(t); o.stop(t + d + .1); }
  let nb; function bruit() { if (!nb) { nb = A.createBuffer(1, A.sampleRate * 3, A.sampleRate); const d = nb.getChannelData(0); let b = 0; for (let i = 0; i < d.length; i++) { b = (b + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = b * 3.5; } } const s = A.createBufferSource(); s.buffer = nb; return s; }
  function souffle(d, p, f, q = 1, dt = 0, type = "bandpass", bus = fBus, f2) { if (!A) return; const t = A.currentTime + dt, s = bruit(), b = A.createBiquadFilter(), g = A.createGain(); b.type = type; b.frequency.setValueAtTime(f, t); if (f2) b.frequency.exponentialRampToValueAtTime(f2, t + d); b.Q.value = q; env(g, t, d * .1, p, d * .9); s.connect(b); b.connect(g); g.connect(bus); s.start(t, Math.random() * 2, d + .1); }
  const cloche = (dt = 0, p = .22, f = 660) => [[1, 1], [2.01, .5], [2.76, .35], [5.4, .12]].forEach(([m, v]) => ton(f * m, 1.3 / m ** .4, "sine", p * v, dt));
  const fx = {
    tap: () => { ton(190, .06, "triangle", .3, 0, fBus, 120); }, bon: () => { souffle(.09, 1.3, 900, .8); ton(120, .2, "sine", .8, 0, fBus, 60); cloche(.03, .16, 740); }, non: () => { ton(150, .28, "sawtooth", .13, 0, fBus, 80); ton(105, .3, "sine", .4, .02, fBus, 60); },
    dur: () => { ton(95, .4, "sawtooth", .22, 0, fBus, 70); souffle(.3, .8, 400, .6); }, coupe: () => { souffle(.13, 1.6, 2600, 1.4, 0, "bandpass", fBus, 700); }, tic: () => ton(900, .03, "square", .05),
    charge: () => { for (let i = 0; i < 7; i++) { ton(70, .1, "sine", .9, i * .085 * (1 - i * .035), fBus, 45); souffle(.06, .9, 300, 1, i * .085 * (1 - i * .035)); } souffle(.5, 1, 300, .8, 0, "bandpass", fBus, 1800); },
    boom: () => { ton(110, .9, "sine", 1.3, 0, fBus, 28); souffle(.5, 3, 900, .4, 0, "lowpass", fBus, 90); souffle(.12, 2.4, 2200, .7); cloche(.05, .2, 330); },
    gagne: () => [392, 523, 659, 784].forEach((f, i) => cloche(i * .11, .15, f)), perd: () => [220, 196, 147].forEach((f, i) => ton(f, .5, "triangle", .2, i * .2)), etoile: i => cloche(0, .2, 560 + i * 140), coeur: () => { ton(58, .16, "sine", .9, 0, fBus, 40); ton(52, .16, "sine", .7, .2, fBus, 36); }
  };
  function ambiance(lieu) {
    if (!A) return; if (amb) { const a = amb; amb = null; a.g.gain.setTargetAtTime(0, A.currentTime, .4); clearInterval(a.i); setTimeout(() => a.s.stop(), 2000); } if (!lieu) return;
    const [f, q, v] = { bar: [520, .5, .5], bureau: [260, .4, .22], bureau2: [150, .5, .25], salon: [180, .5, .2], cuisine: [140, .8, .26], garage: [330, .4, .34], nuit: [210, .3, .4], pre: [420, .3, .16] }[lieu] || [220, .4, .2];
    const s = bruit(); s.loop = true; const b = A.createBiquadFilter(); b.type = "bandpass"; b.frequency.value = f; b.Q.value = q; const g = A.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(v, A.currentTime, 1); s.connect(b); b.connect(g); g.connect(fBus); s.start();
    const ev = { bar: () => Math.random() < .5 ? ton(2100 + Math.random() * 1400, .3, "sine", .035) : souffle(.8, .22, 700 + Math.random() * 500, 2), bureau: () => { for (let i = 0; i < 4; i++) souffle(.03, .3, 2600, 2, i * .11 + Math.random() * .05); }, garage: () => { ton(1300 + Math.random() * 700, .5, "triangle", .03); }, cuisine: () => ton(1600, .2, "sine", .02), salon: () => { ton(900, .03, "square", .02); ton(700, .03, "square", .02, .5); }, nuit: () => souffle(2.6, .4, 260, 1, 0, "bandpass", fBus, 500), bureau2: () => ton(800, .03, "square", .02), pre: () => cloche(0, .03, 500 + Math.random() * 260) }[lieu];
    amb = { s, g, i: setInterval(() => { if (!document.hidden && A.state === "running" && Math.random() < .6) ev?.(); }, 2300) };
  }
  // Tambour discret, jamais deux fois la même mesure. tension 0..1
  function tambour(on) { if (mus) { clearInterval(mus.i); mus = null; } if (!on || !A) return; mus = { n: 0, x: .3 }; mus.i = setInterval(() => { if (document.hidden || A.state !== "running" || !set.mus) return; const x = mus.x, n = mus.n++ % 8, p = [1, 0, .15, .35, .6, .1, .3, .2][n] * (.5 + x); if (Math.random() < p) { ton(74 + Math.random() * 6, .5, "sine", .5 + x * .3, 0, mBus, 46); souffle(.05, .5, 240, .9, 0, "bandpass", mBus); } if (x > .55 && n % 2 && Math.random() < x * .6) souffle(.03, .35, 1500, 2, 0, "bandpass", mBus); if (n === 0 && Math.random() < .4) ton([55, 65.4, 49][Math.random() * 3 | 0], 4, "triangle", .10, 0, mBus); }, 420); }
  return { start, dire, stop, fx: new Proxy(fx, { get: (o, k) => (...a) => { if (A && set.fx) try { o[k]?.(...a); } catch {} } }), ambiance, tambour, tension: x => { if (mus) mus.x = x; }, level, set, apply, piste: n => A && piste(n), get on() { return !!A; } };
})();
