"use strict";
// Les exercices du parcours « Pointer du doigt » : viser, monter l'accusation, trier les patates, dire avec ses mots, face à face.
// Contenu dans js/doigt.js. Utilise les outils de game.js, chargé après.
const VERA = { ok: "Touché", m: "Trop gentil", d: "À côté" };
const nomA = n => NOMS[n] ? n : null, vouvoie = s => /\b(vous|votre|vos)\b/i.test(s);
const pose = (qui, s, l) => `<div class="note qui ctx"><h3>${esc(qui)}</h3><p>${esc(s)}</p></div>${l ? `<div class="bulle">${esc(l)}</div>` : ""}`;
// Ce que cachait la phrase d'en face, citée, puis le nom de cette façon de parler
const saPhrase = (l, sens, nom) => { if (nom) croiser(nom); return `<div class="lui"><p><small>Sa phrase :</small> « ${esc(l)} »</p><p>${esc(sens)}</p>${nom ? `<details class="nomme"><summary><small>Cette façon de parler s'appelle</small><b>${esc(NOMS[nom][0])}</b></summary><p>${esc(NOMS[nom][5])}</p></details>` : ""}</div>`; };
const pqAcote = d => {
  const t = sansAcc(d), v = pointe(d), mot = v.z === "d" && v.c.startsWith("« ") && v.c.match(/^« ([^»]+) » vise/)?.[1];
  if (/creve|virer|enfermer|je les jette|te couler|on va dehors|la nuit|cercueil|rien vu|je vous libere|je vous la fais avaler|mettre au bord|laisse au bord|a toute la famille|a tout le monde que|ton salaire|j'ecrirai pire/.test(t)) return "C'est une menace. L'autre pourra dire que c'est toi qui l'agresses, et ce qui a été fait passera après.";
  if (mot) return `« ${mot} » : l'autre va répondre à l'insulte, et on ne parlera plus de ce qui a été fait.`;
  if (/toujours|jamais|d'habitude|depuis|tous pareils|(casses|sabotes|rates|sur) tout|sur rien|tous les jours/.test(t)) return "Tu parles de tout, d'un coup. L'autre n'a qu'à citer une seule exception pour te donner tort. Reste sur cette fois-ci.";
  if (/(^|[^a-z])(tu es|vous etes)(?![a-z])/.test(t)) return "Tu dis ce que l'autre est, et ça se discute. Dis ce que l'autre a fait, ça ne se discute pas.";
  return "C'est une pique, et elle ne dit pas ce qui a été fait. L'autre va répondre à la pique, et oublier le reste.";
};
// Le cadre après une réponse : la tienne et ce qu'elle vaut, puis la phrase d'en face. x = [bonne, tiède, gentille, à côté]
function noteRep(z, x, [sens, pOk, pP, pM], l, nom) {
  const T = { ok: "Touché.", t: "Trop lent. Le moment est passé.", p: "Presque.", m: "Trop gentil.", d: "À côté." }, moi = { ok: x[0], p: x[1], m: x[2], d: x[3] }[z];
  return `${moi ? `<p><small>Ta réponse :</small> « ${esc(moi)} »</p>` : ""}<p><b class="v ${z}">${T[z]}</b> ${esc({ ok: pOk, p: pP, m: pM, d: pqAcote(x[3]) }[z] || "")}</p>${z === "ok" ? "" : `<p><small>Il fallait :</small> <strong>« ${esc(x[0])} »</strong></p>`}${saPhrase(l, sens, nom)}`;
}
const HUMEUR = { culpa: "peine", sarca: "rire", intim: "colere", barat: "fier", dogme: "fier", passif: "pique", diver: "pique" };
const temps = p => Promise.race([p, new Promise(r => app.addEventListener("temps", () => r(null), { once: true }))]);
// Répétition espacée, comme noter() mais sans animal
function marquer(id, ok) { const b = st.box[id] ??= { b: 0, d: 0 }; b.b = ok ? Math.min(5, b.b + 1) : 0; b.d = Date.now() + (ok ? [0, .4, 1, 3, 7, 16][b.b] * 864e5 : 0); if (ok) points(1); }
function tirerA(L, n) { const now = Date.now(); return L.map(x => { const b = st.box[x.id]; return [x, -Math.log(1 - Math.random()) / (!b ? 1.2 : b.d < now ? 2.2 - b.b * .15 : .2)]; }).sort((a, b) => a[1] - b[1]).slice(0, n).map(x => x[0]); }
const listeVise = h => ACC[h].vise.map((it, i) => ({ h, i, it, id: `a-${h}-${i}` })), listeTrie = () => ACC.patate.trie.map((it, i) => ({ it, i, id: `a-t-${i}` }));
const hOuvertes = () => SENTIER.filter(h => ouvert(h.id + "-vise")).map(h => h.id);

/* ---------- Pointe du doigt ---------- */
async function viseUn(x, t, sec, vite) {
  const [k, qui, s, l, g, m, d, , c, nom] = x.it, [sens, pOk, pM] = PQ[x.h].v[x.i], p = $("#pan"); await face(k); if (!vivant(t)) return null; reecoute = null; Scene3D.lean(.4); Scene3D.mood(HUMEUR[k] || "neutre", 4);
  p.innerHTML = `${pose(qui, s, l)}<div class="chrono"><i id="chr"></i></div><div class="reps">${mix([[g, "ok"], [m, "m"], [d, "d"]]).map(([v, z]) => `<button class="rep" data-z="${z}">${esc(v)}</button>`).join("")}</div>`; p.scrollTop = 0;
  if (!vite) minuteur(sec && sec + Math.ceil((s.length + l.length) / 20), () => app.dispatchEvent(new CustomEvent("temps")));
  const b = await temps(clic(".rep", p)); stopMin(); if (!vivant(t)) return null; if (!b && vite) return { fini: 1 };
  const z = b?.dataset.z || "t", ok = z === "ok"; $$(".rep", p).forEach(e => { const q = e.dataset.z; if (q === "ok" || e === b) { e.classList.add(q); e.insertAdjacentHTML("beforeend", `<em>${q === "ok" ? COUPS[c].n : VERA[q]}</em>`); } }); $(".reps", p).classList.add("fini");
  noter(k, "p", ok, x.id); coup(c, ok); majCombo(ok); if (ok) { gagner(12 + Math.min(combo * 1.5, 14)); Son.fx.bon(); Scene3D.hit(.85); Scene3D.mood("touche", 1.6); Scene3D.lean(0); } else { z === "d" ? Son.fx.dur() : Son.fx.non(); Scene3D.mood(z === "d" ? "pique" : "fier", 2.5); Scene3D.lean(.75); } save();
  if (vite) { bas(); await wait(ok ? 650 : 1900); return vivant(t) ? { ok } : null; }
  // L'animal encaisse, avec une de ses réactions déjà enregistrées
  const F = ok ? (DUELS[k]?.fer || []).map((r, j) => [r, j]).filter(([r]) => vouvoie(g) ? !/\b(tu|t'as|toi)\b/i.test(r) : !vouvoie(r)) : [], re = F.length && rnd(F);
bas(); await wait(ok ? 700 : 1100); if (!vivant(t)) return null;
  p.innerHTML = `${re ? `<div class="bulle">${esc(re[0])}</div>` : ""}<div class="note">${noteRep(z, [g, "", m, d], [sens, pOk, "", pM], l, nomA(nom))}<button class="cta" data-suite>Suivant</button></div>`; if (re) parler(k, "fer" + re[1]); bas(); await clic("[data-suite]", p); Son.stop(); Scene3D.S.talk = 0;
  return vivant(t) ? { ok, rat: { q: l, k, b: g, w: pOk, moi: b?.firstChild.textContent, nom: nomA(nom) } } : null;
}
async function viser(xs, t, sec, deja = 0, tot = xs.length) {
  let ok = 0; const rat = []; if (!deja) combo = 0; for (let i = 0; i < xs.length; i++) { const r = await viseUn(xs[i], t, sec); if (!r) return null; r.ok ? ok++ : rat.push(r.rat); $("#av").style.width = (deja + i + 1) / tot * 100 + "%"; }
  return { ok, n: xs.length, rat, txt: `${ok} fois touché sur ${xs.length}.` };
}

/* ---------- Monter l'accusation ---------- */
const BLOCS = [["Le fait", "Qui, et quoi ?"], ["Le doigt", "Qu'est-ce que ça montre ?"], ["La patate", "Et maintenant, c'est à qui ?"]];
async function accuserEnTrois(L, t) {
  let ok = 0; const rat = [], p = $("#pan"); combo = 0; reecoute = null;
  for (let i = 0; i < L.length; i++) {
    const [k, qui, s, ...B] = L[i], why = B[3], dit = []; await face(k); if (!vivant(t)) return null; Scene3D.mood(HUMEUR[k] || "neutre", 4); Scene3D.lean(.4);
    for (let j = 0; j < 3; j++) {
      p.innerHTML = `${pose(qui, s)}${dit.length ? `<div class="bulle moi">${esc(dit.join(" "))}</div>` : ""}<p class="qn"><b>${j + 1}. ${BLOCS[j][0]}.</b> ${BLOCS[j][1]}</p><div class="reps">${mix(B[j].map((v, q) => [v, ["ok", "m", "d"][q]])).map(([v, z]) => `<button class="rep" data-z="${z}">${esc(v)}</button>`).join("")}</div>`; p.scrollTop = 0; bas();
      const b = await clic(".rep", p); if (!vivant(t)) return null; const z = b.dataset.z, bon = z === "ok"; $$(".rep", p).forEach(e => { const q = e.dataset.z; if (q === "ok" || e === b) { e.classList.add(q); if (q !== "ok") e.insertAdjacentHTML("beforeend", `<em>${VERA[q]}</em>`); } }); $(".reps", p).classList.add("fini");
      dit.push(B[j][0]); majCombo(bon); coup(["fait", "doigt", "patate"][j], bon); if (bon) { ok++; points(1); gagner(6); Son.fx.bon(); Scene3D.hit(.3 + j * .25); } else { Son.fx.non(); Scene3D.mood("fier", 2); rat.push({ q: s, k, b: B[j][0], w: `${BLOCS[j][0]} : ${BLOCS[j][1]}`, moi: b.firstChild.textContent }); } save(); await wait(bon ? 650 : 1900); if (!vivant(t)) return null;
    }
    p.innerHTML = `<div class="note"><p>Ton accusation, en entier :</p><p class="dem">${esc(dit.join(" "))}</p><p>${esc(why)}</p>${bTenir(st.set.muet ? "Maintiens, et dis-la dans ta tête" : "Maintiens, et dis-la en entier")}</div>`; p.scrollTop = 0;
    await tenir($(".tenir", p), 0); if (!vivant(t)) return null; Son.fx.boom(); flash(); Scene3D.hit(1); Scene3D.mood("touche", 1.6); Scene3D.lean(0); $("#av").style.width = (i + 1) / L.length * 100 + "%"; await wait(900); if (!vivant(t)) return null;
  }
  return { ok, n: L.length * 3, rat, txt: `${ok} morceaux justes sur ${L.length * 3}.` };
}

/* ---------- À qui est la patate ? ---------- */
const AQUI = { l: "À l'autre", m: "À moi", d: "Chacun sa part" };
async function trier(xs, t, sec, deja = 0, tot = xs.length) {
  let ok = 0; const rat = [], p = $("#pan"); if (!deja) combo = 0; reecoute = null;
  for (let i = 0; i < xs.length; i++) {
    const [, qui, s, q, why, dis] = xs[i].it; await inconnu("bureau"); if (!vivant(t)) return null;
    p.innerHTML = `${pose(qui, s)}<p class="qn">À qui est la patate ?</p><div class="chrono"><i id="chr"></i></div><div class="trois patates">${Object.entries(AQUI).map(([z, n]) => `<button data-q="${z}">${n}</button>`).join("")}</div>`; p.scrollTop = 0;
    minuteur(sec && sec + Math.ceil(s.length / 18), () => app.dispatchEvent(new CustomEvent("temps"))); const b = await temps(clic("[data-q]", p)); stopMin(); if (!vivant(t)) return null; const z = b?.dataset.q, bon = z === q;
    $$("[data-q]", p).forEach(e => { e.disabled = true; if (e.dataset.q === q) e.classList.add("ok"); else if (e === b) e.classList.add("d"); }); marquer(xs[i].id, bon); majCombo(bon); if (bon) { ok++; gagner(8 + Math.min(combo, 8)); Son.fx.bon(); } else { Son.fx.non(); rat.push({ q: s, b: `${AQUI[q]} : « ${dis} »`, w: why }); } save();
    p.insertAdjacentHTML("beforeend", `<div class="note"><p><b class="v ${bon ? "ok" : "d"}">${!b ? "Trop lent." : bon ? "Oui." : z === "m" ? "Tu viens de la prendre." : q === "m" ? "Celle-là est à toi." : z === "l" ? "Pas toute." : q === "l" ? "Tu en prends la moitié pour rien." : "Pas tout à fait."}</b> ${esc(why)}</p><p class="fallait"><small>Tu dis :</small>« ${esc(dis)} »</p><button class="cta" data-suite>Suivant</button></div>`); bas(); $("#av").style.width = (deja + i + 1) / tot * 100 + "%"; await clic("[data-suite]", p); if (!vivant(t)) return null;
  }
  return { ok, n: xs.length, rat, txt: `${ok} patates bien rangées sur ${xs.length}.` };
}

/* ---------- Avec tes mots ---------- */
const PAS_MOU = ["juste", "enfin", "excuse", "en fait", "tu vois", "genre", "tu comprends", "vous comprenez", "pardon"], INSULTES = DURS.filter(m => !["raté", "malade", "fous", "foutre"].includes(m)).concat(["égoïste", "fainéant", "fainéante", "feignant", "feignasse", "paresseux", "paresseuse", "parasite", "hypocrite", "ordure", "lâche", "profiteur", "sale type", "porc", "tocard", "lamentable", "insupportable", "ridicule"]);
// Une accusation nette : quelqu'un dedans, un fait, pas d'insulte, pas de coussin
function pointe(txt) {
  const t = sansAcc(txt).trim(), mots = (t.match(/[a-z0-9]+(?:'[a-z]+)?/g) || []).length, a = r => r.test(t), ins = INSULTES.find(m => contient(t, m)), mou = MOUS.find(m => !PAS_MOU.includes(m) && contient(t, m) && !(m === "peut-être" && /^peut-etre\./.test(t))) || (a(/^(pardon|desolee?|excuse)/) ? "pardon" : ""), qq = a(/(^|[^a-z])(tu|toi|vous|t'|ton|ta|tes|votre|vos)(?![a-z])/) || a(/(^|[^a-z])t'/);
  const R = (z, c) => ({ z, c, mots });
  if (ins) return R("d", `« ${ins} » vise la personne. On va parler de l'insulte, et ce qui s'est passé va disparaître. Dis ce que l'autre a fait.`);
  if (a(/(creve|frappe|tue|casser? la|voir ce que tu vas|tu vas voir)/) && a(/je (vais|te|vous)|tu vas voir/)) return R("d", "C'est une menace. L'autre a maintenant le droit de se plaindre de toi. Garde le fait.");
  if (a(/(tu es|t'es|vous etes) (toujours|tout le temps)|comme d'habitude|(^|[^a-z])(tu|vous) (fais|faites) (toujours|jamais)|toujours pareil|avec toi, (on|c'est) (jamais|toujours)/)) return R("d", "« Toujours », « jamais » : l'autre va trouver l'exception, et tu perdras. Donne le nombre de fois, ou parle d'aujourd'hui.");
  if (a(/(tu es|t'es|vous etes) (juste |vraiment |qu'|rien qu')?(une? |des |le |la |l')/) && !a(/tu es (une? |le |la )?[a-z]+ (super|genial|formidable)/)) return R("d", "« Tu es… » juge la personne entière. Dis ce qu'elle a fait, elle ne pourra pas le nier.");
  if (a(/tous pareils|toutes pareilles|jamais (rien|personne|compter)|n'as? (aucun|aucune) (coeur|respect|courage|parole|talent|education)|de ta vie|depuis (toujours|ta naissance|le premier jour|dix ans)|n'aimes que|ne penses qu'a toi|(rates|casses|sabotes|gaches|inventes|trompes sur) tout|ton cerveau|votre cerveau|ta tete|votre tete|m'en torche|m'en tape|creve(r|s|z)?(?![a-z])/)) return R("d", "Là, tu attaques toute la personne, et l'autre va se défendre sur toute la ligne. Reste sur ce qui s'est passé aujourd'hui.");
  if (!qq) return R("m", a(/(^|[^a-z])(on|nous)(?![a-z])/) ? "« On », c'est toi avec. Mets « tu » ou « vous » au début." : "Il n'y a personne dans ta phrase. Mets « tu » ou « vous », et un verbe.");
  if (mou) return R("m", `Enlève « ${mou} ». Tu amortis le coup avant de le donner.`);
  if (a(/^(est-ce que|tu pourrais|tu voudrais|pourrais-tu|peux-tu|vous pourriez|pouvez-vous|serait-il|ca te derange|(tu peux|tu veux|vous pouvez|vous voulez)[^.!]*\?)/) || (a(/\?$/) && !a(/(^|[^a-z])(pas|jamais|fois|semaines?|jours?|mois|heures?|c'est (toi|vous)|m'as|m'avez|devais|deviez|combien)(?![a-z])/) && mots < 9)) return R("m", "Tu demandes. Là, tu sais déjà ce qui s'est passé : affirme-le.");
  if (a(/parce que je |c'est que je |comme je |c'est pas grave|ce n'est pas grave|c'est rien|t'inquiete|ne t'en fais pas|je comprends(,|\.|$| que| tout)|tant pis|merci|j'aurais du|c'est ma faute|c'est un peu ma faute|je vais (le|la|les|m'en|voir|essayer|y reflechir|faire)|mais (non|si),|prend?s ton temps|prenez (tout )?votre temps|si ca (t'|vous )arrange|repose-toi|vous en faites pas|t'en fais pas|je t'assure|a votre disposition|^(super|parfait|genial|d'accord)[,! ]|^vas-y|tu as raison|tu dois |vous devez avoir|au mieux|l'intention qui compte|besoin d'aide|il faut que je|je (te|lui) dirai que|oui, c'est vrai que|souhaitez-lui|on remettra/)) return R("m", "Tu reprends le problème sur tes épaules. Retire ce morceau, et laisse-le en face.");
  if (mots > 26) return R("m", `${mots} mots. Au-delà de vingt-cinq, l'autre choisit le morceau qui l'arrange. Garde la phrase la plus dure à entendre.`);
  const c = a(/(deuxieme|troisieme|quatrieme|cinquieme|sixieme|\d+ ?eme|(deux|trois|quatre|cinq|six|dix|\d+) (fois|semaines|retards|mois|jours))/) ? "serie" : a(/je (le )?vois|pas envie|t'en (fiches|fous|moques)|n'oses? pas|vous (moquez|fichez)|tu (cherches|evites|caches|essaies)|vous (cherchez|evitez|essayez)/) ? "doigt" : a(/c'est (a toi|a vous|ton|ta|votre|tes|toi qui|vous qui)|tu (le |la |les )?(fais|paies|payes|appelles|ranges|rappelles|repares)|vous (le |la |les )?(payez|refaites|reglez|reparez)/) ? "patate" : a(/on parlera|apres\. la|la, c'est toi/) ? "retour" : a(/tu pouvais|vous pouviez|tu savais|vous saviez/) ? "verrou" : "fait";
  return R("ok", `${mots <= 12 ? "Court, et il y a quelqu'un dedans." : "Il y a quelqu'un dedans, et c'est clair."} Ton coup : ${bas1(COUPS[c].n)}.`);
}
async function direMots(xs, t, deja = 0, tot = xs.length) {
  let ok = 0; const rat = [], p = $("#pan"); if (!deja) combo = 0; reecoute = null;
  for (let i = 0; i < xs.length; i++) {
    const [k, qui, s, l, g, , , , c] = xs[i].it, why = PQ[xs[i].h].v[xs[i].i][1]; let essai = 0, bon = 0, moi = "", prec = ""; await face(k); if (!vivant(t)) return null; Scene3D.mood(HUMEUR[k] || "neutre", 6); Scene3D.lean(.5);
    while (essai < 2 && !bon) {
      p.innerHTML = `${pose(qui, s, l)}${prec}<div class="saisie"><textarea id="rep" rows="2" maxlength="300" placeholder="Accuse, en une phrase" aria-label="Ton accusation">${esc(moi)}</textarea>${ecoute && !st.set.muet ? `<button class="rond mic" data-mic aria-label="Dicter">${ico("mic")}</button>` : ""}<button class="rond" data-env aria-label="Envoyer">${ico("go")}</button></div>${essai ? "" : `<button class="lien" data-voix>${st.set.muet ? "Je la dis dans ma tête" : "Je la dis à voix haute, sans écrire"}</button>`}`; if (essai) bas(); else p.scrollTop = 0;
      const ta = $("#rep"), t0 = performance.now(); let part = 0, mic = null; ta.oninput = () => part ||= performance.now() - t0; ta.onkeydown = e => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); $("[data-env]", p)?.click(); } };
      let voix = 0; for (;;) { const b = await clic("[data-env],[data-mic],[data-voix]", p); if (!vivant(t)) { mic?.fin(); return null; } if ("mic" in b.dataset) { part ||= performance.now() - t0; if (mic) { const m = mic; mic = null; b.classList.remove("on"); const x = await m.fin(); if (!vivant(t)) return null; if (x) ta.value = x; else continue; } else { mic = ecouter(x => ta.value = x); b.classList.add("on"); continue; } } else if ("voix" in b.dataset) { voix = 1; mic?.fin(); break; } else if (mic) { const m = mic; mic = null; const x = await m.fin(); if (!vivant(t)) return null; if (x) ta.value = x; } if (ta.value.trim()) break; toast("Écris ta phrase d'abord."); }
      if (voix) {
        p.innerHTML = `${pose(qui, s, l)}${bTenir(st.set.muet ? "Maintiens, et accuse dans ta tête" : "Maintiens, et accuse à voix haute")}`; bas(); await tenir($(".tenir", p), 0); if (!vivant(t)) return null; Son.fx.boom(); flash(); Scene3D.hit(1); Scene3D.mood("touche", 1.6);
        p.innerHTML = `<div class="note"><p>Compare avec celle-ci :</p><p class="dem">${esc(g)}</p><p>${esc(why)}</p><p>La tienne, honnêtement ?</p><div class="trois"><button data-s="0">Trop gentille</button><button data-s="0">À côté</button><button data-s="1">Elle touche</button></div></div>`; p.scrollTop = 0; bon = +(await clic("[data-s]", p)).dataset.s; if (!vivant(t)) return null; moi = ""; break;
      }
      moi = ta.value.trim(); essai++; let v = pointe(moi); if (claudeIA) { p.insertAdjacentHTML("beforeend", `<p class="qn" id="att">Le vieux bélier écoute…</p>`); bas(); v = await jugeIA(xs[i].it, moi) || v; if (!vivant(t)) return null; }
      bon = v.z === "ok"; const vit = part > 500 ? `<p><small>Tu as commencé au bout de ${Math.round(part / 1000) || 1} s.</small></p>` : ""; if (bon) { Son.fx.boom(); flash(); Scene3D.hit(1); Scene3D.mood("touche", 1.8); Scene3D.lean(0); } else { v.z === "d" ? Son.fx.dur() : Son.fx.non(); Scene3D.mood(v.z === "d" ? "pique" : "fier", 3); }
      const av = `<div class="bulle moi">${esc(moi)}</div>`, ver = `<p><b class="v ${v.z}">${VERA[v.z]}.</b> ${esc(v.c)}</p>`;
      if (!bon && essai < 2) { prec = `<div class="note">${ver}<p>Encore une fois.</p></div>`; continue; }
      p.innerHTML = `<div class="bulle">${esc(l)}</div>${av}<div class="note">${ver}${vit}<p class="fallait"><small>${bon ? "Une autre qui touche :" : "Par exemple :"}</small>« ${esc(g)} »</p><p>${esc(why)}</p><button class="cta" data-suite>Suivant</button></div>`; p.scrollTop = 0; await clic("[data-suite]", p); if (!vivant(t)) return null;
    }
    if (bon) { ok++; gagner(essai > 1 ? 14 : 22); } else rat.push({ q: l, k, b: g, w: why, moi }); noter(k, "p", !!bon, xs[i].id); coup(c, !!bon); majCombo(!!bon); save(); $("#av").style.width = (deja + i + 1) / tot * 100 + "%";
  }
  return { ok, n: xs.length, rat, txt: `${ok} accusation${ok > 1 ? "s" : ""} qui touche${ok > 1 ? "nt" : ""} sur ${xs.length}.` };
}
// Dans Claude, une vraie lecture ; ailleurs ou en cas de souci, l'analyse locale suffit.
async function jugeIA([, qui, s, l, g], moi) {
  try { const o = await Promise.race([claudeIA.json(`Exercice : apprendre à accuser net, quand on est trop gentil. ${REGLE}\nSituation : ${qui}. ${s}\nOn lui dit : « ${l} »\nIl répond : « ${moi} »\nUn exemple qui touche : « ${g} »\nJuge sa réponse, même si elle est très différente de l'exemple. Réponds seulement par un objet JSON : {"z": "ok" si elle touche, "m" si elle est trop gentille, trop vague ou reprend le problème sur soi, "d" si elle insulte, menace, généralise ou affirme quelque chose que la situation ne montre pas, "c": "une phrase de 22 mots maximum, qui tutoie, cite ses mots et dit quoi changer ou pourquoi ça marche"}`, { modelTier: "default", effort: "low" }), wait(12000)]); return o && VERA[o.z] && o.c ? { z: o.z, c: String(o.c).slice(0, 260) } : null; } catch { return null; }
}
const REGLE = `Une accusation nette dit « tu » ou « vous », montre un fait ou ce que la conduite de l'autre révèle, rend la responsabilité, tient en une ou deux phrases. Elle ne s'excuse pas, ne console pas, ne propose pas de réparer à la place de l'autre. Elle n'insulte pas, ne menace pas, ne dit pas « tu es toujours comme ça », et n'invente rien : ces erreurs offrent une sortie à l'autre.`;

/* ---------- Les étapes ---------- */
const CONSIGNE = { vise: "On te dit une phrase. Trois réponses : une qui touche, une trop gentille, une à côté. Celle qui touche montre ce que l'autre a fait.", monte: "Une accusation complète tient en trois morceaux : le fait, le doigt, la patate. Tu la construis, puis tu la dis en entier.", trie: "Un problème arrive. Est-ce qu'il est à toi, à l'autre, ou à vous deux ? Décide vite : c'est l'hésitation qui te la met dans les mains.", dire: "Plus de réponses toutes prêtes. Tu écris ou tu dis ton accusation. Si elle ne touche pas, tu as un deuxième essai." };
const REGLEF = "Garde le doigt levé. En face, on va minimiser, pleurer, t'accuser, promettre. Tu reviens à ce qui a été fait, et à qui l'a fait.";
async function etapeAcc(id) {
  const [h, x] = id.split("-"), H = halteDe(id), n = SENTIER.indexOf(H), A = ACC[h], k = A.duel.k, t = plateau(x === "face" ? "duel" : x === "vise" ? "" : "dos"), p = $("#pan"), I = pasInfo(id); p.innerHTML = `<p class="arrive">${I.t}…</p>`; let r;
  if (CONSIGNE[x] && !SENTIER.some(q => st.steps[`${q.id}-${x}`])) { await face(k); if (!vivant(t)) return; p.innerHTML = `<div class="note"><h3>${I.t}</h3><p>${CONSIGNE[x]}</p><button class="cta" data-suite>J'y vais</button></div>`; await clic("[data-suite]", p); if (!vivant(t)) return; }
  const sec = n < 2 ? 0 : 17 - n * .6;
  if (x === "vise") r = await viser(mix(listeVise(h)), t, sec); else if (x === "monte") r = await accuserEnTrois(mix(A.monte), t); else if (x === "trie") r = await trier(mix(listeTrie()), t, 0); else if (x === "dire") r = await direMots(tirerA(listeVise(h), 4), t); else { r = await duel(k, t, n < 2 ? 0 : 19 - n * .6, { D: { regle: REGLEF, ...A.duel }, h }); if (r) r.acc = 1; }
  if (!r || !vivant(t)) return; const e = r.e ?? (x === "dire" ? [0, 0, 1, 2, 3][r.ok] : note3(r)), av = st.steps[id] || 0; r.e = e; if (x === "dire") r.seuil = "2 accusations qui touchent"; if (e > av) { gagner((e - av) * 25); st.steps[id] = e; } save(); const nx = suivante();
  bilan(r, e ? r.duel ? h === "sommet" ? "Chef de troupeau" : "C'est sa faute, et c'est dit" : TITRES[x] : r.duel ? "Il s'en est sorti" : "Pas encore", () => etape(id), e && nx ? { t: `<span><small>Suite</small>${pasInfo(nx).c}</span>`, f: () => etape(nx) } : null);
}
/* ---------- S'entraîner ---------- */
const JEUXA = { jour: 1, vite: 1, patates: 1, mots: 1 };
async function jeuAcc(n) {
  const O = hOuvertes(), V = O.flatMap(listeVise), t = plateau(n === "vite" ? "" : "dos"); $("#pan").innerHTML = ""; let r;
  if (n === "patates") r = await trier(tirerA(listeTrie(), 10), t, 9); if (n === "mots") r = await direMots(tirerA(V, 6), t);
  if (n === "jour") { const a = await viser(tirerA(V, 7), t, 14, 0, 12); if (!a) return; const b = await trier(tirerA(listeTrie(), 3), t, 9, 7, 12); if (!b) return; const c = await direMots(tirerA(V, 2), t, 10, 12); if (!c) return; r = { ok: a.ok + b.ok + c.ok, n: 12, rat: [...c.rat, ...a.rat, ...b.rat] }; r.txt = `${r.ok} sur 12.`; }
  if (n === "vite") { const D = 9e4, xs = mix(V), t0 = performance.now(); let ok = 0; combo = 0; const iv = setInterval(() => { const q = (performance.now() - t0) / D * 100, a = $("#av"); if (a && vivant(t)) a.style.width = Math.min(100, q) + "%"; if (q >= 100 || !vivant(t)) { clearInterval(iv); app.dispatchEvent(new CustomEvent("temps")); } }, 120); for (let i = 0; performance.now() - t0 < D; i++) { const q = await viseUn(xs[i % xs.length], t, 0, 1); if (!q) return clearInterval(iv); if (q.fini) break; if (q.ok) ok++; } clearInterval(iv); const rec = ok > (st.recA || 0); if (rec) st.recA = ok; return bilan({ txt: `${ok} fois touché en une minute et demie. ${rec ? "Nouveau record." : `Record : ${st.recA || 0}.`}` }, `${ok}`, () => jeu(n)); }
  if (r && vivant(t)) { r.e = null; bilan(r, r.ok === r.n ? "Sans faute" : "Série finie", () => jeu(n)); }
}
