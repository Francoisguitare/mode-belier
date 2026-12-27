#!/usr/bin/env python3
"""Transforme lecons/*.md en js/lecons.js. Usage : python3 outils/lecons.py

En-tête du fichier : id, halte, titre, accroche, mission (titre | texte | difficulté).
Dans le texte : ## titre, ### sous-titre, - liste, 1. liste, > phrase en grand, **gras**, *italique*.
Blocs, fermés par une ligne « ::: » seule :
  ::: dialogue Lieu et moment      lignes « Moi: … », « Nom@image: … », « (didascalie) »
  ::: retenir                      ce que dit le vieux bélier
  ::: barres Titre                 lignes « étiquette | valeur | texte affiché »
  ::: phrase À qui on parle        une phrase avec [f:morceaux], f = c l h e x r s
  ::: dose Qui | ce que tu veux    quatre lignes « 1: … » à « 4: … », puis « juste: 1-2 » et « note: … »
  ::: question La question ?       la réponse, cachée jusqu'au clic
  ::: tableau                      lignes « a | b | c », la première est l'en-tête
  ::: quiz                         « ? question », « + bonne => pourquoi », « - mauvaise => pourquoi »
  ::: sources                      une ligne par source
"""
import html, json, pathlib, re, sys
RAC = pathlib.Path(__file__).resolve().parent.parent
NB = "\u00a0"
MOTS_MIN = 200

def typo(s):
    s = s.replace("'", "’")
    s = re.sub(r" ([?!:;»%€])", NB + r"\1", s)
    s = s.replace("« ", "«" + NB)
    return re.sub(r"(\d) (\d{3})\b", r"\1" + NB + r"\2", s)

def en_ligne(s):
    s = html.escape(typo(s), quote=False)
    s = re.sub(r"\*\*(.+?)\*\*", r"<strong>\1</strong>", s)
    return re.sub(r"\*(.+?)\*", r"<em>\1</em>", s)

def attr(o):
    return html.escape(json.dumps(o, ensure_ascii=False, separators=(",", ":")), quote=True)

def dialogue(titre, lignes):
    o = ['<div class="dia">'] + ([f'<p class="lieu">{en_ligne(titre)}</p>'] if titre else [])
    for l in lignes:
        l = l.strip()
        if not l: continue
        if l[0] == "(": o.append(f'<p class="did">{en_ligne(l.strip("()"))}</p>'); continue
        nom, txt = l.split(":", 1); nom, _, img = nom.partition("@"); moi = nom.strip() == "Moi"
        img = img.strip() or ("belier" if moi else "foi")
        o.append(f'<div class="rl{" moi" if moi else ""}"><img src="img/{img}.webp" alt="" loading="lazy" width="44" height="44"><p><b>{"Toi" if moi else en_ligne(nom.strip())}</b>{en_ligne(txt.strip())}</p></div>')
    return "".join(o) + "</div>"

def barres(titre, lignes):
    o = [f'<figure class="bars"><figcaption>{en_ligne(titre)}</figcaption>']
    for l in lignes:
        if not l.strip(): continue
        a, v, t = [x.strip() for x in l.split("|")]
        o.append(f'<div><span>{en_ligne(a)}</span><i style="--v:{float(v):g}%"></i><b>{en_ligne(t)}</b></div>')
    return "".join(o) + "</figure>"

def phrase(titre, lignes):
    s = " ".join(l.strip() for l in lignes if l.strip()); out = []
    for p in re.split(r"(\[[a-z]:[^\]]*\])", s):
        if not p.strip(): continue
        m = re.match(r"\[([a-z]):([^\]]*)\]", p)
        out.append(f'<button type="button" class="sg {m[1]}" data-sg="{m[1]}">{en_ligne(m[2].strip())}</button>' if m else f"<span>{en_ligne(p.strip())}</span>")
    return f'<div class="ann">{f"<p class=lieu>{en_ligne(titre)}</p>" if titre else ""}<p class="sgs">{" ".join(out)}</p><p class="exp" aria-live="polite">Touche un morceau en couleur pour voir ce qu’il fait.</p></div>'

def dose(titre, lignes, ou):
    q, v = [x.strip() for x in titre.split("|")]; d = {"q": typo(q), "v": typo(v), "p": [None] * 4}
    for l in lignes:
        if not l.strip(): continue
        k, t = l.split(":", 1); k, t = k.strip(), t.strip()
        if k in "1234": d["p"][int(k) - 1] = typo(t)
        elif k == "juste": d["j"] = [int(x) - 1 for x in (t.split("-") * 2)[:2]]
        elif k == "note": d["w"] = typo(t)
        else: sys.exit(f"{ou} : clé inconnue dans dose : {k}")
    assert all(d["p"]) and "j" in d and "w" in d, f"{ou} : dose incomplète ({q})"
    return f'<div class="wd" data-dose="{attr(d)}"></div>'

def tableau(lignes):
    r = [[en_ligne(c.strip()) for c in l.split("|")] for l in lignes if l.strip()]
    assert len({len(x) for x in r}) == 1, r
    return '<div class="tab"><table><thead><tr>' + "".join(f"<th scope=col>{c}</th>" for c in r[0]) + "</tr></thead><tbody>" + "".join("<tr>" + "".join(f"<td>{c}</td>" for c in x) + "</tr>" for x in r[1:]) + "</tbody></table></div>"

def quiz(lignes, ou):
    Q = []
    for l in lignes:
        l = l.strip()
        if not l: continue
        if l[0] == "?": Q.append({"q": typo(l[1:].strip()), "r": []})
        elif l[0] in "+-":
            assert "=>" in l, f"{ou} : pourquoi manquant : {l}"
            t, w = l[1:].split("=>"); Q[-1]["r"].append([typo(t.strip()), int(l[0] == "+"), typo(w.strip())])
        else: Q[-1]["q"] += " " + typo(l)
    for q in Q: assert sum(x[1] for x in q["r"]) == 1 and len(q["r"]) >= 3, f"{ou} : quiz : {q['q']}"
    return Q

def lire(f):
    brut = f.read_text(encoding="utf8"); _, tete, corps = brut.split("---\n", 2); M = dict(l.split(":", 1) for l in tete.strip().splitlines()); M = {k.strip(): v.strip() for k, v in M.items()}
    L = {"h": M["halte"], "t": typo(M["titre"]), "a": typo(M["accroche"]), "mi": [typo(x.strip()) for x in M["mission"].split("|")], "q": [], "src": [], "ess": []}
    L["mi"][2] = int(L["mi"][2]); out, par, liste, ess = [], [], None, False; mots = 0
    def vide():
        nonlocal par, liste
        if par: out.append(f"<p>{en_ligne(' '.join(par))}</p>"); par = []
        if liste: out.append(f"<{liste[0]}>" + "".join(f"<li>{en_ligne(x)}</li>" for x in liste[1]) + f"</{liste[0]}>"); liste = None
    ls = corps.splitlines(); i = 0
    while i < len(ls):
        l = ls[i].rstrip(); i += 1; m = re.match(r":::\s*(\w+)\s*(.*)", l)
        if m:
            vide(); b = []
            while i < len(ls) and ls[i].strip() != ":::": b.append(ls[i]); i += 1
            if i >= len(ls): sys.exit(f"{f.name} : bloc {m[1]} non fermé")
            i += 1; g, t = m[1], m[2].strip()
            if g not in ("quiz", "sources"): mots += len(re.findall(r"\w+", " ".join(b)))
            if g == "dialogue": out.append(dialogue(t, b))
            elif g == "retenir": out.append(f'<aside class="ret"><img src="img/vieux.webp" alt="" loading="lazy" width="84" height="84"><p>{en_ligne(" ".join(x.strip() for x in b if x.strip()))}</p></aside>')
            elif g == "barres": out.append(barres(t, b))
            elif g == "phrase": out.append(phrase(t, b))
            elif g == "dose": out.append(dose(t, b, f.name))
            elif g == "question": out.append(f'<details class="qz"><summary>{en_ligne(t)}</summary><p>{en_ligne(" ".join(x.strip() for x in b if x.strip()))}</p></details>')
            elif g == "tableau": out.append(tableau(b))
            elif g == "quiz": L["q"] = quiz(b, f.name)
            elif g == "sources": L["src"] = [en_ligne(x.strip().lstrip("- ")) for x in b if x.strip()]
            else: sys.exit(f"{f.name} : bloc inconnu : {g}")
            continue
        mots += len(re.findall(r"\w+", l))
        if not l.strip(): vide()
        elif l.startswith("### "): vide(); out.append(f"<h3>{en_ligne(l[4:])}</h3>")
        elif l.startswith("## "): vide(); ess = l[3:].strip() == "L'essentiel"; out.append(f"<h2>{en_ligne(l[3:])}</h2>")
        elif l.startswith("> "): vide(); out.append(f"<blockquote>{en_ligne(l[2:])}</blockquote>")
        elif re.match(r"(- |\d+\. )", l):
            k = "ul" if l[0] == "-" else "ol"; x = re.sub(r"^(- |\d+\. )", "", l)
            if par: vide()
            if not liste or liste[0] != k: vide(); liste = [k, []]
            liste[1].append(x)
            if ess: L["ess"].append(en_ligne(x))
        else:
            if liste: vide()
            par.append(l.strip())
    vide(); L["html"] = "".join(out); L["n"] = mots; L["m"] = max(1, round(mots / MOTS_MIN))
    for c in ("q", "src", "ess"):
        if not L[c]: print(f"  attention : {f.name} sans {c}")
    if "—" in corps or "–" in corps: print(f"  attention : tiret long dans {f.name}")
    return M["id"], L

if __name__ == "__main__":
    R = dict(lire(f) for f in sorted((RAC / "lecons").glob("*.md"))); tot = 0
    for k, v in R.items(): tot += v["n"]; print(f"{k:7} {v['n']:5} mots  {v['m']:3} min  {v['t']}")
    print(f"{len(R)} leçons, {tot} mots, {sum(v['m'] for v in R.values())} minutes de lecture")
    (RAC / "js/lecons.js").write_text("// Fabriqué par outils/lecons.py à partir de lecons/*.md\nconst LECONS = " + json.dumps(R, ensure_ascii=False, separators=(",", ":")).replace("</", "<\\/") + ";\n", encoding="utf8")
