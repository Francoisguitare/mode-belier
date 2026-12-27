# Mode bélier

Un jeu pour apprendre à tenir bon face à la mauvaise foi, sans devenir agressif, et à garder de la douceur avec ceux qui la méritent.

Dix adversaires en feutrine, une manœuvre chacun : le flou, la certitude (ceux qui ont toujours raison), la culpabilité, le sarcasme, le passif-agressif, le baratin, l'histoire réécrite, l'intimidation, la diversion, et le loup qui mélange tout. Un onzième personnage, le chien, est de bonne foi : lui, il faut l'écouter.

## Le cursus

18 haltes, 107 étapes, du camp de base au sommet. Une halte, c'est une leçon à lire, puis des exercices.

- **Leçons** : 27 textes longs, avec des dialogues, des exemples et un quiz.
- **Lire** : reconnaître la manœuvre.
- **Riposter** : choisir la réponse ferme, ni molle ni agressive.
- **Dégraisser** : enlever les excuses et les justifications.
- **Voix haute** : dire la phrase pour de vrai.
- **Doser** : choisir entre quatre crans (laine, clair, net, corne) selon la personne et ce qui s'est déjà passé.
- **Garder ou couper** : trier les mots qui réchauffent et les mots qui affaiblissent.
- **Bonne foi** : distinguer quelqu'un d'honnête de quelqu'un qui esquive.
- **Monter et redescendre** : changer de cran pendant la conversation.
- **Comment ça s'appelle ?** : mettre un nom sur chaque procédé. Le lexique en compte 107, avec une définition, un exemple et une réponse possible (`js/noms.js`).
- **Fait, avis ou pari** : ranger une affirmation avant d'y répondre.
- **Du nouveau ?** : pendant que l'autre insiste, distinguer une vraie raison d'une voix qui monte.
- **Duel** : tenir jusqu'au bout.

## Côté technique

Site statique, sans installation : `index.html` à la racine, à servir avec GitHub Pages. La progression reste dans le navigateur.

En local : `python3 -m http.server` puis http://localhost:8000

L'accueil tient sur un écran et n'a qu'un bouton, qui mène toujours à la bonne étape. Le reste est rangé dans Ressources et Progrès (`js/ecrans.js`).

Les leçons s'écrivent dans `lecons/*.md`. Après une modification, `python3 outils/lecons.py` régénère `js/lecons.js`.
