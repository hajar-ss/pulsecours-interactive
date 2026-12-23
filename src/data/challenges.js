export const CHALLENGES = [
  {
    id: "off-by-one",
    title: "Boucle & bornes de tableau",
    moduleHint: "Développement multiplateformes",
    snippet: `for (let i = 0; i <= arr.length; i++) {\n  sum += arr[i];\n}`,
    question: "Quel est le bug caché dans cette boucle ?",
    hint: "Regarde la toute dernière valeur prise par i.",
    explanation:
      "C'est une erreur « off-by-one » : avec <=, la boucle lit arr[arr.length] (undefined) et la somme devient NaN. Il faut écrire i < arr.length.",
    patterns: [/i\s*<\s*arr\.length/i, /<=\s*au\s*lieu\s*de\s*</i, /off[\s-]*by[\s-]*one/i, /d[ée]passement/i],
  },
  {
    id: "strict-equality",
    title: "Comparaison & types",
    moduleHint: "Architecture Web",
    snippet: `if (statusCode == "200") {\n  return true;\n}`,
    question: "Quel risque y a-t-il dans cette condition ?",
    hint: "Que fait JavaScript quand les deux côtés n'ont pas le même type ?",
    explanation:
      "L'opérateur == force la conversion de type. Utilise === pour comparer à la fois la valeur et le type.",
    patterns: [/===/i, /strict/i, /coercition/i, /type/i],
  },
  {
    id: "stale-closure",
    title: "État React & mise à jour",
    moduleHint: "Développement web React",
    snippet: `setCount(count + 1);\nsetCount(count + 1);`,
    question: "Pourquoi le compteur n'augmente-t-il que de 1 ?",
    hint: "Les deux appels lisent la même valeur de count pendant ce rendu.",
    explanation:
      "Les deux appels utilisent l'ancienne valeur de count (closure). Utilise la forme fonctionnelle : setCount((c) => c + 1).",
    patterns: [/prev/i, /=>/, /fonctionnel/i, /closure/i, /callback/i, /updater/i],
  },
  {
    id: "sql-where",
    title: "Requête SQL sans filtre",
    moduleHint: "Bases de données",
    snippet: `DELETE FROM sessions;\n-- objectif : supprimer la session expirée #12`,
    question: "Quel est le problème critique de cette requête ?",
    hint: "Combien de lignes sont concernées par cette requête ?",
    explanation:
      "Sans clause WHERE, DELETE supprime toutes les lignes de la table. Il faut ajouter WHERE id = 12.",
    patterns: [/where/i, /toutes\s*les\s*lignes/i, /condition/i, /filtre/i],
  },
];
