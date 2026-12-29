// Claude directement dans le jeu, hors de l'appli Claude : le joueur colle sa propre clé d'API.
// La clé reste dans ce navigateur, à part de la sauvegarde, et ne part que vers api.anthropic.com.
const CLE = "mode-belier-cle", COUT = "mode-belier-cout", MODELE = "claude-opus-5-6", TARIF = { e: 4, s: 20, lu: .2, ecrit: 5 }; // dollars par million de jetons
const garde = (k, v) => { try { return v === undefined ? localStorage.getItem(k) || "" : v === null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { return ""; } };
let sdk = null;
const chargerSdk = () => sdk ||= new Promise((ok, non) => { const s = document.createElement("script"); s.src = "js/anthropic.min.js"; s.onload = () => ok(window.AnthropicSDK); s.onerror = () => { sdk = null; s.remove(); non({ code: "reseau" }); }; document.head.append(s); });
const client = async cle => new (await chargerSdk())({ apiKey: cle, dangerouslyAllowBrowser: true, timeout: 60000, maxRetries: 1 });
// Les erreurs du SDK, ramenées aux codes que le jeu sait expliquer
function codeErreur(e) {
  const A = window.AnthropicSDK; if (e?.code && !e.status) return e.code; if (!A) return "reseau";
  if (e instanceof A.APIUserAbortError) return "cancelled"; if (e instanceof A.AuthenticationError) return "cle"; if (e instanceof A.PermissionDeniedError) return "droit"; if (e instanceof A.RateLimitError) return "rate_limited";
  if (e instanceof A.APIConnectionError) return "reseau"; if (e?.status === 402 || (e instanceof A.BadRequestError && /credit|billing/i.test(e.message))) return "credit"; return "autre";
}
const ERRIA = { cle: "Ta clé Claude n'est plus acceptée. Change-la dans Progrès, Réglages.", droit: "Cette clé n'a pas le droit d'utiliser ce modèle. Vérifie ton compte sur platform.claude.com.", credit: "Pas de crédit API disponible. Active ton crédit du mois sur claude.ai, Facturation, ou recharge sur platform.claude.com.", reseau: "Pas de connexion. Renvoie ta réponse quand tu captes.", refus: "Claude n'a pas voulu répondre à celle-là. Reformule ta phrase." };
const coutMois = () => { const m = new Date().toISOString().slice(0, 7); try { const o = JSON.parse(garde(COUT) || "{}"); return o.m === m ? o : { m, c: 0 }; } catch { return { m, c: 0 }; } };
const enDollars = c => c < .01 ? "moins d'un centime de dollar" : `environ ${c.toFixed(2).replace(".", ",")} $`;
function compter(u) { if (!u) return; const o = coutMois(); o.c += ((u.input_tokens || 0) * TARIF.e + (u.output_tokens || 0) * TARIF.s + (u.cache_read_input_tokens || 0) * TARIF.lu + (u.cache_creation_input_tokens || 0) * TARIF.ecrit) / 1e6; garde(COUT, JSON.stringify(o)); }
// Même forme que la fonction fournie par l'appli Claude : ia(messages, options) -> { text }, et ia.json(consigne) -> objet
function fabriquerIA(cle) {
  const ia = async (messages, { signal, effort = "low", onText } = {}) => {
    try {
      const c = await client(cle), f = c.beta.messages.stream({ model: MODELE, max_tokens: 8000, output_config: { effort }, cache_control: { type: "ephemeral" }, betas: ["server-side-fallback-2026-07-01"], fallbacks: "default", messages: messages.map(m => ({ role: m.role, content: m.content })) }, { signal });
      if (onText) f.on("text", (_, text) => onText({ text })); const r = await f.finalMessage(); compter(r.usage);
      if (r.stop_reason === "refusal") throw { code: "refus" }; const text = r.content.filter(b => b.type === "text").map(b => b.text).join(""); if (!text.trim()) throw { code: "autre" }; return { text };
    } catch (e) { throw { code: codeErreur(e) }; }
  };
  ia.json = async (consigne, o) => { const { text } = await ia([{ role: "user", content: consigne }], o); return JSON.parse(text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1)); };
  return ia;
}
// La voix du téléphone, pour les répliques qui n'ont pas été enregistrées
function voixTelephone() {
  const S = window.speechSynthesis; if (!S) return null; let finir = null;
  const stop = async () => { S.cancel(); finir?.(); };
  return { stop, amorcer: () => { try { S.speak(new SpeechSynthesisUtterance("")); } catch {} }, speak: (txt, { rate = 1, voice } = {}) => { stop(); return new Promise(ok => { const u = new SpeechSynthesisUtterance(txt), V = S.getVoices().filter(v => /^fr/i.test(v.lang)); u.lang = "fr-FR"; const v = V.find(v => /fr.FR/i.test(v.lang)) || V[0]; if (v) u.voice = v; u.rate = rate; u.pitch = { airy: 1.2, rounded: .7 }[voice] || .95; const fin = () => { clearTimeout(z); if (finir === fin) finir = null; ok(); }, z = setTimeout(fin, 3000 + txt.length * 110); finir = fin; u.onend = u.onerror = fin; S.speak(u); }); } };
}
function brancherIA() { const k = garde(CLE); claudeIA = k ? fabriquerIA(k) : null; parole = k ? voixTelephone() : null; Object.assign(ERR, ERRIA); if (k) chargerSdk().catch(() => {}); }
const ligneIA = () => dansClaude ? "" : `<button class="opt" data-ia>Claude dans le jeu<b>${claudeIA ? "Branché" : "Brancher"}</b></button>`;
function reglerIA(apres) {
  const fini = () => { fermer(); apres ? apres() : menu(); };
  if (claudeIA) return modal(`<h2>Claude est branché</h2><p>Il joue l'adversaire et juge tes phrases, directement ici.</p><p>Ce mois-ci, sur ce téléphone : ${enDollars(coutMois().c)}. Le montant exact est sur <a href="https://platform.claude.com" target="_blank" rel="noopener">platform.claude.com</a>.</p><button class="cta os" data-fini>Fermer</button><button class="lien" data-debranche>Débrancher et effacer ma clé</button>`, e => { const b = e.target.closest("button"); if (!b) return; if ("debranche" in b.dataset) { garde(CLE, null); brancherIA(); toast("Clé effacée de ce téléphone."); } fini(); });
  modal(`<h2>Brancher Claude</h2><p>L'adversaire te répondra ici, sans quitter le jeu. Il te faut une clé, à créer une seule fois.</p><ol class="etp"><li>Avec Claude Max, Ultra ou Team, tu as un crédit API chaque mois. Pour l'activer : <a href="https://claude.ai/settings/billing" target="_blank" rel="noopener">claude.ai, Facturation</a>, partie « API credits », puis « Link organization ». Sinon, achète un petit crédit sur platform.claude.com.</li><li>Ouvre <a href="https://platform.claude.com/settings/keys" target="_blank" rel="noopener">platform.claude.com, clés d'API</a>, avec la même adresse mail.</li><li>Crée une clé « Mode bélier » et copie-la.</li></ol><form id="fcle"><label for="cle">Colle ta clé ici<input type="password" id="cle" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="sk-ant-…"></label><p id="ecle" class="ecle" role="status"></p><button class="cta">Brancher</button></form><p class="petit">La clé reste sur ce téléphone et ne sert qu'à parler à Claude. Ne la donne à personne, même pas dans une conversation.</p><button class="lien" data-fini>Plus tard</button>`, e => { if (e.target.closest("[data-fini]")) fermer(); });
  $("#fcle").onsubmit = async e => {
    e.preventDefault(); const k = $("#cle").value.trim(), z = $("#ecle"), b = $("#fcle .cta"); if (!/^sk-ant-\S{20,}$/.test(k)) return void (z.textContent = "Une clé commence par « sk-ant- ». Copie-la en entier.");
    b.disabled = true; z.textContent = "Je vérifie…";
    try { await (await client(k)).messages.countTokens({ model: MODELE, messages: [{ role: "user", content: "Bonjour" }] }); garde(CLE, k); brancherIA(); if (garde(CLE) !== k) toast("Ton navigateur n'a pas gardé la clé."); else toast("Claude est branché."); if ($("#fcle")) fini(); }
    catch (x) { const c = codeErreur(x); if (z.isConnected) { z.textContent = { cle: "Claude refuse cette clé. Vérifie que tu l'as copiée en entier.", reseau: "Pas de connexion. Réessaie quand tu captes." }[c] || ERRIA[c] || "La vérification n'a pas marché. Réessaie dans un instant."; b.disabled = false; } }
  };
}
