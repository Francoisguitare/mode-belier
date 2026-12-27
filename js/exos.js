"use strict";
// Les exercices de dosage : doser, bonne foi, monter et redescendre, garder ou couper.
const LIEUH = { camp: "cuisine", r1: "salon", r2: "nuit", r3: "bar", r4: "bureau", r5: "garage", r6: "bureau", som: "bureau2", dogme: "biblio" };
// La même personne, plus tard : la seconde situation se joue toujours après la première.
const SUITES = { c8: "c7", c14: "c3", c17: "c10", p13: "p7", e12: "e2", i12: "i7", i13: "i5", k13: "k8", n2: "n1", n13: "n3", n11: "n5", t11: "t2", t12: "t3", t13: "t7", s15: "s3", z6: "z5" };
const precharger = ks => { for (const k of new Set(ks)) Scene3D.load?.(k)?.catch?.(() => {}); };

// Avant de répondre, on ne sait pas à qui on parle : une silhouette à contre-jour, toujours la même.
async function inconnu(lieu) { vuFam = null; Scene3D.ombre(1); if (Scene3D.S.qui !== "?" + lieu) { Scene3D.S.qui = "?" + lieu; Son.ambiance(lieu); await Promise.race([scene("foi", lieu, "#ffc58a"), wait(4000)]); } Scene3D.mood("neutre"); Scene3D.lean(.2); }
async function reveler(k, lieu) { if (k !== "foi") { Scene3D.S.qui = k; await Promise.race([scene(k, lieu, FAM[k].col), wait(2200)]); } Scene3D.ombre(0); }
const bandeau = ([a, b], c, best) => `<div class="mini" role="img" aria-label="Bonne dose : ${CRANS[best].n}. Ta réponse : ${CRANS[c].n}.">${CRANS.map((x, i) => `<span class="${i === best ? "z" : i >= a && i <= b ? "y" : ""} ${i === c ? "moi" : ""}">${x.n}</span>`).join("")}</div>`;
const virg = x => String(x).replace(".", ","), mieux = (v, c, best, P) => v === "ok" ? "" : `<p class="fallait">${v === "p" ? `<small>Un cran plus ${c > best ? "doux" : "ferme"} collait encore mieux :</small>` : ""}${esc(P[best])}</p>`;

/* ---------- Doser ---------- */
// Un tirage mélange toujours les quatre crans : répondre pareil à tout le monde ne passe pas.
function tirerDose(n, hs) {
  const now = Date.now(), P = hs.flatMap(h => DOSE[h].map(d => { const b = st.box[d[0]]; return { d, h, o: -Math.log(1 - Math.random()) / (!b ? 1.3 : b.d < now ? 2 - b.b * .15 : .2) }; })).sort((a, b) => a.o - b.o);
  const Q = n >= 10 ? [3, 3, 3, 1] : n >= 8 ? [2, 3, 2, 1] : [1, 1, 1, 1], g = Math.random() * 4 | 0, k = Math.random() * 4 | 0; if (Q[g] > 1 && k !== 1) { Q[g]--; Q[k]++; }
  const L = [], pris = c => L.filter(x => x.d[3] === c).length; for (const x of P) if (L.length < n && pris(x.d[3]) < Q[x.d[3]]) L.push(x); for (const x of P) if (L.length < n && !L.includes(x)) L.push(x);
  const id = x => x.d[0], sacre = x => id(x) in SUITES || Object.entries(SUITES).some(([b, a]) => a === id(x) && L.some(y => id(y) === b));
  for (const x of [...L]) { const a = SUITES[id(x)]; if (!a || L.some(y => id(y) === a)) continue; const q = P.find(y => id(y) === a), i = q ? L.findIndex(y => y.d[3] === q.d[3] && !sacre(y)) : -1; if (i >= 0) L[i] = q; }
  const M = mix(L); for (const [b, a] of Object.entries(SUITES)) { const i = M.findIndex(x => id(x) === a), j = M.findIndex(x => id(x) === b); if (i > j && j >= 0) [M[i], M[j]] = [M[j], M[i]]; }
  return M;
}
// Affiche les quatre phrases et attend le choix. Renvoie le cran, ou null si on a quitté.
async function demander(tete, P, t) {
  const p = $("#pan"); p.innerHTML = `${tete}${dit(P)}${cadran()}<button class="cta" data-ok disabled>Je le dis comme ça</button>`; p.scrollTop = 0; let c = -1;
  p.onclick = e => { const b = e.target.closest("[data-cr]"); if (!b) return; c = +b.dataset.cr; choisirCran(p, c); $("[data-ok]", p).disabled = false; Son.fx.tap(); bas(); };
  await clic("[data-ok]", p); p.onclick = null; Son.stop(); Scene3D.S.talk = 0; return vivant(t) ? c : null;
}
function compter(f, z, c, id, best) { const v = juger(c, z, best), bon = v === "ok", D = st.dos[f === "foi" ? "b" : "m"], i = { ok: 0, m: 1, d: 2, p: 3 }[v]; D[i] = (D[i] || 0) + 1; noter(f, "p", bon || v === "p", bon || v !== "p" ? id : null); if (v !== "p") majCombo(bon); if (bon) gagner(10 + Math.min(combo * 1.5, 14)); else if (v === "p") gagner(4); return v; }
function reagir(v, f) { if (v === "p") { Son.fx.tap(); Scene3D.mood("neutre"); Scene3D.lean(.15); } else if (v === "ok") { Son.fx.bon(); f === "foi" ? Scene3D.mood("rire", 1.4) : (Scene3D.hit(.7), Scene3D.mood("touche", 1.6)); Scene3D.lean(.05); } else if (v === "d") { Son.fx.dur(); Scene3D.mood(f === "foi" ? "peine" : "pique", 4); Scene3D.lean(f === "foi" ? -.3 : .6); } else { Son.fx.non(); Scene3D.mood(f === "foi" ? "neutre" : "fier", 4); Scene3D.lean(.5); } }
async function doser(xs, t, tot = xs.length, deja = 0) {
  let ok = 0, just = 0; const rat = [], err = [0, 0, 0], N = xs.length; combo = 0; precharger(["foi", ...xs.map(x => x.d[1])]);
  for (let i = 0; i < xs.length; i++) {
    const { d, h } = xs[i], [id, f, z, best, qui, ctx, veut, P, R, why] = d, lieu = LIEUH[h]; await inconnu(lieu); if (!vivant(t)) return null; reecoute = null;
    const c = await demander(`<div class="note qui"><h3>${esc(qui)}</h3><p>${esc(ctx)}</p><p class="veut"><b>Tu veux :</b> ${esc(veut[0].toLowerCase() + veut.slice(1))}</p></div>`, P, t); if (c == null) return null;
    const v = compter(f, z, c, id, best); ok += PTS[v]; if (v === "ok") just++; else if (v !== "p") { rat.push({ q: `${qui} : ${P[c]}`, k: f, b: P[best], w: why }); err[v === "m" ? 0 : f === "foi" ? 1 : 2]++; } save();
    const p = $("#pan"); p.innerHTML = `<div class="bulle rea"><small>${esc(qui)}</small>${esc(R[c])}</div><div class="note"><p><b class="v ${v}">${VERD[v]}</b> ${esc(why)}</p>${bandeau(z, c, best)}${mieux(v, c, best, P)}<button class="cta" data-suite>Suivant</button></div>`; p.scrollTop = 0;
    await reveler(f, lieu); if (!vivant(t)) return null; reagir(v, f); $("#av").style.width = (deja + i + 1) / tot * 100 + "%"; await clic("[data-suite]", p); if (!vivant(t)) return null;
  }
  const e = [err[0] && `${err[0]} fois trop de douceur`, err[1] && `${err[1]} fois trop de dureté avec quelqu'un de bonne foi`, err[2] && `${err[2]} fois trop de dureté, trop tôt`].filter(Boolean);
  const pp = N - just - rat.length, q = ok / N; return { ok, n: N, rat, err, e: q >= .93 ? 3 : q >= .8 ? 2 : q >= .68 ? 1 : 0, txt: `${just} juste${just > 1 ? "s" : ""}${pp ? `, ${pp} qui passe${pp > 1 ? "nt" : ""}` : ""}, sur ${N}.${e.length ? ` Le reste : ${e.join(", ")}.` : pp ? " Personne n'a été blessé, et personne ne t'a mangé la laine sur le dos." : " Chaque personne a eu ce qu'il lui fallait."}`, seuil: `${virg(Math.ceil(N * .68 * 2) / 2)} points sur ${N} (un cran juste vaut un point, un cran qui passe, un demi)` };
}

/* ---------- Bonne foi ou pas ---------- */
const NOMF = { b: "Bonne foi", v: "Tu ne peux pas encore savoir", m: "Mauvaise foi" };
async function bonneFoi(xs, t) {
  let ok = 0, cred = 0, mef = 0; const rat = []; combo = 0; precharger(["foi", ...xs.map(x => x[4]).filter(Boolean)]);
  for (let i = 0; i < xs.length; i++) {
    const [s, r, why, ask, k] = xs[i]; await inconnu("cuisine"); if (!vivant(t)) return null; reecoute = null; const p = $("#pan");
    p.innerHTML = `<div class="bulle">${esc(s)}</div><div class="reps">${[["b", "Bonne foi", "Je le crois"], ["v", "Je ne sais pas encore", "Je pose une question avant de juger"], ["m", "Mauvaise foi", "Je monte d'un cran"]].map(([z, a, b]) => `<button class="rep deux2" data-f="${z}"><span>${a}<small>${b}</small></span></button>`).join("")}</div>`; p.scrollTop = 0;
    const b = await clic("[data-f]", p); if (!vivant(t)) return null; const c = b.dataset.f, bon = c === r; $$("[data-f]", p).forEach(e => { if (e.dataset.f === r) e.classList.add("ok"); else if (e === b) e.classList.add("d"); }); $(".reps", p).classList.add("fini");
    if (bon) { ok++; gagner(9 + Math.min(combo, 8)); Son.fx.bon(); } else { Son.fx.non(); if (c === "m") mef++; else if (r !== "b") cred++; rat.push({ q: s, k: "foi", b: NOMF[r], w: why + (ask ? ` À demander : ${ask}` : "") }); } noter(k || "foi", "r", bon); majCombo(bon); save();
    if (r !== "v") await reveler(k || "foi", "cuisine"); if (!vivant(t)) return null; if (r === "b") Scene3D.mood("rire", 1); else if (r === "m") Scene3D.mood("fier", 3);
    p.insertAdjacentHTML("beforeend", `<div class="note"><p><b class="v ${bon ? "ok" : "d"}">${NOMF[r]}.</b> ${esc(why)}</p>${ask ? `<p class="fallait">${esc(ask)}</p>` : ""}<button class="cta" data-suite>Suivant</button></div>`); bas(); $("#av").style.width = (i + 1) / xs.length * 100 + "%"; await clic("[data-suite]", p); if (!vivant(t)) return null;
  }
  const e = [mef && `Méfiance trop rapide : ${mef} fois.`, cred && `Confiance trop rapide : ${cred} fois.`].filter(Boolean).join(" "); return { ok, n: xs.length, rat, txt: `${ok} sur ${xs.length}. ${e}` };
}

/* ---------- Ranger une phrase : « Fait, avis ou pari » et « Du nouveau ? » ---------- */
const RANGE = {
  sait: { bulle: "Quelqu'un te dit", o: [["f", "Un fait", "Ça se vérifie, vrai ou faux"], ["a", "Un avis", "Un goût, une opinion"], ["p", "Un pari", "Personne ne peut le savoir"]] },
  vent: { bulle: "", o: [["n", "Il y a du nouveau", "Je regarde"], ["f", "Rien de nouveau", "Je garde ma phrase"], ["m", "Ça parle de moi", "Je reviens au sujet"]] }
};
// xs : [phrase, bonne case, pourquoi, ce que tu peux dire, famille]
async function ranger(kind, xs, t, deja = 0, tot = xs.length) {
  const { bulle, o } = RANGE[kind], nom = Object.fromEntries(o.map(x => [x[0], x[1]])), rat = [], p = $("#pan"); let ok = 0; if (!deja) combo = 0;
  for (let i = 0; i < xs.length; i++) {
    const [s, r, why, dis, k] = xs[i]; if (kind === "vent") { await face("dogme"); Scene3D.mood(r === "m" ? "pique" : r === "f" ? "colere" : "neutre", 6); Scene3D.lean(r === "n" ? .2 : .3 + Math.min(i, 8) * .06); } else await inconnu("biblio"); if (!vivant(t)) return null; reecoute = null;
    p.innerHTML = `<div class="bulle">${bulle ? `<small>${bulle}</small>` : ""}${esc(s)}</div><div class="reps">${o.map(([z, a, b]) => `<button class="rep deux2" data-f="${z}"><span>${a}<small>${b}</small></span></button>`).join("")}</div>`; p.scrollTop = 0;
    const b = await clic("[data-f]", p); if (!vivant(t)) return null; const c = b.dataset.f, bon = c === r; $$("[data-f]", p).forEach(e => { if (e.dataset.f === r) e.classList.add("ok"); else if (e === b) e.classList.add("d"); }); $(".reps", p).classList.add("fini");
    if (bon) { ok++; gagner(9 + Math.min(combo, 8)); Son.fx.bon(); } else { Son.fx.non(); rat.push({ q: s.replace(/^«\s*|\s*»$/g, ""), k: "dogme", b: nom[r], w: `${why} Tu peux dire : ${kind === "vent" ? `« ${dis} »` : dis}` }); } noter(k, "r", bon); majCombo(bon); save();
    if (kind === "vent") { if (bon) { Scene3D.hit(.6); Scene3D.mood("touche", 1.2); Scene3D.lean(.1); } else Scene3D.mood("fier", 3); } else { await reveler(k, "biblio"); if (!vivant(t)) return null; Scene3D.mood(k === "foi" ? "rire" : bon ? "touche" : "fier", 1.6); }
    p.insertAdjacentHTML("beforeend", `<div class="note"><p><b class="v ${bon ? "ok" : "d"}">${nom[r]}.</b> ${esc(why)}</p><p class="fallait"><small>Tu peux dire :</small>${esc(kind === "vent" ? `« ${dis} »` : dis)}</p>${nomme(xs[i][5])}<button class="cta" data-suite>Suivant</button></div>`); bas(); $("#av").style.width = (deja + i + 1) / tot * 100 + "%"; await clic("[data-suite]", p); if (!vivant(t)) return null;
  }
  return { ok, n: xs.length, rat, txt: kind === "sait" ? `${ok} phrases bien rangées sur ${xs.length}.` : `${ok} sur ${xs.length}. ${ok / xs.length >= .7 ? "Tu as regardé ce qui était nouveau, et tu n'as pas bougé pour le reste." : "Demande-toi d'abord : est-ce que j'ai appris quelque chose ?"}` };
}
const tirerSait = n => { const o = {}; for (const x of mix(SAITQ)) (o[x[1]] ??= []).push(x); const L = []; for (let i = 0; L.length < n; i++) for (const k of "fap") if (o[k][i] && L.length < n) L.push(o[k][i]); return mix(L).map(x => [...x, nomDe("s", 0, SAITQ.indexOf(x))]); };
// Un débat entier, dans l'ordre : chaque réplique ne se juge que par rapport à ce qu'on savait déjà
let ventDer = -1;
async function vent(n, t, deja = 0, tot) {
  const T = []; for (let i = 0; i < n; i++) { let j; do j = Math.random() * VENT.length | 0; while (j === ventDer || T.includes(j)); ventDer = j; T.push(j); }
  const N = tot || T.reduce((a, j) => a + VENT[j].x.length, 0), R = { ok: 0, n: 0, rat: [] }; let d = deja;
  for (const j of T) { const V = VENT[j]; await face("dogme"); if (!vivant(t)) return null; reecoute = null; $("#pan").innerHTML = `<div class="note"><h3>${esc(V.t)}</h3><p>${esc(V.c)}</p><p class="veut"><b>À chaque réplique :</b> est-ce qu'il y a du nouveau ?</p><button class="cta" data-suite>Je l'écoute</button></div>`; await clic("[data-suite]", $("#pan")); if (!vivant(t)) return null;
    const r = await ranger("vent", V.x.map(([s, z, dis, why], i) => [s, z, why, dis, "dogme", nomDe("v", j, i)]), t, d, N); if (!r) return null; d += r.n; R.ok += r.ok; R.n += r.n; R.rat.push(...r.rat); R.txt = r.txt; }
  R.txt = R.txt.replace(/^\d+ sur \d+/, `${R.ok} sur ${R.n}`); return R;
}

/* ---------- Monter et redescendre ---------- */
function courbe(E, C) {
  const n = E.tours.length, W = 340, x = i => 62 + (W - 74) / n * (i + .5), y = c => 24 + (3 - c) * 38, l = (W - 74) / n - 8;
  return `<figure class="courbe"><svg viewBox="0 0 ${W} 182" role="img" aria-label="Tes choix à chaque réplique, comparés à la bonne dose">${CRANS.map((c, i) => `<text x="0" y="${y(i) + 5}">${c.n}</text><line x1="56" x2="${W}" y1="${y(i)}" y2="${y(i)}"/>`).join("")}${E.tours.map((T, i) => `<rect class="y" x="${x(i) - l / 2}" y="${y(T[3][1]) - 13}" width="${l}" height="${(T[3][1] - T[3][0]) * 38 + 26}" rx="10"/><rect x="${x(i) - l / 2}" y="${y(T[4]) - 13}" width="${l}" height="26" rx="10"/><text class="n" x="${x(i)}" y="178" text-anchor="middle">${i + 1}</text>`).join("")}<polyline points="${C.map((c, i) => `${x(i)},${y(c)}`).join(" ")}"/>${C.map((c, i) => `<circle cx="${x(i)}" cy="${y(c)}" r="7" class="${juger(c, E.tours[i][3]) === "ok" ? "" : "ko"}"/>`).join("")}</svg><figcaption>En vert, le cran juste à chaque réplique. En vert pâle, ce qui passe. En jaune, toi.</figcaption></figure>`;
}
async function monter(h, t) {
  const E = ECH[h], N = E.tours.length, lieu = LIEUH[h], C = [], rat = [], p = $("#pan"); let ok = 0; combo = 0; precharger(["foi", ...E.tours.map(x => x[0])]); await inconnu(lieu); if (!vivant(t)) return null; reecoute = null;
  p.innerHTML = `<div class="note"><h3>${esc(E.t)}</h3><p>${esc(E.c)}</p><p class="veut"><b>Tu veux :</b> ${esc(E.v[0].toLowerCase() + E.v.slice(1))}</p><p>${N} répliques. En face, l'attitude va changer. Monte d'un cran quand on esquive, redescends dès qu'on redevient droit.</p><button class="cta" data-suite>Commencer</button></div>`; await clic("[data-suite]", p); if (!vivant(t)) return null;
  for (let i = 0; i < N; i++) {
    const [f, l, P, z, best, why] = E.tours[i]; await inconnu(lieu); if (!vivant(t)) return null; const v = () => parler("e_" + h, "t" + i); reecoute = v; v();
    const c = await demander(`<div class="bulle ${E.ecrit ? "sms" : ""}">${esc(l)}</div>`, P, t); if (c == null) return null; C.push(c);
    const r = compter(f, z, c, "e" + h + i, best); ok += PTS[r]; if (r === "m" || r === "d") rat.push({ q: l, k: f, b: P[best], w: why, moi: P[c], nom: nomDe("t", h, i) }); save();
    p.innerHTML = `<div class="note"><p><b class="v ${r}">${VERD[r]}</b> ${esc(why)}</p>${bandeau(z, c, best)}${mieux(r, c, best, P)}${nomme(nomDe("t", h, i))}<button class="cta" data-suite>${i + 1 < N ? "Continuer" : "Voir ma courbe"}</button></div>`; p.scrollTop = 0;
    await reveler(f, lieu); if (!vivant(t)) return null; reagir(r, f); $("#av").style.width = (i + 1) / N * 100 + "%"; await clic("[data-suite]", p); if (!vivant(t)) return null;
  }
  const q = N - ok, L = N > 6, fixe = C.every(c => c === C[0]), e = fixe ? 0 : q <= .5 ? 3 : q <= (L ? 1.5 : 1) ? 2 : q <= (L ? 2.5 : 2) ? 1 : 0;
  return { ok, n: N, rat, e, txt: fixe ? `Le même cran, du début à la fin. En face, l'attitude a changé ${E.tours.filter((T, i) => i && (T[0] === "foi") !== (E.tours[i - 1][0] === "foi")).length} fois.` : e ? E.bon : E.mal, plus: courbe(E, C), seuil: fixe ? "changer de cran quand l'autre change d'attitude" : `perdre au plus ${virg(L ? 2.5 : 2)} points (un cran qui passe en coûte un demi)` };
}

/* ---------- Garder ou couper ---------- */
// La demande elle-même est coupée aux virgules et aux points, jamais au milieu d'une idée
function segments(s) {
  const out = []; for (const p of s.split(/(\[[^\]]*\])/)) { if (!p.trim()) continue; if (p[0] === "[") { out.push({ x: p.slice(4, -1).trim(), g: p[1], f: p[2] }); continue; } for (const x of p.trim().split(/(?<=[.?!:;,»])\s+(?![?!:;»])/)) { if (/[\p{L}\d]/u.test(x)) out.push({ x, g: "o" }); else if (out.length) out[out.length - 1].x += (/^[.,]/.test(x) ? "" : " ") + x; } }
  return out;
}
const recoller = S => S.map(s => s.x).join(" ").replace(/\s+([.,])/g, "$1").replace(/([,;:])\s*(?=[.?!])/g, "").replace(/,\s*,/g, ",").replace(/^[,\s]+/, "").replace(/([.!?]\s+|^)([a-zà-ÿ])/g, (m, a, b) => a + b.toUpperCase());
async function garder(xs, t) {
  let ok = 0, faux = 0; const rat = []; combo = 0; precharger(["foi", ...xs.map(x => x.g[4])]);
  for (let i = 0; i < xs.length; i++) {
    const { g: [qui, ctx, s, why, k], h } = xs[i], S = segments(s), lieu = LIEUH[h] || FAM[h]?.lieu || "cuisine"; await inconnu(lieu); if (!vivant(t)) return null; reecoute = null; let os = 0; const coupe = new Set(), p = $("#pan");
    p.innerHTML = `<div class="note qui"><h3>${esc(qui)}</h3><p>${esc(ctx)}</p><p class="veut">Coupe ce qui te dessert avec cette personne. Garde ce qui aide.</p></div><div class="gras g2">${S.map((m, j) => `<button data-j="${j}" aria-pressed="false">${esc(m.x.replace(/^[,\s]+/, "").replace(/,$/, ""))}</button>`).join("")}</div><button class="cta" data-ok>C'est bon comme ça</button>`; p.scrollTop = 0;
    $(".gras", p).onclick = e => { const b = e.target.closest("button"); if (!b) return; const j = +b.dataset.j; if (S[j].g === "o") { os = 1; Son.fx.non(); b.classList.remove("os2"); void b.offsetWidth; b.classList.add("os2"); toast("Ça, c'est ta demande. Garde-la."); return; } coupe.has(j) ? coupe.delete(j) : coupe.add(j); const c = coupe.has(j); b.classList.toggle("coupe", c); b.setAttribute("aria-pressed", c); c ? (Son.fx.coupe(), Scene3D.hit(.2)) : Son.fx.tap(); };
    await clic("[data-ok]", p); if (!vivant(t)) return null; const E = S.map((m, j) => m.g === "-" && !coupe.has(j) ? [m, 0] : m.g === "+" && coupe.has(j) ? [m, 1] : null).filter(Boolean), n = E.length + os, bon = n === 0, net = recoller(S.filter((m, j) => m.g === "o" || m.g === "+" || (m.g === "=" && !coupe.has(j))));
    faux += E.length; ok += bon ? 1 : n === 1 ? .5 : 0; if (!bon) rat.push({ q: recoller(S), k, b: net, w: why }); if (bon) gagner(12 + Math.min(combo, 8)); noter(k, "p", n < 2); majCombo(bon); save();
    p.innerHTML = `<div class="note"><p class="dem lg">${esc(net)}</p>${E.length ? `<ul class="corr">${E.map(([m, g]) => `<li><b>« ${esc(m.x.replace(/^[,\s]+|[,\s]+$/g, ""))} »</b> ${g ? "À garder ici." : "À couper ici."} ${esc(MOTSF[m.f][g ? "garde" : "coupe"])}</li>`).join("")}</ul>` : ""}<p>${bon ? `<b class="v ok">Rien à redire.</b> ` : ""}${esc(why)}</p><p>${st.set.muet ? "Dis-la dans ta tête" : "Dis-la à voix haute"}, puis continue.</p><button class="cta" data-suite>Je l'ai dite</button></div>`; p.scrollTop = 0;
    await reveler(k, lieu); if (!vivant(t)) return null; reagir(bon || n === 1 ? "ok" : "m", k); $("#av").style.width = (i + 1) / xs.length * 100 + "%"; await clic("[data-suite]", p); if (!vivant(t)) return null;
  }
  const parf = xs.length - rat.length; return { ok, n: xs.length, rat, txt: `${parf} phrase${parf > 1 ? "s" : ""} sans erreur sur ${xs.length}.${faux ? ` ${faux} morceau${faux > 1 ? "x" : ""} mal jugé${faux > 1 ? "s" : ""}.` : ""}` };
}
const grasDe = h => GRAS[h].map(g => ({ g, h }));
