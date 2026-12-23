# CoursFlow

Plateforme de cours interactif (inspirée de Moodle et W3Schools) : les étudiants
répondent à des quiz, demandent la révision des notions floues, débusquent des
bugs et débloquent des badges. Le professeur pilote la séance.

Stack : React 19, React Router 7, Vite 8. Aucune base de données ni serveur.

## Fonctionnalités

| Page | URL | Contenu |
| --- | --- | --- |
| Accueil | `/` | Tableau de bord : progression, une carte par module, export du bilan (JSON) |
| Quiz | `/quiz` | Navigation par question, options mélangées, correction immédiate, bilan de partie |
| Votes | `/votes` | Demander la révision d'une partie (vote annulable), classement par module ou global |
| Bug Hunt | `/bug-hunt` | 4 défis de code avec indice et explication |
| Badges | `/badges` | 5 badges avec leur avancement |
| Prof | `/prof` | Protégée par PIN : pause du quiz, priorités de révision, rapport JSON |

Également : barre latérale des cours avec recherche, thème clair / sombre,
affichage adapté au mobile, progression conservée dans le navigateur.

## Prérequis

[Node.js](https://nodejs.org/) 20.19 ou plus, ou 22.12 ou plus (version LTS
conseillée). Vérifier avec :

```powershell
node --version
```

## Lancer le projet

Dans un terminal ouvert dans le dossier du projet (celui qui contient
`package.json`) :

```powershell
npm install
npm run dev
```

Ouvrir ensuite **http://localhost:5173** dans le navigateur (le terminal affiche
l'adresse exacte). Les modifications du code apparaissent automatiquement.
`Ctrl + C` arrête le serveur.

### Dépannage sous Windows (poste d'entreprise)

| Message | Solution |
| --- | --- |
| `node` n'est pas reconnu | Installer Node.js, puis rouvrir le terminal. |
| `l'exécution de scripts est désactivée` | Utiliser `npm.cmd install` et `npm.cmd run dev`. |
| `SELF_SIGNED_CERT_IN_CHAIN` | Faire utiliser les certificats Windows à Node : `$env:NODE_OPTIONS="--use-system-ca"`, puis relancer (Node 24 conseillé). |
| `Ce programme est bloqué par une stratégie de groupe` | La politique de l'entreprise interdit ces outils à cet emplacement : demander au support informatique un emplacement ou un environnement de développement autorisé. |

## Version de production

```powershell
npm run build     # génère le dossier dist/
npm run preview   # le sert sur http://localhost:4173
```

En hébergement, le serveur doit renvoyer `index.html` pour toutes les URL afin
que `/quiz`, `/votes`, etc. fonctionnent au rechargement.

Vérification du code : `npm run lint`.

## Essayer en 2 minutes

1. Sur **Accueil**, cliquer sur « Commencer » dans un module.
2. Répondre aux questions, puis ouvrir « Voir le bilan » sur la dernière.
3. Voter pour une partie dans **Votes**.
4. Cliquer sur « Étudiant » en haut à droite et saisir le PIN `2026`.
5. Dans **Prof**, mettre le quiz en pause et revenir sur **Quiz** : les réponses
   sont bloquées.

## Code PIN professeur

Le PIN par défaut est `2026`. Pour le changer, créer un fichier `.env.local` :

```ini
VITE_PROF_PIN=4821
```

puis relancer `npm run dev`.

> Le PIN est vérifié dans le navigateur et visible dans le code livré : il évite
> les clics accidentels, mais ne constitue **pas** une sécurité.

## Limites actuelles

- Les données restent dans le navigateur de chaque utilisateur (`localStorage`).
  Le professeur ne voit donc pas les votes ou réponses d'autres appareils, et la
  pause ne s'applique qu'à ce navigateur.
- Les totaux de votes incluent des valeurs d'exemple définies dans
  `src/data/modules.jsx`.

Pour un usage réel en classe, l'étape suivante est un serveur (API, comptes,
authentification du professeur, synchronisation en temps réel).

## Organisation du code

```
src/
  components/  barre latérale, PIN, mascotte, icônes, barre de progression
  context/     état du cours (progression, votes, badges, mode prof)
  data/        modules et questions, défis Bug Hunt
  layouts/     en-tête et mise en page
  pages/       une page par route
  utils/       PIN, mélange des options, export JSON
```

Ajouter une question : dans `src/data/modules.jsx`, chaque ligne est
`["Question ?", ["choix 1", "choix 2", "choix 3"], indiceDeLaBonneRéponse]`
(l'indice commence à 0 ; l'ordre affiché est mélangé automatiquement).
Ajouter les nouvelles questions en fin de partie pour ne pas décaler les
réponses déjà enregistrées.
