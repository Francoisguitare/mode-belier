"use strict";
// Les écrans du menu. Règle : l'accueil tient sur un écran et n'a qu'un seul bouton, qui mène toujours à la bonne étape.
// Tout le reste est rangé dans Ressources (rien d'obligatoire) et Progrès.

/* ---------- Où en est le joueur ---------- */
// st.ou : la halte où il travaille. Il y reste jusqu'à ce qu'elle soit finie, puis il reprend la première étape pas encore faite.
const reste = h => h?.pas.find(p => !st.steps[p]);
function suivante() {
  const bon = h => { const p = reste(h); return p && ouvert(p) ? p : null; }, h = SENTIER.find(q => q.id === st.ou);
  return bon(h) || (st.ou == null && bon(SENTIER.findLast(q => faits(q) && bon(q)))) || prochain();
}
// Commencer une étape neuve depuis l'accueil ou la liste des étapes déplace le joueur sur la carte
// Après une étape de l'ancien parcours, on reste dans sa halte ; sinon on suit le chemin.
const apres = id => { const h = halteDe(id); return h.acc ? suivante() : reste(h) || null; };
function avancer(id) { if (halteDe(id).acc && !st.steps[id] && (ici === "parcours" || ici === "etapes")) { st.ou = halteDe(id).id; ici = "parcours"; save(); } }

/* ---------- Accueil ---------- */
let derHalte = null;
function pParcours() {
  const nx = suivante(), h = nx ? halteDe(nx) : SENTIER.at(-1), ih = SENTIER.indexOf(h), f = LISTE.filter(i => st.steps[i]).length, sj = serieJours(), P = nx && pasInfo(nx), genre = nx && (estLecon(nx) ? `leçon de ${LECONS[nx.slice(2)].m} min` : "exercice");
  return `<header class="un-h"><h1>Mode bélier</h1><p>${sj ? `${ico("feu")}${sj} jour${sj > 1 ? "s" : ""}` : ""}</p></header>
  <div class="un-m" id="mont" role="img" aria-label="La montagne : ${SENTIER.length} haltes. Tu es à la halte ${ih + 1}, ${h.t}."></div>
  <section class="un-c" style="--c:${h.col}"><div class="un-t"><div><h2>${nx ? h.t : "Tu es au sommet"}</h2><p>${nx ? `Halte ${ih + 1} sur ${SENTIER.length}` : `${f} étapes sur ${LISTE.length}`}</p></div>${nx ? `<p><b>Étape ${h.pas.indexOf(nx) + 1}</b> sur ${h.pas.length}</p>` : ""}</div>
  <ol class="pts" aria-hidden="true">${h.pas.map(p => `<li class="${p === nx ? "now" : st.steps[p] ? "fait" : ""}">${p === nx ? ico(pasInfo(p).i) : st.steps[p] ? ico("ok") : ""}</li>`).join("")}</ol>
  ${nx ? `<button class="cta" data-pas="${nx}"><span><small>${f ? "Continuer" : "Commencer"} : ${genre}</small>${P.t}</span></button>` : `<button class="cta" data-jeu="jour"><span><small>Garder la forme</small>La série du jour</span></button>`}</section>`;
}
// La montagne, dessinée à la taille exacte de l'écran. Elle montre, elle ne se touche pas.
function montagne() {
  const z = $("#mont"); if (!z) return; const w = z.clientWidth, h = z.clientHeight; if (w < 40 || h < 40) return;
  const nx = suivante(), ic = nx ? SENTIER.indexOf(halteDe(nx)) : SENTIER.length - 1, L = 360, e = Math.min(w / L, 1.25), H = h / e, sy = H / 744, m = clamp(H * .078, 26, 44), P = SENTIER.map(q => [q.x, q.y * sy]);
  const S = P.slice(1).map((c, i) => { const a = P[Math.max(0, i - 1)], b = P[i], d = P[Math.min(P.length - 1, i + 2)]; return `C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (d[0] - b[0]) / 6},${c[1] - (d[1] - b[1]) / 6} ${c}`; });
  const dome = (y, l, b, n) => { y *= sy; b *= sy; let d = `M${180 - l},${b}`, q = [180 - l, b]; for (let i = 1; i <= n; i++) { const a = Math.PI * (1 - i / n), p = [180 + l * Math.cos(a), b - (b - y) * Math.sin(a)], r = Math.hypot(p[0] - q[0], p[1] - q[1]) * .56; d += `A${r},${r} 0 0 1 ${p.map(v => v.toFixed(1))}`; q = p; } return d; };
  const T = [[508, 268, 884, 30, "#430c16"], [410, 218, 660, 26, "#59101b"], [300, 182, 530, 22, "#701621"], [204, 150, 430, 18, "#881d29"], [112, 116, 330, 15, "#a02632"]], mont = T.map(([y, l, b, n, c]) => `<path d="${dome(y, l, b, n)}Z" fill="${c}"/>`).reverse().join("") + `<rect x="-88" y="${884 * sy - 1}" width="536" height="600" fill="#430c16"/>`;
  const k = Math.min(1, 1.42 * sy), corne = s => `<g transform="translate(${180 + s * 58 * (1 - k)} ${76 * sy - 74 * k}) scale(${s * k} ${k})"><path class="cr" d="M58,74 C92,34 142,52 138,96 C135,130 92,134 88,106 C86,90 106,84 110,98"/><path class="cr2" d="M58,74 C92,34 142,52 138,96 C135,130 92,134 88,106"/></g>`;
  const pos = i => `left:${P[i][0] * e}px;top:${P[i][1] * e}px`, dep = derHalte ?? ic; derHalte = ic;
  z.innerHTML = `<div style="width:${L * e}px;height:${h}px;--m:${m * e}px"><svg viewBox="0 0 ${L} ${H}" aria-hidden="true">${corne(1)}${corne(-1)}<path d="${dome(18, 74, 150, 11)}Z" fill="#f9ecd4"/>${mont}<path class="che" d="M${P[0]}${S.join("")}"/>${S.map((c, i) => reste(SENTIER[i]) ? "" : `<path class="che on" d="M${P[i]}${c}"/>`).join("")}</svg>${SENTIER.map((q, i) => { const n = faits(q) / q.pas.length; return `<span class="ha ${i === ic ? "ici" : n === 1 ? "fait" : n ? "encours" : "loin"}" style="${pos(i)};--c:${q.col};--p:${n * 100}%"><span class="med">${n === 1 && i !== ic ? ico("ok") : vignette(q)}</span></span>`; }).join("")}<span class="repere ${ic === SENTIER.length - 1 ? "sous-lui" : ""}" style="${pos(dep)}"><em style="--dx:${P[ic][0] < 70 ? "-30%" : P[ic][0] > 285 ? "-66%" : "-50%"}">${portrait("belier")}Tu es ici</em></span></div>`;
  if (dep !== ic) { const r = $(".repere", z); r.getBoundingClientRect(); setTimeout(() => { r.style.cssText = pos(ic); }, 350); }
}
addEventListener("load", () => { addEventListener("resize", () => montagne()); document.fonts?.ready.then(() => montagne()); });

/* ---------- Ressources ---------- */
const retour = () => `<div><button class="retour" data-p="ressources">${ico("gauche")}Ressources</button></div>`;
const tiroir = (g, ic, t, s, html, o = {}) => `<details class="hal" name="${g}" ${o.open ? "open" : ""} style="--c:${o.col || "var(--sang)"}"><summary><span class="med">${ic}</span><span class="hn"><b>${t}</b><small>${s}</small>${o.p != null ? `<span class="barre"><i style="width:${o.p}%"></i></span>` : ""}</span><span class="hc">${o.hc || ico("bas")}</span></summary><div class="hd">${html}</div></details>`;
function pRessources() {
  const R = (a, i, t, s) => `<button class="res" ${a}><span class="med">${ico(i)}</span><span><b>${t}</b><small>${s}</small></span>${ico("droite")}</button>`, act = st.act != null && missionDe(st.act);
  return `<h2 class="titre">Ressources</h2><p class="sous">Rien d'obligatoire ici. Ton chemin est dans Parcours.</p><div class="ress">${R('data-jeu="situ"', "bulle", "Préparer une vraie conversation", "Tu l'accuses, Claude cherche une sortie")}${R('data-p="salle"', "poids", "S'entraîner", "Pointer, rendre la patate, tenir")}${R('data-p="terrain"', "carte", "Missions", act ? `En cours : ${act[0]}` : "Un petit défi pour la vraie vie")}${R('data-p="lecons"', "livre", "Leçons", `${LECS.length} sur l'accusation, ${LEC0.length} sur tout le reste`)}${R('data-p="lexique"', "etiq", "Lexique", `${Object.keys(NOMS).length} noms, et une recherche`)}${R('data-p="etapes"', "route", "Toutes les étapes", "En refaire une, sauter plus loin")}${R('data-p="ancien"', "tente", "L'ancien parcours", "Les animaux et les refuges, avec tes étoiles")}</div>`;
}
function pEtapes() {
  const nx = suivante(), cur = nx && halteDe(nx);
  return `${retour()}<h2 class="titre">Toutes les étapes</h2><p class="sous">Touche une halte pour l'ouvrir. Si tu commences une nouvelle étape, ton parcours continue à partir de là.</p><div>${SENTIER.map(h => { const n = faits(h); return tiroir("etapes", vignette(h), h.t, h.s, panneau(h), { open: h === cur, col: h.col, p: n / h.pas.length * 100, hc: n === h.pas.length ? ico("ok") : `${n}/${h.pas.length}` }); }).join("")}</div>`;
}
function pAncien() {
  return `${retour()}<h2 class="titre">L'ancien parcours</h2><p class="sous">Tout est ouvert, et tes étoiles sont là. Rien n'est obligatoire.</p><div>${ANCIEN.map(h => { const n = faits(h); return tiroir("etapes", vignette(h), h.t, h.s, panneau(h), { col: h.col, p: n / h.pas.length * 100, hc: n === h.pas.length ? ico("ok") : `${n}/${h.pas.length}` }); }).join("")}</div>`;
}
function pLecons() {
  const lu = k => st.steps["L-" + k], n = [...LECS, ...LEC0].filter(lu).length, s0 = suivante(), nx = s0 && estLecon(s0) ? s0.slice(2) : LECS.find(k => !lu(k));
  return `${retour()}<h2 class="titre">Les leçons</h2><p class="sous">${n} lue${n > 1 ? "s" : ""} sur ${LECS.length + LEC0.length}. Les ${LECS.length} premières portent sur l'accusation, les autres sur le reste.</p><div>${TOUTES.filter(h => h.pas.some(estLecon)).map(h => { const K = h.pas.filter(estLecon).map(p => p.slice(2)), l = K.filter(lu).length; return tiroir("lecons", vignette(h), h.t, h.s, K.map(k => { const L = LECONS[k], s = lu(k); return `<button class="lrow ${s ? "fait" : k === nx ? "now" : ""}" data-pas="L-${k}"><i>${nLecon(k)}</i><span><b>${L.t}</b><small>${L.a}</small></span><span class="et0">${s ? etoiles(s) : st.lec[k]?.p ? "En cours" : `${L.m} min`}</span></button>`; }).join(""), { open: K.includes(nx), col: h.col, hc: l === K.length ? ico("ok") : `${l}/${K.length}` }); }).join("")}${n ? tiroir("lecons", ico("livre"), "L'essentiel", "Ce que tu as lu, en quelques lignes", [...LECS, ...LEC0].filter(lu).map(k => `<details class="ess"><summary>${LECONS[k].t}</summary><ul>${LECONS[k].ess.map(x => `<li>${x}</li>`).join("")}</ul></details>`).join("")) : ""}</div>`;
}
function pSalle() {
  const C = (id, i, t, d) => `<button class="lrow" data-jeu="${id}"><i>${ico(i)}</i><span><b>${t}</b><small>${d}</small></span></button>`, ech = ANCIEN.filter(h => ECH[h.id]);
  return `${retour()}<h2 class="titre">S'entraîner</h2><p class="sous">Autant de fois que tu veux.</p><div><button class="cta" data-jeu="jour"><span><small>Si tu ne sais pas quoi choisir</small>La série du jour</span></button></div><div class="tirs">
  ${tiroir("salle", ico("doigt"), "Accuser", "Pointer vite et juste", C("vite", "chrono", "Du tac au tac", `Une minute et demie pour en toucher le plus possible. Record : ${st.recA || 0}.`) + C("patates", "patate", "Patate chaude", "10 situations. À qui est le problème ?") + C("suites", "porte", "Et après ?", "10 situations. Quelle suite tenir ?") + C("mots", "mic", "Avec tes mots", "6 accusations à dire toi-même."))}
  ${tiroir("salle", ico("cible"), "Un face à face", "Garder le doigt levé", SENTIER.map(h => `<button class="lrow" data-pas="${h.id}-face" data-libre ${ouvert(h.id + "-face") ? "" : 'aria-disabled="true"'} style="--c:${h.col}"><i>${vignette(h)}</i><span><b>${h.t}</b><small>${ACC[h.id].duel.role.split(". ")[0]}</small></span><span class="et0">${ouvert(h.id + "-face") ? st.steps[h.id + "-face"] ? etoiles(st.steps[h.id + "-face"]) : "" : ico("cadenas")}</span></button>`).join("") + C("libre", "bulle", "Avec Claude", "Tu réponds avec tes mots. Claude joue l'autre et cherche une sortie."))}
  ${tiroir("salle", ico("bouclier"), "Les sept coups", "L'aide-mémoire", Object.values(COUPS).map(m => `<div class="para"><b>${m.n}</b><p>${m.d}</p><p><strong>« ${m.ex} »</strong></p></div>`).join(""))}
  <h3 class="sep">Avec les animaux</h3>
  ${tiroir("salle", ico("balance"), "Un exercice", "Travailler une seule chose", C("serie", "feu", "Série mélangée", "12 questions avec tous les animaux.") + C("nom", "etiq", "Comment ça s'appelle ?", "12 procédés à nommer. Les moins connus reviennent plus souvent.") + C("sait", "balance", "Fait, avis ou pari", "12 affirmations à ranger avant d'y répondre.") + C("dose", "cadran", "Doser", "10 personnes différentes. À chacune sa dose.") + C("foi", "oeil", "Bonne foi ou pas", "10 scènes courtes. Croire, vérifier ou se méfier.") + C("gras", "lame", "Garder ou couper", "8 phrases à tailler selon la personne.") + C("voix", "mic", "À voix haute", "10 ripostes à dire. C'est l'exercice qui compte le plus.") + C("chrono", "chrono", "Une minute", `Le plus de manœuvres lues en 60 secondes. Record : ${st.rec || 0}.`))}
  ${tiroir("salle", portrait("dogme"), "Un duel", "Tenir face à un animal", C("hibou", "cible", "Face au hibou", "Il a toujours raison. 16 échanges, différents à chaque fois.") + `<p>Refaire un duel :</p><div class="choix">${CH.map(k => `<button data-pas="${idP(k, k === "loup" ? 2 : 4)}" data-libre style="--c:${FAM[k].col}">${portrait(k)}${FAM[k].an}</button>`).join("")}</div>`)}
  ${tiroir("salle", ico("marche"), "Un dialogue", "La personne change d'attitude, tu montes ou tu redescends", C("ech", "marche", "Au hasard", "Un dialogue parmi ceux que tu connais.") + ech.map(h => `<button class="lrow" data-pas="${h.id}-ech" ${ouvert(h.id + "-ech") ? "" : 'aria-disabled="true"'} style="--c:${h.col}"><i>${vignette(h)}</i><span><b>${ECH[h.id].t}</b><small>${h.t}</small></span><span class="et0">${ouvert(h.id + "-ech") ? st.steps[h.id + "-ech"] ? etoiles(st.steps[h.id + "-ech"]) : "" : ico("cadenas")}</span></button>`).join(""))}
  ${tiroir("salle", ico("bouclier"), "Les dix parades", "L'aide-mémoire", Object.entries(MOVES).slice(0, 10).map(([k, m]) => `<div class="para"><b>${m.n}</b><p>${m.d}</p><p><strong>« ${m.ex} »</strong></p>${NOMS[NMOVE[k]] ? `<small>Son nom : ${bas1(NOMS[NMOVE[k]][0])}</small>` : ""}</div>`).join(""))}</div>`;
}
const missionDe = i => typeof i === "string" ? LECONS[i.slice(2)]?.mi : MISSIONS[i];
let autreM = 0;
// Les missions sur l'accusation passent devant, tant qu'elles n'ont pas été faites deux fois
const neuve = i => (typeof i === "string" ? LECS.includes(i.slice(2)) : i >= MISSION0) && (st.miss[i]?.n || 0) < 2;
function pTerrain() {
  const act = st.act != null ? missionDe(st.act) : null, F = i => (st.miss[i] || {}).n || 0, dispo = [...[...LECS, ...LEC0].filter(k => st.steps["L-" + k]).map(k => [LECONS[k].mi, "L-" + k]), ...MISSIONS.map((m, i) => [m, i])].sort((a, b) => neuve(b[1]) - neuve(a[1]) || F(a[1]) - F(b[1]) || (typeof b[1] === "string") - (typeof a[1] === "string") || a[0][2] - b[0][2]), [m, i] = dispo[autreM % dispo.length], fait = i => `${["", "Facile", "Moyenne", "Corsée"][m[2]]}${F(i) ? `, faite ${F(i)} fois` : ""}${typeof i === "string" ? `, vient de la leçon ${nLecon(i.slice(2))}` : ""}`;
  return `${retour()}<h2 class="titre">Missions</h2><p class="sous">Le jeu te prépare, et c'est dehors que ça rentre. Une seule mission à la fois, avec une vraie personne.</p><div>${act ? `<div class="mission act"><h3>${act[0]}</h3><p>${act[1]}</p><label for="note-m">Ce que tu as dit, ce qu'on t'a répondu<textarea id="note-m" rows="2" placeholder="Facultatif">${esc(st.brou || "")}</textarea></label><div class="rang"><button class="b" data-m="ok">C'est fait (+${60 + act[2] * 40})</button><button class="b c" data-m="rate">J'ai lâché (+30)</button><button class="b c" data-m="non">Changer</button></div></div>` : `<div class="mission"><h3>${m[0]}</h3><p>${m[1]}</p><p><small>${fait(i)}</small></p><button class="cta" data-prend="${i}">Je la prends</button><button class="lien" data-autre>Une autre</button></div>`}${st.log.length ? tiroir("terrain", ico("livre"), "Ton carnet", `${st.log.length} mission${st.log.length > 1 ? "s" : ""} tentée${st.log.length > 1 ? "s" : ""}`, st.log.slice(0, 30).map(l => `<div class="para"><b>${esc(l.t)}</b><p>${new Date(l.d).toLocaleDateString("fr-FR", { day: "numeric", month: "long" })}, ${l.ok ? "mission tenue" : "lâché, mais essayé"}</p>${l.n ? `<p>${esc(l.n)}</p>` : ""}</div>`).join("")) : ""}</div>`;
}

/* ---------- Le cadre ---------- */
const ONGLETS = [["parcours", "route", "Parcours"], ["ressources", "livre", "Ressources"], ["progres", "courbe", "Progrès"]], ongletDe = p => ONGLETS.some(o => o[0] === p) ? p : "ressources";
const PAGES = { parcours: pParcours, ressources: pRessources, etapes: pEtapes, ancien: pAncien, lecons: pLecons, lexique: () => pLexique(), salle: pSalle, terrain: pTerrain, progres: () => pProgres() };
function ecran(p) {
  const nav = `<nav class="bas" aria-label="Menu principal">${ONGLETS.map(([k, i, t]) => `<button data-p="${k}" ${k === ongletDe(p) ? 'aria-current="page"' : ""}>${ico(i)}${t}</button>`).join("")}</nav>`;
  if (p === "parcours") return `<div class="menu un" id="menu">${pParcours()}</div>${nav}`;
  const tete = p === "progres" ? `<div class="hero"><div class="haut"><h1>${rangDe(niveau())}</h1><div class="pills"><button class="pill" data-muet aria-pressed="${!!st.set.muet}" aria-label="Mode silencieux">${ico(st.set.muet ? "muet" : "son")}</button><button class="pill" data-set aria-label="Réglages">${ico("cog")}</button></div></div></div>` : "";
  return `<div class="menu" id="menu">${tete}<div class="feuille ${tete ? "fest" : ""}" ${tete ? "" : `style="min-height:100%;padding-top:calc(20px + var(--st))"`}>${PAGES[p]()}</div></div>${nav}`;
}
// Un tiroir ouvert ferme l'autre : on garde son titre à l'écran
document.addEventListener("click", e => { const d = e.target.closest("summary")?.parentNode; if (d?.classList.contains("hal")) setTimeout(() => { if (d.open && d.getBoundingClientRect().top < 12) { const m = $("#menu"); m.scrollTop += d.getBoundingClientRect().top - 14; } }, 30); });
