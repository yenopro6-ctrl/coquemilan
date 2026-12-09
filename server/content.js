// Contenu pédagogique de NOX ACADEMY.
// Chaque cours contient des leçons (blocs de contenu) et, pour certaines, un quiz.
// Ce fichier est la source de vérité du catalogue : il alimente la base au démarrage.

const code = (lang, source) => ({ type: 'code', lang, code: source.trim() });
const text = (value) => ({ type: 'text', text: value.trim() });
const heading = (value) => ({ type: 'heading', text: value.trim() });
const lead = (value) => ({ type: 'lead', text: value.trim() });
const list = (items) => ({ type: 'list', items });
const callout = (title, value) => ({ type: 'callout', title, text: value.trim() });

export const courses = [
  {
    slug: 'python-fondamentaux',
    title: 'Python : les fondamentaux',
    category: 'Programmation',
    level: 'Débutant',
    accent: 'indigo',
    monogram: 'Py',
    duration: 320,
    isPremium: false,
    summary:
      'Apprenez à lire, écrire et penser en Python : variables, conditions, boucles et fonctions, avec des exercices corrigés.',
    description:
      "Python est le langage idéal pour commencer : sa syntaxe se lit comme de l'anglais et il est utilisé partout, de l'automatisation à l'intelligence artificielle. Dans ce cours, vous écrivez du code dès la première leçon et vous terminez avec un programme complet, testé et lisible.",
    outcomes: [
      'Écrire et exécuter vos premiers programmes Python',
      'Manipuler variables, types et chaînes de caractères',
      'Contrôler le flux avec les conditions et les boucles',
      'Structurer votre code avec des fonctions réutilisables',
    ],
    lessons: [
      {
        slug: 'premiers-pas',
        title: 'Premiers pas avec Python',
        duration: 25,
        isPreview: true,
        blocks: [
          lead(
            "Un programme, c'est une suite d'instructions exécutées dans l'ordre. Python vous laisse vous concentrer sur la logique plutôt que sur la syntaxe.",
          ),
          heading('Écrire sa première ligne'),
          text(
            "La fonction print() affiche une valeur dans le terminal. En Python, les guillemets délimitent un texte (une chaîne de caractères) et les commentaires commencent par #.",
          ),
          code(
            'python',
            `
# mon_premier.py
print("Bonjour, NOX ACADEMY !")
print(2 + 3)  # les calculs sont évalués avant l'affichage
            `,
          ),
          callout(
            'À retenir',
            "Python est sensible à la casse : Print n'existe pas, print oui. Et l'indentation (les espaces en début de ligne) fait partie de la grammaire.",
          ),
          heading('Variables et types'),
          text(
            "Une variable est un nom associé à une valeur. Les types de base sont les nombres entiers (int), les nombres décimaux (float), les chaînes (str) et les booléens (bool).",
          ),
          code(
            'python',
            `
prenom = "Nox"
age = 21
taille = 1.78
est_inscrit = True

print(type(prenom))   # <class 'str'>
print(f"{prenom} a {age} ans")  # f-string : insertion de variables
            `,
          ),
          list([
            'int : nombres entiers, par exemple 42',
            'float : nombres à virgule, par exemple 3.14',
            'str : texte entre guillemets simples ou doubles',
            'bool : True ou False (toujours avec une majuscule)',
          ]),
          heading('Exercice guidé'),
          text(
            "Créez trois variables (nom, langage, heures) puis affichez une phrase du type : « Ada apprend Python pendant 4 heures ». Vérifiez le résultat en changeant les valeurs.",
          ),
        ],
      },
      {
        slug: 'conditions',
        title: 'Prendre des décisions : les conditions',
        duration: 30,
        isPreview: false,
        blocks: [
          lead(
            "Un programme utile réagit à des situations différentes. Les conditions permettent d'exécuter un bloc seulement si une expression est vraie.",
          ),
          code(
            'python',
            `
note = 14

if note >= 16:
    mention = "excellent"
elif note >= 12:
    mention = "bien"
else:
    mention = "à consolider"

print(mention)  # bien
            `,
          ),
          text(
            "if évalue une condition, elif ajoute des cas intermédiaires et else couvre tout le reste. Les deux points ouvrent un bloc, matérialisé par l'indentation.",
          ),
          heading('Comparer et combiner'),
          list([
            '== égalité, != différence, > < >= <= comparaisons',
            'and : vrai si les deux conditions sont vraies',
            'or : vrai si au moins une condition est vraie',
            'not : inverse une condition',
          ]),
          code(
            'python',
            `
age = 17
a_un_accord_parental = True

if age >= 18 or a_un_accord_parental:
    print("Inscription autorisée")
else:
    print("Accord parental requis")
            `,
          ),
          callout(
            'Piège classique',
            "En Python, = affecte une valeur et == la compare. if note = 14 provoque une erreur : c'est une bonne nouvelle, elle vous évite un bug silencieux.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Que va afficher ce programme ?\nx = 5\nif x > 10:\n    print("grand")\nelif x > 3:\n    print("moyen")\nelse:\n    print("petit")',
              options: ['grand', 'moyen', 'petit', 'rien'],
              answer: 1,
              explanation: 'x vaut 5 : la première condition est fausse, la deuxième (x > 3) est vraie, donc "moyen" est affiché.',
            },
            {
              prompt: 'Quelle expression teste si l’âge est entre 13 et 19 ans inclus ?',
              options: ['13 < age < 19', 'age >= 13 and age <= 19', 'age >= 13 or age <= 19', 'age == 13, 19'],
              answer: 1,
              explanation: 'Il faut deux comparaisons reliées par and. La forme 13 < age < 19 est correcte en Python mais exclut les bornes 13 et 19.',
            },
            {
              prompt: 'Quel mot-clé couvre le cas où aucune condition précédente n’est vraie ?',
              options: ['elif', 'else', 'default', 'case'],
              answer: 1,
              explanation: 'else est le bloc de repli, exécuté seulement si toutes les conditions précédentes sont fausses.',
            },
          ],
        },
      },
      {
        slug: 'boucles',
        title: 'Répéter : les boucles for et while',
        duration: 30,
        isPreview: false,
        blocks: [
          lead(
            "Répéter une action est le cœur de l'automatisation. Python propose for pour parcourir une séquence et while pour répéter tant qu'une condition tient.",
          ),
          code(
            'python',
            `
for jour in ["lundi", "mardi", "mercredi"]:
    print(f"Je révise {jour}")

for i in range(3):
    print("Tour", i)  # 0, 1, 2

total = 0
n = 1
while n <= 5:
    total += n
    n += 1
print(total)  # 15
            `,
          ),
          text(
            "range(3) produit 0, 1, 2 : Python compte à partir de 0 et exclut la borne haute. C'est une convention que vous retrouverez partout.",
          ),
          heading('Boucler sur des données'),
          code(
            'python',
            `
progression = {"Python": 80, "HTML": 45, "CSS": 20}

for cours, pourcentage in progression.items():
    barre = "#" * (pourcentage // 10)
    print(f"{cours:8} {barre:10} {pourcentage}%")
            `,
          ),
          callout(
            'Boucle infinie',
            "Dans un while, la variable de condition doit changer à l'intérieur de la boucle. Sinon le programme tourne sans fin : c'est l'erreur la plus fréquente des débutants.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Combien de fois s’exécute ce bloc ?\nfor i in range(1, 5):\n    print(i)',
              options: ['5 fois', '4 fois', '3 fois', '4 fois + la borne 5'],
              answer: 1,
              explanation: 'range(1, 5) produit 1, 2, 3, 4 : la borne haute est exclue, donc quatre tours.',
            },
            {
              prompt: 'Quel est le risque principal d’un while ?',
              options: ['Il ne peut pas contenir de print', 'Il ne boucle jamais', 'Il peut tourner à l’infini si la condition ne change pas', 'Il remplace les fonctions'],
              answer: 2,
              explanation: 'Si la condition reste vraie, la boucle ne s’arrête jamais. On modifie toujours la variable testée à l’intérieur.',
            },
            {
              prompt: 'Que vaut total à la fin ?\ntotal = 0\nfor n in [2, 4, 6]:\n    total += n',
              options: ['6', '12', '246', '0'],
              answer: 1,
              explanation: 'On additionne 2 + 4 + 6, soit 12.',
            },
          ],
        },
      },
      {
        slug: 'fonctions',
        title: 'Structurer son code avec les fonctions',
        duration: 35,
        isPreview: false,
        blocks: [
          lead(
            "Une fonction encapsule un traitement réutilisable. Nommer ses fonctions, c'est documenter son programme et éviter la duplication.",
          ),
          code(
            'python',
            `
def moyenne(notes):
    """Retourne la moyenne d'une liste de notes."""
    if not notes:
        return 0
    return sum(notes) / len(notes)


resultat = moyenne([12, 16, 9])
print(round(resultat, 1))  # 12.3
            `,
          ),
          text(
            "def nom(paramètres) définit une fonction, return renvoie un résultat. Sans return, la fonction renvoie None.",
          ),
          heading('Valeurs par défaut et arguments nommés'),
          code(
            'python',
            `
def saluer(prenom, message="Bienvenue"):
    return f"{message}, {prenom} !"

print(saluer("Maya"))                    # Bienvenue, Maya !
print(saluer("Maya", message="Bravo"))   # Bravo, Maya !
            `,
          ),
          list([
            'Un paramètre avec valeur par défaut est optionnel',
            'Les arguments nommés rendent les appels lisibles',
            'Une fonction courte et bien nommée se teste plus facilement',
          ]),
          callout(
            'Prochaine étape',
            "Vous savez écrire des programmes Python structurés. Le cours JavaScript réutilise ces mêmes idées dans le navigateur : variables, conditions, boucles et fonctions.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Que renvoie une fonction Python sans instruction return ?',
              options: ['0', 'None', 'Une erreur', 'Le dernier print'],
              answer: 1,
              explanation: 'Sans return explicite, Python renvoie None.',
            },
            {
              prompt: 'Quel appel est valide ?\ndef saluer(prenom, message="Bienvenue")',
              options: ['saluer()', 'saluer("Maya")', 'saluer(message="Salut")', 'saluer("Maya", "Salut", "!")'],
              answer: 1,
              explanation: 'prenom est obligatoire, message a une valeur par défaut. saluer("Maya") est donc correct.',
            },
          ],
        },
      },
    ],
  },

  {
    slug: 'html-structurer-le-web',
    title: 'HTML : structurer le web',
    category: 'Web',
    level: 'Débutant',
    accent: 'blue',
    monogram: 'H',
    duration: 240,
    isPremium: false,
    summary:
      'Comprenez la structure d’une page web : balises sémantiques, liens, formulaires et bonnes pratiques d’accessibilité.',
    description:
      "HTML est le squelette de chaque site que vous visitez. Ce cours vous apprend à construire des pages claires, accessibles et correctement structurées, une base indispensable avant d'aborder le CSS et JavaScript.",
    outcomes: [
      'Écrire un document HTML valide de zéro',
      'Choisir les balises sémantiques adaptées',
      'Créer liens, listes, images et formulaires accessibles',
      'Structurer une page complète prête à être stylée en CSS',
    ],
    lessons: [
      {
        slug: 'anatomie-dune-page',
        title: 'Anatomie d’une page HTML',
        duration: 20,
        isPreview: true,
        blocks: [
          lead(
            "Un document HTML est un arbre d'éléments. Chaque élément possède une balise ouvrante, un contenu et une balise fermante.",
          ),
          code(
            'html',
            `
<!doctype html>
<html lang="fr">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Mon premier site</title>
  </head>
  <body>
    <h1>NOX ACADEMY</h1>
    <p>Apprendre à créer, vraiment.</p>
  </body>
</html>
            `,
          ),
          list([
            'head : informations invisibles (encodage, titre, styles)',
            'body : tout ce que voit le visiteur',
            'meta viewport : indispensable pour un affichage correct sur mobile',
            'lang="fr" : indique la langue aux lecteurs d’écran et aux moteurs de recherche',
          ]),
          callout(
            'Un titre, un seul',
            "Une page contient un unique h1. Les titres suivants descendent en h2 puis h3 : c'est le plan du document, pas une question de taille de police.",
          ),
        ],
      },
      {
        slug: 'semantique',
        title: 'La sémantique au service du contenu',
        duration: 25,
        isPreview: false,
        blocks: [
          lead(
            "Les balises sémantiques décrivent le rôle du contenu. Elles rendent la page compréhensible pour les moteurs de recherche, les lecteurs d'écran et vos futurs collègues.",
          ),
          code(
            'html',
            `
<body>
  <header>
    <nav aria-label="Navigation principale">
      <a href="/">Accueil</a>
      <a href="/cours">Cours</a>
    </nav>
  </header>

  <main>
    <article>
      <h1>Créer son premier jeu Roblox</h1>
      <p>Un parcours en quatre étapes.</p>
      <section>
        <h2>Préparer la scène</h2>
        <p>Ouvrez Roblox Studio et choisissez le modèle Baseplate.</p>
      </section>
    </article>
  </main>

  <footer>
    <p>© 2026 NOX ACADEMY</p>
  </footer>
</body>
            `,
          ),
          text(
            "header, nav, main, article, section, aside et footer remplacent avantageusement une succession de div. Le lecteur d'écran peut alors sauter directement au contenu principal.",
          ),
          heading('Images et textes alternatifs'),
          code('html', `<img src="/images/python.png" alt="Écran de code Python affichant une boucle for" width="640" height="360" />`),
          callout(
            'alt utile',
            "Un texte alternatif décrit l'information apportée par l'image. Une image purement décorative utilise alt=\"\" pour être ignorée.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Quelle balise contient le contenu principal et unique de la page ?',
              options: ['<div>', '<main>', '<section>', '<body>'],
              answer: 1,
              explanation: 'main identifie le contenu principal. On n’en met qu’un par page.',
            },
            {
              prompt: 'À quoi sert l’attribut alt d’une image ?',
              options: ['À définir sa taille', 'À fournir un texte de remplacement accessible', 'À ajouter une bordure', 'À charger l’image plus vite'],
              answer: 1,
              explanation: 'alt décrit l’image pour les lecteurs d’écran et s’affiche si l’image ne charge pas.',
            },
            {
              prompt: 'Pourquoi déclarer lang="fr" sur <html> ?',
              options: ['Pour traduire automatiquement la page', 'Pour indiquer la langue aux technologies d’assistance', 'Pour changer la police', 'Ce n’est pas utile'],
              answer: 1,
              explanation: 'lang permet une prononciation et une indexation correctes de la page.',
            },
          ],
        },
      },
      {
        slug: 'liens-et-formulaires',
        title: 'Liens, listes et formulaires',
        duration: 30,
        isPreview: false,
        blocks: [
          lead(
            "Les liens tissent le web, les listes organisent l'information et les formulaires collectent les données. Trois briques que vous utiliserez tous les jours.",
          ),
          code(
            'html',
            `
<a href="/cours/python-fondamentaux">Découvrir le cours Python</a>
<a href="https://developer.mozilla.org" target="_blank" rel="noopener noreferrer">Documentation</a>

<ul>
  <li>Cours gratuits</li>
  <li>Cours Premium</li>
</ul>

<form action="/api/inscription" method="post">
  <label for="email">Adresse e-mail</label>
  <input id="email" name="email" type="email" required autocomplete="email" />

  <label for="mot-de-passe">Mot de passe</label>
  <input id="mot-de-passe" name="password" type="password" minlength="8" required />

  <button type="submit">Créer mon compte</button>
</form>
            `,
          ),
          list([
            'Chaque input possède un label relié par for/id : cliquer sur le label active le champ',
            'type="email" déclenche une validation native sur mobile',
            'required et minlength documentent les contraintes attendues',
            'rel="noopener noreferrer" sécurise les liens ouverts dans un nouvel onglet',
          ]),
          callout(
            'Côté serveur aussi',
            "La validation HTML améliore l'expérience, mais elle se contourne. Toute règle importante doit être revérifiée sur le serveur, comme le fait NOX ACADEMY à l'inscription.",
          ),
        ],
      },
      {
        slug: 'page-complete',
        title: 'Assembler une page complète',
        duration: 30,
        isPreview: false,
        blocks: [
          lead(
            "Réunissons les briques : un en-tête, une navigation, un contenu structuré, une section tarifaire et un pied de page.",
          ),
          code(
            'html',
            `
<header class="site-header">
  <a class="brand" href="/">NOX ACADEMY</a>
  <nav aria-label="Navigation principale">
    <ul>
      <li><a href="/cours">Cours</a></li>
      <li><a href="/premium">Premium</a></li>
    </ul>
  </nav>
</header>

<main>
  <section class="hero">
    <h1>Apprenez à créer, vraiment.</h1>
    <p>Python, web, jeux, design et 3D.</p>
    <a class="btn" href="/inscription">Commencer gratuitement</a>
  </section>

  <section aria-labelledby="tarifs">
    <h2 id="tarifs">Formules</h2>
    <ul class="plans">
      <li><h3>Gratuit</h3><p>3 cours complets</p></li>
      <li><h3>Premium</h3><p>Tous les parcours</p></li>
    </ul>
  </section>
</main>

<footer>
  <p>© 2026 NOX ACADEMY — Tous droits réservés.</p>
</footer>
            `,
          ),
          text(
            "Les classes (class) ne changent rien visuellement : elles préparent le travail du CSS. Une structure HTML claire rend la mise en page beaucoup plus simple.",
          ),
          callout(
            'Vérifier son travail',
            "Ouvrez la page dans le navigateur, puis l'inspecteur (F12). L'onglet Éléments montre l'arbre réel : c'est le meilleur moyen de repérer une balise mal fermée.",
          ),
        ],
      },
    ],
  },

  {
    slug: 'css-design-et-mise-en-page',
    title: 'CSS : design & mise en page',
    category: 'Web',
    level: 'Débutant',
    accent: 'violet',
    monogram: 'C',
    duration: 280,
    isPremium: false,
    summary:
      'Maîtrisez les bases du design web : couleurs, typographie, espacements, Flexbox, Grid et responsive design.',
    description:
      "Le CSS transforme une structure en interface. Ce cours vous donne une méthode de design sobre et professionnelle : variables, hiérarchie typographique, rythme vertical, mises en page Flexbox et Grid, puis adaptation au mobile.",
    outcomes: [
      'Cibler les éléments avec des sélecteurs propres',
      'Construire un système de couleurs et d’espacements',
      'Créer des mises en page avec Flexbox et Grid',
      'Adapter une interface au mobile avec les media queries',
    ],
    lessons: [
      {
        slug: 'selecteurs-et-cascade',
        title: 'Sélecteurs, cascade et variables',
        duration: 25,
        isPreview: true,
        blocks: [
          lead(
            "Le CSS décrit l'apparence des éléments. La cascade décide quelle règle gagne ; les variables centralisent les décisions de design.",
          ),
          code(
            'css',
            `
:root {
  --ink: #0b0b0f;
  --muted: #6b7280;
  --line: #e8e8ec;
  --accent: #4f46e5;
  --radius: 14px;
}

body {
  color: var(--ink);
  font-family: system-ui, -apple-system, "Segoe UI", sans-serif;
  line-height: 1.6;
}

.btn {
  background: var(--accent);
  color: #fff;
  border-radius: var(--radius);
  padding: 0.75rem 1.25rem;
}
            `,
          ),
          list([
            ':root définit les variables globales, réutilisées avec var(--nom)',
            '.btn cible tous les éléments ayant cette classe',
            'Spécificité : un sélecteur de classe bat un sélecteur de balise',
            'Une variable permet de changer tout le thème en un seul endroit',
          ]),
          callout(
            'Évitez !important',
            "!important casse la cascade et rend le code imprévisible. Si une règle ne s'applique pas, cherchez le vrai problème de spécificité.",
          ),
        ],
      },
      {
        slug: 'typo-et-rythme',
        title: 'Typographie, couleurs et espacements',
        duration: 30,
        isPreview: false,
        blocks: [
          lead(
            "Un design premium ne vient pas d'effets spectaculaires mais d'un rythme régulier : peu de couleurs, une échelle typographique et des espacements cohérents.",
          ),
          code(
            'css',
            `
:root {
  --space-1: 0.5rem;
  --space-2: 1rem;
  --space-3: 1.5rem;
  --space-4: 2.5rem;
  --space-5: 4rem;
}

h1 {
  font-size: clamp(2.2rem, 5vw, 3.8rem);
  letter-spacing: -0.03em;
  line-height: 1.05;
}

p {
  color: var(--muted);
  max-width: 65ch;
}

.section {
  padding-block: var(--space-5);
}
            `,
          ),
          list([
            'clamp(min, idéal, max) adapte la taille du texte à la largeur de l’écran',
            'max-width: 65ch garde des lignes lisibles (60 à 75 caractères)',
            'letter-spacing négatif sur les grands titres : détail des interfaces soignées',
            'Un nombre limité d’espacements crée une impression d’ordre',
          ]),
          callout(
            'Contraste',
            "Le texte courant doit rester lisible : un gris moyen sur blanc suffit pour le secondaire, jamais pour le corps de texte. Visez au minimum un contraste de 4,5:1.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'À quoi sert clamp(2rem, 5vw, 3.5rem) ?',
              options: ['À centrer le texte', 'À adapter la taille entre un minimum et un maximum', 'À animer le texte', 'À définir une couleur'],
              answer: 1,
              explanation: 'clamp borne une valeur fluide : ici la taille suit 5vw sans sortir de l’intervalle 2–3,5 rem.',
            },
            {
              prompt: 'Quel sélecteur est le plus spécifique ?',
              options: ['p', '.card', '#hero', '*'],
              answer: 2,
              explanation: 'Un identifiant (#hero) est plus spécifique qu’une classe, elle-même plus spécifique qu’une balise.',
            },
          ],
        },
      },
      {
        slug: 'flexbox-et-grid',
        title: 'Flexbox et Grid : les mises en page modernes',
        duration: 35,
        isPreview: false,
        blocks: [
          lead(
            "Flexbox aligne des éléments sur un axe ; Grid place des éléments sur deux axes. Ensemble, ils couvrent la quasi-totalité des mises en page.",
          ),
          code(
            'css',
            `
/* Barre de navigation */
.nav {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

/* Grille de cartes responsive sans media query */
.course-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 1.5rem;
}

.card {
  border: 1px solid var(--line);
  border-radius: 16px;
  padding: 1.5rem;
  background: #fff;
}
            `,
          ),
          list([
            'display: flex + gap : alignement simple et régulier',
            'justify-content agit sur l’axe principal, align-items sur l’axe croisé',
            'auto-fit + minmax crée une grille qui se réorganise seule',
            'Grid est idéal pour les tableaux de bord et les galeries',
          ]),
          heading('Centrer un élément'),
          code(
            'css',
            `
.center {
  display: grid;
  place-items: center;
  min-height: 60vh;
}
            `,
          ),
        ],
      },
      {
        slug: 'responsive',
        title: 'Design responsive : du PC au téléphone',
        duration: 30,
        isPreview: false,
        blocks: [
          lead(
            "Plus de la moitié des visites se font sur mobile. On conçoit donc d'abord pour petit écran, puis on enrichit pour les écrans larges.",
          ),
          code(
            'css',
            `
/* Mobile d'abord */
.page {
  padding: 1rem;
}

.sidebar {
  display: none;
}

@media (min-width: 900px) {
  .page {
    padding: 2.5rem;
    display: grid;
    grid-template-columns: 260px minmax(0, 1fr);
    gap: 2.5rem;
  }

  .sidebar {
    display: block;
  }
}
            `,
          ),
          list([
            'Les media queries min-width ajoutent des améliorations progressivement',
            'minmax(0, 1fr) empêche un contenu long de casser la grille',
            'Les zones tactiles doivent mesurer au moins 44 × 44 px',
            'Testez avec l’outil responsive de l’inspecteur, mais aussi sur un vrai téléphone',
          ]),
          callout(
            'Checklist finale',
            "Une interface réussie : un titre clair par écran, des espacements réguliers, un contraste suffisant, aucune information transmise uniquement par la couleur.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Quelle propriété crée une grille qui s’adapte automatiquement au nombre de colonnes possibles ?',
              options: ['grid-template-columns: repeat(auto-fit, minmax(260px, 1fr))', 'display: flex', 'float: left', 'position: absolute'],
              answer: 0,
              explanation: 'auto-fit avec minmax laisse le navigateur calculer le nombre de colonnes selon la largeur disponible.',
            },
            {
              prompt: 'Que signifie « mobile d’abord » ?',
              options: ['Créer l’application sur téléphone', 'Écrire les styles de base pour mobile puis enrichir avec min-width', 'Interdire le desktop', 'Utiliser uniquement des media queries max-width'],
              answer: 1,
              explanation: 'On part du petit écran et on ajoute des règles à mesure que l’espace augmente.',
            },
            {
              prompt: 'Comment centrer horizontalement et verticalement un bloc avec Grid ?',
              options: ['margin: auto', 'place-items: center', 'align-self: start', 'justify-self: end'],
              answer: 1,
              explanation: 'place-items: center combine align-items et justify-items sur la grille.',
            },
          ],
        },
      },
    ],
  },

  {
    slug: 'javascript-interactivite',
    title: 'JavaScript : donner vie à vos pages',
    category: 'Web',
    level: 'Intermédiaire',
    accent: 'amber',
    monogram: 'JS',
    duration: 360,
    isPremium: true,
    summary:
      'DOM, événements, données et requêtes réseau : rendez vos interfaces réactives et connectez-les à une API.',
    description:
      "JavaScript transforme une page statique en application. Vous apprendrez à manipuler le DOM, réagir aux événements, stocker des données et appeler une API — exactement les mécanismes utilisés par NOX ACADEMY.",
    outcomes: [
      'Manipuler le DOM sans framework',
      'Gérer les événements et l’état d’une interface',
      'Écrire du code asynchrone lisible avec async/await',
      'Consommer une API et gérer les erreurs',
    ],
    lessons: [
      {
        slug: 'dom',
        title: 'Manipuler le DOM',
        duration: 30,
        isPreview: true,
        blocks: [
          lead(
            "Le DOM est la représentation de la page en mémoire. JavaScript peut le lire et le modifier : c'est ce qui rend une interface vivante.",
          ),
          code(
            'javascript',
            `
const titre = document.querySelector("h1");
titre.textContent = "NOX ACADEMY";

const liste = document.querySelector(".liste-cours");
liste.innerHTML = "";

["Python", "HTML", "CSS"].forEach((nom) => {
  const item = document.createElement("li");
  item.textContent = nom;
  liste.append(item);
});
            `,
          ),
          list([
            'querySelector renvoie le premier élément correspondant',
            'querySelectorAll renvoie une NodeList de tous les résultats',
            'textContent insère du texte, innerHTML du HTML (attention aux injections)',
            'createElement + append évitent les chaînes HTML fragiles',
          ]),
          callout(
            'Sécurité',
            "N'insérez jamais du contenu utilisateur avec innerHTML : un visiteur pourrait y placer du code. Préférez textContent.",
          ),
        ],
      },
      {
        slug: 'evenements',
        title: 'Événements et état',
        duration: 35,
        isPreview: false,
        blocks: [
          lead(
            "Une interface réagit à des événements : clic, saisie, envoi de formulaire. On relie ces événements à des fonctions qui mettent à jour l'état puis l'affichage.",
          ),
          code(
            'javascript',
            `
let progression = 0;
const barre = document.querySelector(".barre");
const bouton = document.querySelector("#terminer");

bouton.addEventListener("click", () => {
  progression = Math.min(100, progression + 25);
  barre.style.width = progression + "%";
  bouton.textContent = progression === 100 ? "Leçon terminée" : "Terminer la leçon";
  bouton.disabled = progression === 100;
});
            `,
          ),
          text(
            "Le principe est toujours le même : un événement modifie un état, l'affichage se déduit de cet état. Les frameworks comme React formalisent cette idée.",
          ),
          code(
            'javascript',
            `
document.querySelector("form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const donnees = new FormData(event.currentTarget);
  const reponse = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(Object.fromEntries(donnees)),
  });
  if (!reponse.ok) {
    alert("Identifiants invalides");
    return;
  }
  window.location.href = "/tableau-de-bord";
});
            `,
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Quelle méthode empêche le rechargement d’un formulaire à la soumission ?',
              options: ['event.preventDefault()', 'event.stopPropagation()', 'return false', 'form.reset()'],
              answer: 0,
              explanation: 'preventDefault annule le comportement par défaut du navigateur pour la soumission.',
            },
            {
              prompt: 'Pourquoi préférer textContent à innerHTML pour afficher un nom saisi ?',
              options: ['C’est plus rapide', 'Cela évite les injections de code', 'Cela met en gras', 'Cela fonctionne sur mobile'],
              answer: 1,
              explanation: 'innerHTML interprète le HTML : un nom contenant des balises pourrait exécuter du script.',
            },
          ],
        },
      },
      {
        slug: 'asynchrone',
        title: 'Asynchrone : promises et async/await',
        duration: 35,
        isPreview: false,
        blocks: [
          lead(
            "Une requête réseau prend du temps. JavaScript ne bloque pas la page : il utilise des promises, que async/await rend lisibles.",
          ),
          code(
            'javascript',
            `
async function chargerCours() {
  try {
    const reponse = await fetch("/api/courses");
    if (!reponse.ok) throw new Error("Erreur " + reponse.status);
    const { courses } = await reponse.json();
    return courses;
  } catch (erreur) {
    console.error("Impossible de charger le catalogue", erreur);
    return [];
  }
}
            `,
          ),
          list([
            'await suspend la fonction asynchrone, pas le navigateur',
            'try/catch gère les erreurs réseau et les statuts HTTP',
            'Toujours vérifier reponse.ok avant de lire le JSON',
            'Une fonction async renvoie toujours une promise',
          ]),
          callout(
            'Promesse non gérée',
            "Un await sans try/catch dans une fonction appelée sans await produit une erreur silencieuse. Enveloppez vos appels réseau.",
          ),
        ],
      },
      {
        slug: 'projet-final',
        title: 'Projet : un suivi de progression',
        duration: 40,
        isPreview: false,
        blocks: [
          lead(
            "Assemblons tout : un tableau de bord qui charge les cours, affiche la progression et enregistre une leçon terminée.",
          ),
          code(
            'javascript',
            `
const api = {
  get: (url) => fetch(url, { credentials: "same-origin" }).then((r) => r.json()),
  post: (url, body) =>
    fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "same-origin",
      body: JSON.stringify(body),
    }).then((r) => r.json()),
};

async function afficherTableauDeBord() {
  const data = await api.get("/api/me/dashboard");
  const cible = document.querySelector("#contenu");

  cible.innerHTML = "";
  data.cours.forEach((cours) => {
    const carte = document.createElement("article");
    carte.className = "card";
    carte.innerHTML =
      "<h3>" + cours.titre + "</h3>" +
      "<p>" + cours.progression + " % terminé</p>";
    cible.append(carte);
  });
}
            `,
          ),
          list([
            'credentials: "same-origin" transmet le cookie de session',
            'Un petit objet api centralise les appels : une seule façon de faire',
            'Découpez l’affichage en fonctions pour rester lisible',
            'Testez les cas d’erreur : réseau coupé, session expirée',
          ]),
          callout(
            'Vous avez terminé',
            "Vous maîtrisez désormais la boucle complète : structure HTML, mise en page CSS et logique JavaScript. La suite logique : les parcours Jeux, Design et 3D du programme Premium.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Que fait l’option credentials: "same-origin" dans fetch ?',
              options: ['Elle chiffre la requête', 'Elle envoie les cookies de session pour la même origine', 'Elle bloque les cookies', 'Elle force le HTTPS'],
              answer: 1,
              explanation: 'Sans cette option, le cookie de session n’est pas transmis et l’API répond 401.',
            },
            {
              prompt: 'Comment vérifier qu’une requête a réussi avant de lire le JSON ?',
              options: ['if (reponse.status)', 'if (reponse.ok)', 'if (reponse.json)', 'if (reponse.length)'],
              answer: 1,
              explanation: 'reponse.ok est vrai pour les statuts 200 à 299.',
            },
          ],
        },
      },
    ],
  },

  {
    slug: 'roblox-studio-premier-jeu',
    title: 'Roblox Studio : votre premier jeu',
    category: 'Jeux',
    level: 'Débutant',
    accent: 'rose',
    monogram: 'Rb',
    duration: 340,
    isPremium: true,
    summary:
      'De la scène vide au jeu jouable : terrain, obby, scripts Lua, interface et publication sur Roblox.',
    description:
      "Roblox Studio est un atelier complet pour créer des jeux multijoueurs. Vous construisez un parcours d'obstacles (obby) jouable, scripté en Luau, puis vous apprenez à le publier et à le faire évoluer.",
    outcomes: [
      'Prendre en main l’interface de Roblox Studio',
      'Construire un niveau jouable et équilibré',
      'Scripts Luau : toucher, gagner, recommencer',
      'Publier et tester une expérience Roblox',
    ],
    lessons: [
      {
        slug: 'decouvrir-studio',
        title: 'Découvrir Roblox Studio',
        duration: 30,
        isPreview: true,
        blocks: [
          lead(
            "Roblox Studio est gratuit et fonctionne sur Windows et macOS. Il contient tout : modélisation, scripts, test en jeu et publication.",
          ),
          list([
            'Explorer : arborescence du jeu (Workspace, Players, ServerScriptService, StarterGui…)',
            'Propriétés : réglages de l’objet sélectionné (taille, couleur, matériau, ancrage)',
            'Barre d’outils : Select, Move, Scale, Rotate — utilisez les raccourcis',
            'Play : lance un test local, comme si vous rejoigniez votre jeu',
          ]),
          heading('Créer une plateforme'),
          text(
            "Insérez un Part depuis le menu Modèle, réglez sa taille dans Propriétés (par exemple 12 × 1 × 12), activez Anchored pour qu'elle ne tombe pas, puis dupliquez-la avec Ctrl + D.",
          ),
          callout(
            'Bon réflexe',
            "Nommez vos objets (Plateforme_01, Checkpoint_01) et rangez-les dans des dossiers. Un jeu lisible est un jeu que l'on peut modifier six mois plus tard.",
          ),
        ],
      },
      {
        slug: 'construire-obby',
        title: 'Construire un obby équilibré',
        duration: 35,
        isPreview: false,
        blocks: [
          lead(
            "Un obby (obstacle course) est le meilleur premier projet : court, amusant et parfait pour apprendre le level design.",
          ),
          list([
            'Progression : chaque saut doit être réalisable mais légèrement challengeant',
            'Lisibilité : matériaux et couleurs distincts entre plateformes sûres et pièges',
            'Checkpoints : un drapeau tous les 5 obstacles pour éviter la frustration',
            'Durée : 60 à 90 secondes pour une première version',
          ]),
          code(
            'lua',
            `-- ServerScriptService/CheckpointHandler (Luau)
local checkpoints = workspace:WaitForChild("Checkpoints")

for _, checkpoint in checkpoints:GetChildren() do
  local pad = checkpoint:FindFirstChild("Pad")
  if pad then
    pad.Touched:Connect(function(hit)
      local character = hit.Parent
      local player = game.Players:GetPlayerFromCharacter(character)
      if not player then return end

      local stage = checkpoint:GetAttribute("Stage")
      player:SetAttribute("Stage", stage)
    end)
  end
end`,
          ),
          text(
            "Touched se déclenche à chaque contact. On vérifie que l'objet touché appartient bien à un personnage, puis on enregistre l'étape atteinte dans un attribut du joueur.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Où placer un script qui doit s’exécuter côté serveur pour tous les joueurs ?',
              options: ['StarterGui', 'ServerScriptService', 'StarterPlayerScripts', 'ReplicatedStorage'],
              answer: 1,
              explanation: 'ServerScriptService exécute le code sur le serveur, de façon fiable et sécurisée.',
            },
            {
              prompt: 'À quoi sert l’événement Touched ?',
              options: ['À détecter un contact entre deux objets', 'À jouer un son', 'À créer une interface', 'À publier le jeu'],
              answer: 0,
              explanation: 'Touched est émis quand une autre pièce entre en contact avec l’objet.',
            },
          ],
        },
      },
      {
        slug: 'scripting-luau',
        title: 'Scripts Luau : gagner, perdre, recommencer',
        duration: 40,
        isPreview: false,
        blocks: [
          lead(
            "Luau est le langage de Roblox, dérivé de Lua. Les concepts de Python et JavaScript se retrouvent : variables, conditions, fonctions, événements.",
          ),
          code(
            'lua',
            `-- Zone d'arrivée
local finish = workspace:WaitForChild("Finish")
local Players = game:GetService("Players")

finish.Touched:Connect(function(hit)
  local player = Players:GetPlayerFromCharacter(hit.Parent)
  if not player then return end

  local leaderstats = player:FindFirstChild("leaderstats")
  if leaderstats then
    leaderstats.Wins.Value += 1
  end

  player:LoadCharacter() -- renvoie le joueur au départ
end)`,
          ),
          heading('Classement et récompenses'),
          code(
            'lua',
            `-- Créer un compteur visible dans le classement
Players.PlayerAdded:Connect(function(player)
  local stats = Instance.new("Folder")
  stats.Name = "leaderstats"

  local wins = Instance.new("IntValue")
  wins.Name = "Victoires"
  wins.Parent = stats

  stats.Parent = player
end)`,
          ),
          list([
            'Instance.new crée un objet, Parent l’attache à l’arborescence',
            'Les Value (IntValue, StringValue) sont observables et synchronisées',
            'Ne faites jamais confiance au client pour les récompenses : validez côté serveur',
          ]),
        ],
      },
      {
        slug: 'publier-et-progresser',
        title: 'Publier et faire grandir son jeu',
        duration: 30,
        isPreview: false,
        blocks: [
          lead(
            "Publier tôt est le meilleur moyen de progresser : de vrais joueurs révèlent ce que vos tests ne montrent pas.",
          ),
          list([
            'File → Publish to Roblox, choisissez un nom clair et une icône lisible en petit',
            'Testez sur téléphone : les commandes tactiles changent tout',
            'Ajoutez un tutoriel de 10 secondes plutôt qu’un long texte',
            'Mesurez la rétention : les joueurs reviennent-ils après une partie ?',
            'Itérez par petites versions : un changement, un test, une mesure',
          ]),
          callout(
            'Étape suivante',
            "Vous savez créer et publier une expérience. Le parcours Unreal Engine 5 vous montrera la production 3D temps réel à grande échelle.",
          ),
        ],
      },
    ],
  },

  {
    slug: 'unreal-engine-5-bases',
    title: 'Unreal Engine 5 : les fondamentaux',
    category: 'Jeux',
    level: 'Intermédiaire',
    accent: 'slate',
    monogram: 'UE',
    duration: 400,
    isPremium: true,
    summary:
      'Interface, niveaux, Blueprints, lumière et Lumen : produisez une scène 3D temps réel jouable.',
    description:
      "Unreal Engine 5 est le moteur des productions les plus ambitieuses. Ce parcours vous guide dans l'éditeur, la création de niveaux, la logique Blueprint et l'éclairage temps réel avec Lumen.",
    outcomes: [
      'Naviguer dans l’éditeur et organiser un projet',
      'Construire un niveau avec des assets Quixel',
      'Créer une logique de gameplay en Blueprints',
      'Éclairer une scène avec Lumen et peaufiner le rendu',
    ],
    lessons: [
      {
        slug: 'interface-et-projet',
        title: 'Premier projet et interface',
        duration: 35,
        isPreview: true,
        blocks: [
          lead(
            "Unreal Engine 5 est gratuit. Prévoyez une machine solide : carte graphique dédiée et au moins 32 Go de RAM pour être à l'aise.",
          ),
          list([
            'Games → Third Person : le modèle le plus pédagogique pour débuter',
            'Blueprint plutôt que C++ : idéal pour apprendre la logique de jeu',
            'Maximum Quality pour le rendu, Scalable pour itérer vite',
            'Content Drawer (Ctrl + Espace) : tous les assets du projet',
          ]),
          heading('Se déplacer dans le viewport'),
          list([
            'Clic droit + souris : orientation de la caméra',
            'ZQSD/WASD : déplacement, molette pour la vitesse',
            'F : focus sur l’objet sélectionné',
            'Alt + glisser : dupliquer un acteur',
          ]),
          callout(
            'Organisation',
            "Créez des dossiers dès le départ : Maps, Blueprints, Materials, Audio. Un projet Unreal devient vite immense.",
          ),
        ],
      },
      {
        slug: 'construire-niveau',
        title: 'Construire un niveau crédible',
        duration: 45,
        isPreview: false,
        blocks: [
          lead(
            "Un niveau crédible repose sur trois piliers : composition, échelle et éclairage. Le reste est du détail.",
          ),
          list([
            'Échelle : un personnage mesure environ 180 unités Unreal (1,8 m)',
            'Composition : guidez le regard avec des lignes, pas avec des flèches',
            'Répétition : modules identiques pour un rendu cohérent et léger',
            'Occlusion : chaque zone doit avoir une raison d’exister',
          ]),
          text(
            "Ajoutez des assets avec Quixel Bridge (gratuit avec Unreal), puis placez-les en respectant une grille de 100 unités. Utilisez les Landscape tools pour le terrain et le Foliage tool pour la végétation.",
          ),
          code(
            'text',
            `Checklist d'un niveau jouable
- Point de départ et objectif clairs
- Trois repères visuels majeurs
- Aucun cul-de-sac sans récompense
- Éclairage testé en mode "Lit"
- Test complet de la caméra et des collisions`,
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Quelle est l’échelle approximative d’un personnage dans Unreal ?',
              options: ['18 unités', '180 unités', '1800 unités', '18 000 unités'],
              answer: 1,
              explanation: 'Un personnage mesure environ 180 unités, soit 1,8 m : c’est la référence pour tout le niveau.',
            },
            {
              prompt: 'Quel outil permet de placer rapidement de la végétation ?',
              options: ['Foliage tool', 'Niagara', 'Sequencer', 'MetaSounds'],
              answer: 0,
              explanation: 'Le Foliage tool disperse herbe et arbres en respectant les pentes et les contraintes.',
            },
          ],
        },
      },
      {
        slug: 'blueprints',
        title: 'Blueprints : la logique de jeu',
        duration: 45,
        isPreview: false,
        blocks: [
          lead(
            "Les Blueprints sont des graphes visuels : des nœuds reliés par des fils. On y trouve variables, événements et fonctions, comme dans un langage classique.",
          ),
          list([
            'Event BeginPlay : au démarrage de l’acteur',
            'Event Tick : à chaque image (à utiliser avec parcimonie)',
            'Timeline : animations et valeurs interpolées',
            'Event ActorBeginOverlap : détection de zone',
          ]),
          text(
            "Exemple : une porte qui s'ouvre. Un Trigger Box détecte l'approche du joueur, un Timeline anime la rotation du mesh, un son accompagne le mouvement.",
          ),
          code(
            'text',
            `Ouverture de porte (graphe Blueprint)
1. TriggerBox → Event ActorBeginOverlap
2. Cast To ThirdPersonCharacter (validation)
3. Timeline "OpenDoor" (0 → 1 sur 0,8 s)
4. Lerp (Rotator) → Set Relative Rotation (DoorMesh)
5. Play Sound at Location
6. Event ActorEndOverlap → rejouer la timeline en sens inverse`,
          ),
          callout(
            'Performance',
            "Event Tick s'exécute des dizaines de fois par seconde. Préférez les événements et les Timelines pour éviter les graphes coûteux.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Quel événement se déclenche à l’apparition d’un acteur dans le niveau ?',
              options: ['Event Tick', 'Event BeginPlay', 'Event Destroyed', 'Construct'],
              answer: 1,
              explanation: 'BeginPlay est appelé une fois, au démarrage de l’acteur.',
            },
            {
              prompt: 'Pourquoi limiter l’usage de Event Tick ?',
              options: ['Il n’existe pas en Blueprint', 'Il s’exécute à chaque image et peut coûter cher', 'Il empêche de sauvegarder', 'Il désactive les collisions'],
              answer: 1,
              explanation: 'Tick tourne à la fréquence d’images : on préfère les événements et les Timelines.',
            },
          ],
        },
      },
      {
        slug: 'lumen-rendu',
        title: 'Lumen, éclairage et rendu final',
        duration: 40,
        isPreview: false,
        blocks: [
          lead(
            "Lumen calcule l'éclairage global en temps réel. Bien réglé, il suffit à donner une ambiance professionnelle à une scène simple.",
          ),
          list([
            'Un seul Directional Light pour le soleil, avec atmosphère',
            'Sky Light pour la lumière ambiante et les reflets',
            'Exponential Height Fog pour la profondeur',
            'Post Process Volume : exposition, bloom discret, color grading',
          ]),
          text(
            "Travaillez l'ambiance avant les effets : une scène bien éclairée avec des matériaux simples paraît plus aboutie qu'une scène complexe mal éclairée.",
          ),
          callout(
            'Checklist de rendu',
            "Vérifiez la lisibilité des zones de jeu, l'exposition automatique, les performances (stat fps) et le rendu sur une configuration moyenne, pas seulement sur la vôtre.",
          ),
        ],
      },
    ],
  },

  {
    slug: 'design-graphique-identite',
    title: 'Design graphique : créer une identité visuelle',
    category: 'Design',
    level: 'Débutant',
    accent: 'teal',
    monogram: 'Dg',
    duration: 300,
    isPremium: true,
    summary:
      'Construisez une identité cohérente : logo, palette, typographie, grille et déclinaisons print & web.',
    description:
      "Une identité visuelle n'est pas un joli logo : c'est un système. Ce parcours vous apprend à choisir une palette, une typographie, une grille, puis à décliner l'ensemble sur un site, une carte de visite et un réseau social.",
    outcomes: [
      'Analyser et positionner une marque',
      'Construire une palette et une échelle typographique',
      'Créer un logo simple et déclinable',
      'Livrer une charte graphique utilisable',
    ],
    lessons: [
      {
        slug: 'positionnement',
        title: 'Comprendre avant de dessiner',
        duration: 30,
        isPreview: true,
        blocks: [
          lead(
            "Un bon design répond à une question précise. Avant Figma, avant la couleur, il faut définir la marque, son public et son ton.",
          ),
          list([
            'Qui parle ? Une école, un studio, un artisan',
            'À qui ? Âge, contexte de lecture, attentes',
            'Quel ton ? Sobre, chaleureux, technique, luxueux',
            'Quelle promesse ? La phrase que le visiteur doit retenir',
          ]),
          text(
            "Un moodboard de 8 à 12 références fixe le cap : matières, couleurs, compositions, typographies. Il évite les allers-retours subjectifs en fin de projet.",
          ),
          callout(
            'Méthode',
            "Trois adjectifs, une phrase de positionnement, un moodboard. Si une proposition ne respecte pas ces trois éléments, elle est hors sujet — même si elle est jolie.",
          ),
        ],
      },
      {
        slug: 'palette-et-typographie',
        title: 'Palette et typographie',
        duration: 40,
        isPreview: false,
        blocks: [
          lead(
            "Deux polices suffisent, trois couleurs aussi. La contrainte est ce qui produit la cohérence.",
          ),
          heading('Construire une palette'),
          list([
            'Une couleur de marque (accent), utilisée sur moins de 10 % de la surface',
            'Une échelle de neutres : du blanc au presque noir, pour le texte et les surfaces',
            'Une couleur d’alerte et une de succès, désaturées pour rester élégantes',
            'Vérifiez chaque paire texte/fond avec un contrôleur de contraste',
          ]),
          code(
            'css',
            `/* Exemple de palette exportée pour le web */
:root {
  --accent: #4f46e5;
  --accent-soft: #eef0ff;
  --ink: #0b0b0f;
  --muted: #6b7280;
  --line: #e8e8ec;
  --surface: #f7f7f9;
}`,
          ),
          heading('Choisir les polices'),
          text(
            "Une police pour les titres, une pour le texte, ou une seule famille en plusieurs graisses. Vérifiez la disponibilité des caractères accentués, le prix de la licence web et le poids des fichiers.",
          ),
          callout(
            'Hiérarchie',
            "Six niveaux de titres maximum. La taille et la graisse créent la hiérarchie ; la couleur ne doit servir qu’à nuancer.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Combien de polices suffisent généralement à une identité soignée ?',
              options: ['Une ou deux', 'Quatre', 'Six', 'Autant que possible'],
              answer: 0,
              explanation: 'Une à deux familles bien utilisées produisent une identité plus cohérente que six polices différentes.',
            },
            {
              prompt: 'Quel ratio de contraste minimal vise-t-on pour du texte courant ?',
              options: ['1,5:1', '3:1', '4,5:1', '10:1'],
              answer: 2,
              explanation: 'Les recommandations d’accessibilité demandent au moins 4,5:1 pour le texte courant.',
            },
          ],
        },
      },
      {
        slug: 'logo-et-declinaisons',
        title: 'Logo et déclinaisons',
        duration: 35,
        isPreview: false,
        blocks: [
          lead(
            "Un logo doit fonctionner à 16 px comme sur une façade. On le dessine donc en noir et blanc d'abord, sur une grille simple.",
          ),
          list([
            'Version principale, version horizontale, version symbole seul',
            'Zone de respiration : la hauteur du symbole tout autour',
            'Taille minimale imprimée et numérique',
            'Fond clair, fond sombre, monochrome',
            'Fichiers livrés : SVG, PNG haute résolution, PDF vectoriel',
          ]),
          text(
            "Testez le logo en petit, en flou, sur une photo chargée et en une seule couleur. S'il reste lisible, il est solide.",
          ),
        ],
      },
      {
        slug: 'charte-et-livrables',
        title: 'Charte graphique et livrables',
        duration: 35,
        isPreview: false,
        blocks: [
          lead(
            "Une identité n'existe que si elle est appliquée. La charte est le mode d'emploi qui garantit la cohérence dans le temps.",
          ),
          list([
            'Logo : versions, tailles, zones interdites',
            'Couleurs : codes HEX, RVB, CMJN, et usages',
            'Typographie : familles, graisses, échelle, interlignes',
            'Grille et marges pour le print et le web',
            'Exemples d’application : site, réseaux sociaux, papeterie',
            'À éviter : la liste des erreurs fréquentes',
          ]),
          callout(
            'Livrable professionnel',
            "Une charte de 8 à 12 pages suffit. Mieux vaut un document clair et respecté qu'un PDF de 80 pages que personne n'ouvre.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Quel format privilégier pour un logo destiné au web ?',
              options: ['JPG', 'SVG', 'BMP', 'TIFF'],
              answer: 1,
              explanation: 'Le SVG est vectoriel : net à toutes les tailles et très léger.',
            },
            {
              prompt: 'Qu’est-ce qu’une zone de respiration autour d’un logo ?',
              options: ['Une ombre portée', 'Un espace vide minimal à respecter', 'Une marge imprimée', 'Un effet de flou'],
              answer: 1,
              explanation: 'C’est l’espace vide qui protège la lisibilité du logo contre les éléments voisins.',
            },
          ],
        },
      },
    ],
  },

  {
    slug: 'blender-modelisation-3d',
    title: 'Blender : modélisation 3D',
    category: '3D',
    level: 'Intermédiaire',
    accent: 'cyan',
    monogram: '3D',
    duration: 380,
    isPremium: true,
    summary:
      'Modélisation, matériaux, éclairage et rendu : produisez un objet 3D propre et prêt à l’emploi.',
    description:
      "Blender est gratuit, puissant et utilisé en jeu vidéo, en animation et en produit. Vous apprendrez une méthode de modélisation propre, les matériaux, l'éclairage studio et le rendu final.",
    outcomes: [
      'Naviguer dans Blender et maîtriser les transformations',
      'Modéliser un objet avec une topologie propre',
      'Créer des matériaux et un éclairage de studio',
      'Configurer un rendu EEVEE ou Cycles',
    ],
    lessons: [
      {
        slug: 'interface-blender',
        title: 'Interface et navigation',
        duration: 30,
        isPreview: true,
        blocks: [
          lead(
            "Blender s'apprend par les raccourcis. Trois heures de pratique méthodique valent mieux que trente heures de tutoriels passifs.",
          ),
          list([
            'Clic milieu : orbiter, Maj + clic milieu : panoramique, molette : zoom',
            'G : déplacer, R : tourner, S : redimensionner (puis X/Y/Z pour un axe)',
            'Tab : passer en mode Édition, Ctrl + Tab : mode Pose',
            'Numpad 1/3/7 : vues face, droite, dessus',
            'Maj + A : ajouter un objet, X : supprimer',
          ]),
          text(
            "Chaque transformation s'annule avec Ctrl + Z, et le panneau latéral (N) affiche les coordonnées exactes : indispensable pour un travail précis.",
          ),
          callout(
            'Sauvegarde',
            "Activez les sauvegardes automatiques et sauvegardez avant chaque étape risquée. Un projet 3D perdu coûte des heures.",
          ),
        ],
      },
      {
        slug: 'modelisation-propre',
        title: 'Modélisation propre : la topologie',
        duration: 45,
        isPreview: false,
        blocks: [
          lead(
            "La topologie est l'organisation des faces. Une bonne topologie se déforme bien, s'exporte correctement et se texture facilement.",
          ),
          list([
            'Privilégiez les quads (faces à quatre côtés)',
            'Évitez les n-gons sur les surfaces visibles',
            'Gardez une densité de maillage régulière',
            'Utilisez les modificateurs (Subdivision, Mirror, Bevel) plutôt que la géométrie manuelle',
          ]),
          code(
            'text',
            `Méthode : modéliser un casque
1. Cube de base, Mirror sur l'axe X
2. Loop cuts pour ajouter de la densité
3. Extrusion des formes principales (E)
4. Bevel sur les arêtes visibles (Ctrl + B)
5. Subdivision Surface niveau 2 pour lisser
6. Vérification en mode Wireframe des pôles`,
          ),
          callout(
            'Ordre de travail',
            "Silhouette, puis proportions, puis détails. Ne cherchez jamais les petits détails avant que la silhouette soit juste.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Quel type de face privilégier en modélisation ?',
              options: ['Les n-gons', 'Les quads', 'Les triangles uniquement', 'Les courbes'],
              answer: 1,
              explanation: 'Les quads se déforment et se subdivisent proprement ; les n-gons créent des artefacts.',
            },
            {
              prompt: 'Que fait le modificateur Mirror ?',
              options: ['Copie la géométrie de l’autre côté d’un axe', 'Floute le rendu', 'Ajoute un matériau', 'Exporte le modèle'],
              answer: 0,
              explanation: 'Mirror duplique la moitié modélisée de façon symétrique, ce qui accélère beaucoup le travail.',
            },
          ],
        },
      },
      {
        slug: 'materiaux-lumiere',
        title: 'Matériaux et éclairage de studio',
        duration: 40,
        isPreview: false,
        blocks: [
          lead(
            "Un rendu convaincant vient plus souvent de la lumière que du nombre de polygones. Trois sources suffisent.",
          ),
          list([
            'Key light : lumière principale, 45° sur le côté',
            'Fill light : adoucit les ombres, moitié de la puissance',
            'Rim light : détache le sujet du fond',
            'HDRI : environnement gratuit (Poly Haven) pour un éclairage réaliste immédiat',
          ]),
          code(
            'text',
            `Matériau métal brossé (Principled BSDF)
Base Color : #b8bcc4
Metallic : 1.0
Roughness : 0.28
Anisotropy : 0.6
Normal : texture de bruit très fine`,
          ),
          text(
            "Le Principled BSDF regroupe tous les paramètres physiques courants. Modifiez d'abord la couleur, la rugosité et le métal : cela couvre 90 % des besoins.",
          ),
        ],
      },
      {
        slug: 'rendu-export',
        title: 'Rendu et export',
        duration: 35,
        isPreview: false,
        blocks: [
          lead(
            "EEVEE pour itérer vite, Cycles pour la qualité finale. Le choix se fait selon le temps disponible, pas selon la mode.",
          ),
          list([
            'EEVEE : temps réel, parfait pour les tests et les rendus rapides',
            'Cycles : rendu physiquement correct, plus lent, idéal pour la présentation',
            'Échantillons : commencez bas, montez seulement pour la version finale',
            'Denoising : indispensable en Cycles',
          ]),
          heading('Exporter pour le jeu vidéo'),
          code(
            'text',
            `Checklist export (glTF / FBX)
- Transformations appliquées (Ctrl + A)
- Échelle réelle (1 unité = 1 mètre)
- UV dépliées et matériaux compatibles
- Polygones optimisés (LOD si nécessaire)
- Nommage clair des objets et des matériaux`,
          ),
          callout(
            'Vous avez terminé',
            "Vous savez modéliser, éclairer et rendre. Prochaine étape : l'animation, ou l'intégration de vos objets dans Unreal Engine 5.",
          ),
        ],
        quiz: {
          questions: [
            {
              prompt: 'Quel moteur de rendu privilégier pour itérer rapidement ?',
              options: ['EEVEE', 'Cycles', 'Mental Ray', 'RenderMan'],
              answer: 0,
              explanation: 'EEVEE est temps réel : il permet de régler rapidement lumière et matériaux avant le rendu final.',
            },
            {
              prompt: 'Que faut-il faire avant d’exporter un modèle vers un moteur de jeu ?',
              options: ['Appliquer les transformations', 'Ajouter un plan', 'Changer la police', 'Désactiver les UV'],
              answer: 0,
              explanation: 'Appliquer échelle et rotation évite des problèmes d’orientation et de taille dans le moteur.',
            },
          ],
        },
      },
    ],
  },
];

export const premiumPlans = [
  {
    id: 'mensuel',
    name: 'Premium mensuel',
    price: 9.9,
    cycle: 'mois',
    highlight: false,
    features: [
      'Tous les cours, y compris Jeux, Design et 3D',
      'Quiz et exercices corrigés',
      'Suivi de progression détaillé',
      'Sans engagement, résiliable à tout moment',
    ],
  },
  {
    id: 'annuel',
    name: 'Premium annuel',
    price: 79,
    cycle: 'an',
    highlight: true,
    features: [
      'Tout le programme Premium',
      'Deux mois offerts par rapport au mensuel',
      'Parcours et nouveaux cours en priorité',
      'Support pédagogique par e-mail',
    ],
  },
];
