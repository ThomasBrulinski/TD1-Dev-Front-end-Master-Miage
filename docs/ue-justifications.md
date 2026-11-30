# Gestion des UE — justification des choix

Page `/ues` : CRUD complet des unités d'enseignement et attribution aux parcours.

---

## 1. Réutilisation : ce qui a été repris, généralisé, ou laissé de côté

Les exercices précédents avaient produit une page Parcours complète : liste avec recherche,
filtre, tri, pagination dans l'URL, formulaire unique création/modification, suppression
confirmée en deux temps, notifications. Tout cela était écrit **pour les parcours**. La
première étape a donc été d'extraire la mécanique de l'entité, puis de rebrancher la page
Parcours dessus — pour prouver que la factorisation tient, et pas seulement qu'elle existe.

### Repris tel quel

Les primitives `components/ui/*` (shadcn / Base UI), le layout (`PageContainer`,
`PageHeader`, `Card`), la sidebar, le système de toasts, la convention de dossiers
`features/<entité>/{components,hooks,lib,services}`.

### Rendu générique (`lib/collection`, `lib/queryKeys`, `hooks/`, `components/shared`)

| Avant (parcours uniquement) | Après (partagé) |
| --- | --- |
| `parcoursQuery.ts` : filtre + tri + pagination codés sur `Parcours` | `lib/collection/collection.ts` : `queryCollection<T, Q>` piloté par une `CollectionSpec<T, Q>` |
| `parcoursSearchParams.ts` : conversion URL ↔ état écrite à la main | `lib/collection/searchParams.ts` : `baseSearchShape`, `searchToQuery`, `queryToSearch` génériques |
| `useParcoursExplorer` | `hooks/useCollectionExplorer` |
| `ParcoursTable` (JSX figé) | `components/shared/DataTable` piloté par une liste de colonnes |
| `ParcoursPagination` | `components/shared/DataPagination` |
| `ParcoursToolbar` | `components/shared/DataToolbar` + `ToggleFilter` (les filtres propres à l'entité passent par un slot) |
| `ParcoursStates` | `components/shared/ListStates` (libellés en props) |
| `ConfirmDialog` (écrit pour la suppression de parcours) | repris tel quel pour la suppression d'UE |
| `useDialogTarget` (dans `features/parcours/hooks`) | remonté dans `hooks/`, utilisé par les deux pages |
| — | `FormDialog`, `FormField`, `FormErrorAlert`, partagés par les deux formulaires |
| `ApiError` + `assertOk` dans `parcoursService` | `lib/api.ts` : `apiRequest` + `ApiError` porteuse du statut HTTP, pour toutes les entités |
| clés de cache en dur dans chaque hook | `lib/queryKeys.ts` : registre hiérarchique partagé |

La `CollectionSpec` est le point clé : elle dit **où chercher** (`searchFields`),
**quoi filtrer** (`matches`) et **comment comparer** (`comparators`). Le moteur, lui,
ne connaît aucune entité. Les parcours gardent leur filtre M1/M2 sans que le code commun
n'en sache quoi que ce soit.

### Volontairement non factorisé

- **Les mutations.** Un `useGenericCrud<T>` aurait masqué ce qui fait la valeur de chaque
  mutation : les messages, les clés invalidées, le traitement du 409. Chaque entité garde
  ses hooks (`useUeMutations.ts`), courts et lisibles. C'est la répétition acceptée.
- **Les formulaires.** `ParcoursForm` et le formulaire UE n'ont ni les mêmes champs ni les
  mêmes règles. Seuls `FormField`, `FormErrorAlert` et `FormDialog` sont communs. Un
  « form builder » générique aurait été plus difficile à lire que deux formulaires simples.
- **Les cartes mobiles.** Trop liées au contenu de chaque entité pour mériter une abstraction.
- **La confirmation en deux temps** de la suppression d'un parcours. C'est un choix propre aux
  parcours (supprimer un parcours casse les inscriptions et les attributions) ; l'UE se
  contente d'une confirmation unique qui nomme les parcours impactés.

### Volume réellement nouveau

La page UE est composée d'environ 15 fichiers. L'essentiel du nouveau code tient dans trois
endroits : le service HTTP, les hooks de mutation, et la modale d'attribution (le seul vrai
morceau inédit de l'exercice). La liste, la recherche, le tri, la pagination, l'état dans
l'URL, les états vides : zéro ligne nouvelle, uniquement une `CollectionSpec` et une liste
de colonnes.

### Une troisième entité (étudiants)

Elle demanderait : un `services/etudiantService.ts`, une `CollectionSpec`, un schéma de
search params, une liste de colonnes, des hooks de mutation, une page. Seul `lib/queryKeys.ts`
serait à compléter, pour que les autres entités puissent invalider ses données.

---

## 2. La relation UE / parcours

### Où le gestionnaire attribue

**Depuis la page UE, dans une modale dédiée**, ouverte par l'icône de lien de la ligne,
par le compteur « +N », ou par le bouton « Attribuer » quand l'UE n'a encore aucun parcours.

- Pas dans le formulaire de création/modification : cela aurait mélangé deux responsabilités
  et créé un échec partiel (UE créée, attributions perdues) à chaque fois.
- Pas depuis la page Parcours : le besoin est formulé « dans quels parcours cette UE est-elle
  enseignée », donc le point d'entrée naturel est l'UE. L'inverse (« quelles UE dans ce
  parcours ») reste possible plus tard via `GET /api/parcours/:id/ues`, sans toucher à ce code.

### Le composant de sélection

Des **cases à cocher groupées par année, avec un champ de filtre**. À 5 parcours, la liste
tient à l'écran. À 200, le filtre prend le relais et la zone défile — pas besoin de changer
de composant. Un `<select multiple>` aurait été illisible, une autocomplétion aurait caché
l'état courant (quels parcours sont déjà cochés), ce qui est justement l'information utile.

### Affichage dans la liste

Deux badges au maximum, puis un compteur « +N » cliquable. La ligne reste d'une hauteur
constante même avec dix parcours, et l'information « cette UE est enseignée ici » se lit
sans ouvrir quoi que ce soit. Chaque badge porte un « × » pour le retrait immédiat.

### Stratégie d'appel à l'API : les deux, chacune là où elle est juste

| Geste | Appel | Pourquoi |
| --- | --- | --- |
| Modale d'attribution → « Enregistrer » | `PUT /api/ues/:id/parcours` avec la liste complète | L'utilisateur manipule un état global (des cases cochées) ; on envoie cet état. Cocher 3 parcours et en décocher 1 = **1 requête** (contre 4 en unitaire). Le backend fait la transaction, donc pas d'état intermédiaire incohérent. |
| « × » sur un badge dans la liste | `DELETE /api/ues/:ueId/parcours/:parcoursId` | L'utilisateur fait exactement un changement. Une requête unitaire est plus directe, sans reconstruire la liste complète, et l'échec ne concerne que ce retrait. |

### Création + attribution en une seule action

Non retenu. Deux requêtes, donc un échec partiel possible : UE créée mais attributions
perdues, et un message forcément ambigu. Le parcours choisi est : créer l'UE (succès net,
toast, elle apparaît dans la liste), puis cliquer « Attribuer ». Deux actions, deux
résultats sans ambiguïté.

---

## 3. Synchronisation

### Clés de cache hiérarchiques

Elles vivent dans `lib/queryKeys.ts`, et pas dans chaque feature : parcours et UE sont liés,
donc chacun doit pouvoir invalider les données de l'autre. Les garder dans les features
créerait une dépendance circulaire entre elles. Les clés sont un contrat partagé.

```
["parcours", "list"]                      ["ues", "list"]
["parcours", "detail", 3]                 ["ues", "detail", 7]
["parcours", "detail", 3, "ues"]          ["ues", "detail", 7, "parcours"]
```

Chaque mutation invalide exactement son périmètre :

| Action | Invalidé | Pas invalidé |
| --- | --- | --- |
| Créer / modifier une UE | `["ues","list"]` | les attributions (inchangées) |
| Supprimer une UE | `["ues","list"]`, `["parcours","detail"]` + `removeQueries(["ues","detail",id])` | `["parcours","list"]` |
| Changer les attributions | `["ues","detail",id,"parcours"]`, `["parcours","detail"]` | `["ues","list"]`, `["parcours","list"]` |
| Modifier un parcours | rien : `setQueryData` écrit le parcours à jour dans la liste | tout le reste |
| Supprimer un parcours | `["ues","detail"]` (le backend casse les attributions en cascade) + `setQueryData` sur la liste | `["ues","list"]` |

### Pas de parcours fantôme, pas de nom périmé

Le point de conception le plus important : **la relation ne stocke que des identifiants**.
`getUeParcoursIds` jette les noms renvoyés par le serveur et ne garde que les `id` ; les
noms et les années sont lus dans `["parcours","list"]`, seule source de vérité.

Conséquences directes :

- un parcours **renommé** s'affiche immédiatement à jour sur la page UE, sans invalider une
  seule requête d'attribution : la mutation écrit le parcours à jour dans la liste
  (`setQueryData`), et les badges relisent ce nom ;
- un parcours **supprimé** disparaît des badges par simple filtrage (`id` introuvable dans
  la liste), même si le cache de la relation n'a pas encore été rafraîchi. Aucun nom
  obsolète ne peut être affiché, par construction. L'invalidation de `["ues","detail"]`
  par la suppression de parcours vient en complément, pour recaler le nombre d'attributions.

Les deux cas ont été vérifiés dans l'application : renommer puis supprimer un parcours
attribué à deux UE met la page UE à jour sans rechargement et sans parcours fantôme.

La page UE n'importe que `features/parcours/api.ts` (le type, `useParcours`, `parcoursKeys`,
`formatAnnee`) : elle ne dépend d'aucun composant ni d'aucun détail interne de la page Parcours.

### Qui sait quoi

`UePage` est le seul composant à connaître « quelle UE est en cours de modification /
d'attribution / de suppression » (un unique `useState<Dialog>`). Les modales sont contrôlées
et ne savent rien de la liste ; les lignes ne savent rien des modales, elles remontent des
callbacks.

---

## 4. Accompagnement de l'utilisateur

| Situation | Comportement |
| --- | --- |
| Aucune UE | Bloc explicite + bouton « Créer une UE » |
| Recherche sans résultat | Message distinct de « liste vide », avec « Réinitialiser les critères » |
| Champ obligatoire vide | Erreur sous le champ, `aria-invalid`, aucun appel réseau |
| Numéro mal formé (espace, trop long) | Validé côté frontend, avec l'indication « Sans espace, par exemple UE-ASIW-01 » |
| Numéro déjà utilisé (création **ou** modification) | 409 transformé en **erreur de champ**, saisie conservée ; le message disparaît dès que l'utilisateur corrige le numéro |
| Action en cours | Boutons désactivés, libellé « Enregistrement… », modale verrouillée (impossible de fermer ou de relancer) |
| Action réussie | Toast, liste à jour sans rechargement, recherche et page conservées (état dans l'URL) |
| Action échouée | Message du serveur affiché dans le formulaire (pas en toast fugace), modale ouverte, réessai possible ; après un échec de retrait, les attributions sont réinvalidées pour revenir à l'état réel du serveur |
| Suppression d'une UE attribuée | La confirmation **nomme** les parcours concernés et précise qu'ils ne sont pas supprimés |
| Aucun parcours n'existe encore | La modale d'attribution l'explique et propose « Aller aux parcours » |
| Attributions non chargées | La cellule le signale et reste cliquable |

Correction côté backend : `PUT /api/ues/:id` renvoyait **500** sur un numéro déjà pris (la
contrainte `UNIQUE` était avalée par le `try/catch` du service). Il renvoie désormais **409**,
comme le `POST` — sans quoi l'interface ne pouvait pas distinguer un doublon d'une panne.

---

## 5. Limites

### Nombre de requêtes à l'ouverture

`1` (liste des UE) + `1` (liste des parcours) + `1 par UE affichée` pour les attributions,
soit **12 requêtes** avec la page de 10 par défaut.

Le choix décisif est que `useQueries` ne porte que sur les UE **visibles**, pas sur toutes.
Avec 500 UE et une page de 10, on envoie 12 requêtes, pas 502 : le coût est borné par la
taille de page, pas par la taille de la base. Changer de page en déclenche au plus 10
nouvelles, et le cache évite de refaire celles déjà vues.

### 500 UE et 200 parcours

- **Filtre, tri, pagination côté client** : 500 objets en mémoire, c'est négligeable. La
  vraie limite est le `GET /api/ues` qui rapatrie tout ; au-delà de quelques milliers d'UE,
  il faudrait paginer côté serveur — ce qui ne changerait que `useUes` et la
  `CollectionSpec`, pas les composants.
- **200 parcours dans la modale** : la liste est filtrable et défilante, donc utilisable ;
  mais les 200 `<label>` sont rendus d'un coup. Au-delà, il faudrait virtualiser
  (`react-window`, déjà présent dans le projet).
- **Piste pour réduire les requêtes** : un `GET /api/ues?include=parcours` renvoyant les
  attributions avec la liste ferait passer l'ouverture de 12 à 2 requêtes. C'est un
  changement backend ; côté frontend, seul `useUeParcours` serait à réécrire, l'interface
  ne bougerait pas.

### Deux gestionnaires sur la même UE

Rien ne les protège aujourd'hui. Avec la stratégie de remplacement complet, **le dernier
qui enregistre gagne** : si A coche P1 et B coche P2 en partant du même état, B écrase le
choix de A sans que personne ne soit averti. Les cases ne sont relues qu'à l'ouverture de
la modale.

Atténuations possibles, par coût croissant : rafraîchir les attributions à l'ouverture de
la modale (`refetchOnMount: "always"`) ; avertir si l'état serveur a changé pendant
l'édition ; faire porter au backend un numéro de version et renvoyer 409 en cas de conflit
(verrouillage optimiste) — c'est la seule solution réellement correcte.

### Autres limites assumées

- **Pas de mise à jour optimiste.** On invalide et on attend la réponse : l'affichage ne
  ment jamais sur l'état du serveur, au prix d'un aller-retour visible. L'optimisme aurait
  du sens pour le « × » d'un badge (geste fréquent, rollback simple) ; il reste à faire.
- **Pas de filtre « UE par parcours ».** Il supposerait de connaître les attributions de
  **toutes** les UE, ce qui contredit le chargement borné à la page visible. Il viendrait
  naturellement avec l'endpoint `?include=parcours` ci-dessus.
- **Le compteur d'attributions après suppression d'un parcours** est recalé par une
  invalidation, donc par un aller-retour réseau. Les badges, eux, sont corrects
  immédiatement (ils sont filtrés sur la liste des parcours).
- **Recherche non « debouncée »** : chaque frappe réécrit l'URL. Sans effet réseau puisque
  le filtrage est local, mais à revoir si la recherche passait côté serveur.
