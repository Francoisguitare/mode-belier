// Le cursus : 18 haltes sur un sentier de montagne. « L-xx » = leçon à lire, le reste = exercices.
// Ne jamais renommer un identifiant d'étape : la progression du joueur est enregistrée dessus.
const animalPas = k => [`L-${k}`, ...[0, "nom", 1, 2, 3, 4].map(i => `${k}-${i}`)], refugePas = k => [`L-${k}`, `${k}-dose`, `${k}-ech`];
const SENTIER = [
  { id: "camp", d: "Avant d'affronter qui que ce soit : ce que tes mots font aux gens, et comment savoir à qui tu parles.", ic: "tente", t: "Camp de base", s: "La laine et les cornes", col: "#a8541c", x: 298, y: 676, sait: "Garder tes formes là où elles font du bien, et les enlever là où elles te coûtent.", pas: ["L-b1", "L-b2", "camp-gras", "L-b3", "L-b4", "camp-foi", "L-b5", "camp-dose", "L-b6", "camp-ech"] },
  { id: "flou", x: 190, y: 692, sait: "Obtenir une date, un chiffre ou un nom de quelqu'un qui tourne autour.", pas: animalPas("flou") },
  // libre : ouverte dès le début, sans avoir fini ce qui précède
  { id: "dogme", libre: 1, x: 82, y: 676, sait: "Garder ton avis et ta décision face à quelqu'un qui a toujours raison, sans chercher à le convaincre.", pas: ["L-d1", "dogme-0", "dogme-nom", "dogme-sait", "L-d2", "dogme-1", "dogme-2", "dogme-dose", "L-d3", "dogme-vent", "dogme-3", "dogme-ech", "dogme-4"] },
  { id: "culpa", x: 106, y: 574, sait: "Dire non à quelqu'un qui a de la peine, sans te justifier et sans te durcir.", pas: animalPas("culpa") },
  { id: "r1", d: "Ta moitié, ta famille, tes amis. Ils ont droit à tes formes, et aussi à ta franchise.", ic: "coeur", t: "Ceux que tu aimes", s: "Refuge", col: "#b23a48", x: 214, y: 566, sait: "Demander, refuser et reprocher à un proche sans abîmer le lien.", pas: refugePas("r1") },
  { id: "sarca", x: 296, y: 464, sait: "Répondre à une pique sans rire jaune et sans piquer plus fort.", pas: animalPas("sarca") },
  { id: "passif", x: 212, y: 484, sait: "Faire sortir un reproche caché, et arrêter de deviner.", pas: animalPas("passif") },
  { id: "r2", d: "Messages, mails, groupes. Là où personne ne voit ton sourire.", ic: "lettre", t: "Par écrit", s: "Refuge", col: "#7a5230", x: 130, y: 468, sait: "Écrire un message clair qui reste chaleureux, et lire ceux des autres sans te faire un film.", pas: refugePas("r2") },
  { id: "barat", x: 58, y: 446, sait: "Reconnaître les techniques de vente, et prendre ton temps.", pas: animalPas("barat") },
  { id: "r3", d: "La boulangère, le serveur, le voisin, le vendeur. Des gens qu'on croise, et qu'on recroise.", ic: "panier", t: "Inconnus et commerçants", s: "Refuge", col: "#a06a14", x: 88, y: 352, sait: "Être charmant avec la boulangère et impossible à faire signer.", pas: refugePas("r3") },
  { id: "recrit", x: 182, y: 376, sait: "Tenir ta version des faits, sans douter pour rien et sans accuser trop vite.", pas: animalPas("recrit") },
  { id: "r4", d: "Ceux qui te paient, et que tu veux garder. Pas à n'importe quel prix.", ic: "ticket", t: "Tes clients", s: "Refuge", col: "#35707a", x: 274, y: 354, sait: "Être généreux avec un client sincère, et droit avec celui qui tire sur la corde.", pas: refugePas("r4") },
  { id: "intim", x: 256, y: 258, sait: "Garder ta place quand quelqu'un hausse le ton.", pas: animalPas("intim") },
  { id: "r5", d: "Prix, remises, délais. Obtenir mieux sans te fâcher.", ic: "balance", t: "Négocier", s: "Refuge", col: "#5f6b2b", x: 178, y: 280, sait: "Annoncer un prix, te taire, et ne pas reculer avant qu'on te le demande.", pas: refugePas("r5") },
  { id: "diver", x: 104, y: 254, sait: "Garder un seul sujet sur la table.", pas: animalPas("diver") },
  { id: "r6", d: "Des gens que tu diriges, et que tu veux garder.", ic: "groupe", t: "Ton équipe", s: "Refuge", col: "#7b3f6d", x: 130, y: 162, sait: "Demander, corriger et recadrer quelqu'un que tu veux garder.", pas: refugePas("r6") },
  { id: "loup", x: 226, y: 166, sait: "Tenir quand tout arrive en même temps.", pas: ["L-loup", "loup-0", "loup-nom", "loup-1", "loup-2"] },
  { id: "som", d: "Tu connais toutes les manœuvres. Il reste à mener des gens qui n'en font pas.", ic: "drapeau", t: "Le sommet", s: "Mener", col: "#c08a1e", x: 180, y: 66, sait: "Décider, annoncer, recadrer et réparer, avec la bonne dose à chaque fois.", pas: ["L-s1", "L-s2", "L-s3", "som-dose", "som-ech"] }
];
for (const h of SENTIER) { const f = FAM[h.id]; if (f) { h.an = h.id; h.t = f.an; h.s = f.nom; h.col = f.col; h.d = `${f.fait} ${f.signe}`; } h.pas = h.pas.filter(p => !p.startsWith("L-") || LECONS[p.slice(2)]); }

// Les quatre crans : de la laine à la corne
const CRANS = [
  { n: "Laine", s: "toutes les formes", d: "Tu prends soin de l'autre autant que du sujet. Pour les gens bien, quand rien ne presse." },
  { n: "Clair", s: "chaleureux et direct", d: "La demande d'abord, une raison si elle aide, un mot gentil. Ton réglage de tous les jours." },
  { n: "Net", s: "poli et court", d: "Ni excuse, ni raison, ni détour. Pour quelqu'un qui a déjà esquivé." },
  { n: "Corne", s: "la limite", d: "Tu nommes ce qui se passe, tu dis la suite, et tu le fais. Jamais d'insulte." }
];

// Les sept familles de mots qu'on ajoute autour d'une demande
const MOTSF = {
  c: { n: "Chaleur", d: "Bonjour, merci, s'il te plaît, le prénom.", garde: "La politesse ne t'affaiblit jamais. Elle dit « je te respecte », et ta demande reste entière.", coupe: "Ici, ce mot gentil n'est plus de la politesse : il s'excuse de demander." },
  l: { n: "Choix", d: "« Tu peux me dire non. »", garde: "Cette personne a vraiment le choix. Le dire met à l'aise, et son oui sera un vrai oui.", coupe: "Tu proposes un choix qui n'existe pas. Il va le prendre." },
  h: { n: "Doute", d: "Peut-être, un peu, je crois, juste.", garde: "Tu doutes pour de vrai. Le dire est honnête, et ça évite de braquer.", coupe: "Tu ne doutes pas. Ce mot fait croire que si, et il s'engouffre dedans." },
  e: { n: "Excuse", d: "Désolé, pardon, je suis confus.", garde: "Tu as causé un tort, ou tu déranges pour de bon. L'excuse a sa place.", coupe: "Tu n'as rien fait de mal. S'excuser de demander, c'est se déclarer en faute." },
  x: { n: "Explication", d: "Parce que, c'est que, vu que.", garde: "Cette personne veut comprendre, pas négocier. Une raison courte l'aide à dire oui.", coupe: "Chaque raison est une prise : il va discuter la raison au lieu de répondre." },
  r: { n: "Rabais", d: "Je suis sûrement bête, mais… C'est pas grave, hein.", garde: "", coupe: "Tu baisses toi-même la valeur de ce que tu dis. Personne ne te l'avait demandé." },
  s: { n: "Porte de sortie", d: "Si jamais tu as le temps. Sinon, tant pis.", garde: "Ta demande est un vrai souhait, pas un besoin. Tu peux laisser la porte ouverte.", coupe: "Tu annules ta demande dans la phrase où tu la fais." }
};
if (typeof module !== "undefined") module.exports = { SENTIER, CRANS, MOTSF };
