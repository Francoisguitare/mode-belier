# Mode bélier

Un jeu pour les gens trop gentils : apprendre à accuser. Montrer du doigt celui qui l'a fait, rendre la responsabilité à qui elle appartient, et ne plus lâcher la phrase.

L'idée du jeu : une accusation touche parce qu'elle est vraie et qu'elle vise ce que l'autre a fait. « Trop gentil » lui permet de s'en sortir. « À côté » (insulte, généralité, menace) aussi.

## Le parcours

14 haltes, 72 étapes : le doigt, le oui qui n'en est pas un, la litière, l'excuse, la patate chaude, les larmes, le retour à l'envoyeur, celui qui était sûr, la négociation, l'équipe, la suite, l'ado, les amis, le sommet.

Dans chaque halte :

- **Une leçon** à lire, avec des dialogues et un quiz.
- **Pointe du doigt** : trois réponses, une seule touche.
- **Monter l'accusation** : le fait, le doigt, la patate. À la halte de la patate : trier à qui est le problème.
- **Avec tes mots** : écrire, dicter ou dire sa propre accusation.
- **Face à face** : garder le doigt levé pendant que l'autre cherche la sortie.

Trois haltes parlent de la suite : la personne ne répare pas, tu fais quoi ? Une suite, c'est ce que le joueur fait, lui : en lien avec le problème, à sa portée, vraiment tenue, avec une porte pour revenir. On y trie aussi les suites, les punitions et le vent, et on y mesure jusqu'où aller avec un ami. Jamais de violence, jamais de vengeance.

Le premier jeu (18 haltes, dix animaux de mauvaise foi, le dosage, la bonne foi, le lexique de 107 procédés) reste ouvert dans Ressources, avec les étoiles déjà gagnées.

## Côté technique

Site statique, sans installation : `index.html` à la racine, à servir avec GitHub Pages. La progression reste dans le navigateur.

En local : `python3 -m http.server` puis http://localhost:8000

L'accueil tient sur un écran et n'a qu'un bouton, qui mène toujours à la bonne étape. Le reste est rangé dans Ressources et Progrès (`js/ecrans.js`).

- `js/doigt.js` : les situations et les répliques du nouveau parcours.
- `js/pourquoi.js` : les explications après chaque réponse. Elles ne citent que des phrases visibles à l'écran.
- `js/suite.js` : les trois haltes sur la suite, avec leurs explications.
- `js/accuse.js` : ses exercices, et l'analyse d'une phrase écrite par le joueur.
- `js/cursus.js` : les deux parcours.
- `lecons/*.md` : les leçons. Après une modification, `python3 outils/lecons.py` régénère `js/lecons.js`.

## Claude dans le jeu

Dans l'appli Claude, l'adversaire et le juge marchent tout seuls. Sur GitHub Pages, chacun colle sa propre clé d'API (Progrès, Réglages, « Claude dans le jeu »). La clé reste dans le navigateur, à part de la sauvegarde, et ne part que vers `api.anthropic.com`. Ne jamais mettre de clé dans ce dépôt.

- `js/ia.js` : la connexion, les erreurs, le compteur de dépense, la voix du téléphone.
- `js/anthropic.min.js` : le SDK officiel, chargé seulement quand une clé est là. Pour le refaire : un fichier `e.js` contenant `import Anthropic from "@anthropic-ai/sdk"; window.AnthropicSDK = Anthropic;`, puis `npx esbuild e.js --bundle --minify --format=iife --platform=browser --target=es2021`.
