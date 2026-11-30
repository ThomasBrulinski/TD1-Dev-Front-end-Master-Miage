# Gestion des UE — justification des choix

Page `/ues` : CRUD complet des unités d'enseignement et attribution aux parcours.

**Point de départ** : la branche `main` (commit `102ad6c`), où la page Parcours —
création, modification, suppression, liste, recherche, tri, pagination — a été réalisée
par un camarade. Tout ce qui suit est écrit par rapport à ce code : ce que nous en avons
repris, ce que nous avons dû généraliser, et ce que nous avons ajouté. Le travail est sur
la branche `td/gestion-ues`.

---

## 1. Réutilisation : partir du code de `main`

La question du TD est : *votre architecture permet-elle d'ajouter une nouvelle entité sans
tout réécrire ?* Le code de départ n'est pas le nôtre : c'est `main` (commit `102ad6c`), où la
page Parcours a été réalisée par un camarade. Nous avons donc d'abord fait l'inventaire de ce
code, puis décidé, pièce par pièce, ce qui se réutilisait tel quel, ce qu'il fallait
généraliser, et ce qu'il valait mieux laisser propre à chaque entité.

### Ce que `main` apportait

| Zone | Fichiers dans `main` |
| --- | --- |
| Page | `features/parcours/ParcoursPage.tsx` |
| Composants | `ParcoursTable`, `ParcoursCards`, `ParcoursToolbar`, `ParcoursPagination`, `ParcoursStates`, `ParcoursForm`, `ParcoursFormDialog`, `DeleteParcoursDialog`, `ParcoursRowActions` |
| Hooks | `useParcours`, `useParcoursExplorer`, `useParcoursForm`, `useParcoursMutations`, `useDialogTarget` |
| Logique | `lib/parcoursQuery.ts` (filtre, tri, pagination), `lib/parcoursSearchParams.ts` (URL ↔ état) |
| Accès API | `services/parcoursService.ts` (avec `ApiError`, `assertOk`, `getErrorMessage`) |
| Partagé | `components/shared/ConfirmDialog.tsx`, `lib/api.ts` (`apiFetch`, 18 lignes), `components/ui/*`, `components/layout/*` |

Le constat : le code était **bien organisé** — un dossier par entité, découpé en
`components / hooks / lib / services`, avec une page qui orchestre des composants contrôlés.
Mais il était **écrit pour les parcours** : le moteur de recherche connaissait `nomParcours`,
la pagination importait `ParcoursPageResult`, les états vides parlaient de parcours, et
`ApiError` vivait dans `parcoursService`. Ajouter les UE en l'état aurait voulu dire copier
une dizaine de fichiers en remplaçant « parcours » par « UE ».

### Repris tel quel depuis `main`

- **`ConfirmDialog`** : inchangé (aucune ligne modifiée). Il sert maintenant aussi à la
  suppression d'une UE.
- **La convention de dossiers** `features/<entité>/{components,hooks,lib,services}` : la
  feature UE en est le décalque exact (`UeTable`, `useUeForm`, `ueService`…).
- **Le pattern « une modale, un `useDialogTarget` »** piloté par la page : repris pour les
  trois modales de la page UE (formulaire, attribution, suppression).
- **Le remontage par `key`** de `ParcoursFormDialog`, qui garantit un formulaire neuf et
  pré-rempli à chaque ouverture : appliqué à l'identique au formulaire UE et à la modale
  d'attribution.
- **`useIsMutating` + clé de mutation** pour verrouiller la modale pendant l'enregistrement :
  même mécanique côté UE (`UE_MUTATION_KEY`).
- **`useParcoursMutations`**, avec sa mise à jour directe du cache (`setQueryData`) et sa
  resynchronisation sur 404 : conservé, seule la clé de cache a changé de source.
- **La confirmation en deux temps** de la suppression d'un parcours : conservée telle quelle.

### Ce qu'il a fallu rendre générique

| Dans `main` (propre aux parcours) | Après (partagé) |
| --- | --- |
| `lib/parcoursQuery.ts` : filtre + tri + pagination codés sur `Parcours` | `lib/collection/collection.ts` : `queryCollection<T, Q>` piloté par une `CollectionSpec<T, Q>` |
| `lib/parcoursSearchParams.ts` : conversion URL ↔ état écrite à la main | `lib/collection/searchParams.ts` : `baseSearchShape`, `searchToQuery`, `queryToSearch` |
| `useParcoursExplorer` (toute la logique) | `hooks/useCollectionExplorer.ts` ; `useParcoursExplorer` n'est plus qu'un branchement |
| `ParcoursTable` (en-têtes triables écrits en JSX) | `components/shared/DataTable.tsx`, piloté par une liste de colonnes |
| `ParcoursToolbar` | `components/shared/DataToolbar.tsx` + `ToggleFilter.tsx` (les filtres propres à l'entité passent par un slot) |
| `ParcoursPagination` | `components/shared/DataPagination.tsx` — git le détecte comme un renommage (similarité 92 %) |
| `ParcoursStates` | `components/shared/ListStates.tsx`, libellés en props — renommage détecté (54 %) |
| `features/parcours/hooks/useDialogTarget.ts` | `hooks/useDialogTarget.ts` — renommage détecté (58 %), rien de spécifique aux parcours |
| `ApiError` + `assertOk` dans `parcoursService` | `lib/api.ts` : `apiRequest` + `ApiError` (statut HTTP, `isConflict`, `isNotFound`) pour toutes les entités |
| clé `["parcours"]` en dur dans les hooks | `lib/queryKeys.ts` : registre hiérarchique `parcoursKeys` / `ueKeys` |
| — | `FormDialog`, `FormField`, `FormErrorAlert` : coquille de modale et champs, partagés par les deux formulaires |

La pièce centrale est la **`CollectionSpec`** : elle décrit *où chercher* (`searchFields`),
*quoi filtrer* (`matches`) et *comment comparer* (`comparators`). Le moteur ne connaît
aucune entité. Les parcours gardent leur filtre M1/M2 dans `matches` ; les UE cherchent sur
le numéro **et** l'intitulé, sans une ligne de plus dans le code commun.

Les clés de cache sont sorties des features pour une raison précise : parcours et UE
doivent s'invalider l'un l'autre (supprimer un parcours périme les attributions des UE).
Laisser les clés dans chaque feature aurait rendu les deux features dépendantes l'une de
l'autre. La page UE n'importe de la feature parcours que `features/parcours/api.ts` (le type,
`useParcours`, `formatAnnee`), jamais un composant.

### Volontairement non factorisé

- **Les mutations.** Un `useGenericCrud<T>` aurait caché ce qui fait la valeur de chaque
  mutation : les messages, les clés invalidées, le traitement du 409 côté UE, la
  resynchronisation sur 404 côté parcours. Chaque entité garde ses hooks, courts et lisibles.
- **Les formulaires.** `ParcoursForm` (nom + boutons radio M1/M2) et le formulaire UE
  (numéro + intitulé, validation de format, conflit de numéro) n'ont ni les mêmes champs ni
  les mêmes règles. Seules les briques (`FormField`, `FormErrorAlert`, `FormDialog`) sont
  communes. Un « form builder » générique serait plus dur à lire que deux formulaires simples.
- **Les cartes mobiles** (`ParcoursCards`, `UeCards`) : trop liées au contenu de chaque
  entité pour mériter une abstraction.
- **La confirmation en deux temps** : c'est un choix propre aux parcours (supprimer un
  parcours casse inscriptions et attributions). L'UE se contente d'une confirmation unique
  qui nomme les parcours dont elle sera retirée.

### En chiffres (mesurés avec `git diff` et `wc -l`)

| Mesure | Valeur |
| --- | --- |
| Feature parcours, `main` → branche | 1 322 → 892 lignes ; `git diff` : 298 insertions, 729 suppressions, sur 19 fichiers |
| Comportement de la page Parcours | inchangé (création, modification, suppression, recherche, filtre, tri, pagination) |
| Couche partagée issue de `main` (renommages ou fichier inchangé) | 309 lignes : `ConfirmDialog` 88, `ListStates` 116, `DataPagination` 84, `useDialogTarget` 21 |
| Couche partagée nouvelle | 725 lignes : `collection` 144, `DataTable` 115, `DataToolbar` 115, `useCollectionExplorer` 108, `FormDialog` 55, `searchParams` 48, `ToggleFilter` 45, `FormField` 35, `queryKeys` 33, `FormErrorAlert` 27 |
| `lib/api.ts` | 18 → 100 lignes (`apiRequest`, `ApiError`, `getErrorMessage`) |
| Feature UE | 18 fichiers, 1 453 lignes (commentaires compris) |

Pour la page UE, la liste, la recherche, le tri, la pagination, l'état dans l'URL et les
états vides n'ont demandé **aucune logique nouvelle** : une `CollectionSpec` (`ueQuery.ts`),
un schéma d'URL (`ueSearchParams.ts`) et une liste de colonnes (`UeTable.tsx`). Le code
réellement nouveau est ailleurs : le service HTTP, les mutations, la validation du numéro,
et surtout la relation avec les parcours (`useUeParcours`, `UeParcoursCell`,
`UeParcoursDialog`), qui n'existait nulle part dans `main`.

### Réponse à la question du TD

**Pas tel quel, mais sans rien réécrire.** L'architecture de `main` était saine, mais
spécifique : ajouter une entité aurait imposé du copier-coller. Nous l'avons d'abord
généralisée, puis rebranché la page Parcours sur la couche commune — ce qui prouve que la
généralisation tient, et pas seulement qu'elle existe : la feature parcours perd 430 lignes
et garde exactement le même comportement. Rien n'a été réécrit : tout a été déplacé,
paramétré ou conservé.

**Une troisième entité (étudiants)** demanderait désormais : `services/etudiantService.ts`,
une `CollectionSpec`, un schéma de search params, une liste de colonnes, ses hooks de
mutation et sa page. Seul `lib/queryKeys.ts` serait à compléter, pour que les autres
entités puissent invalider ses données. Aucun composant partagé à modifier.

---

## 2. La relation UE / parcours

### Où le gestionnaire attribue

**Depuis la page UE, dans une modale dédiée.** Elle s'ouvre par l'icône de lien de la ligne,
par le compteur « +N », ou par le bouton « Attribuer » quand l'UE n'a encore aucun parcours.

- **Pas dans le formulaire de création / modification.** Nous aurions mélangé deux
  responsabilités, et chaque enregistrement serait devenu deux requêtes, donc un échec
  partiel possible (UE créée, attributions perdues).
- **Pas depuis la page Parcours.** Le besoin est formulé « dans quels parcours cette UE
  est-elle enseignée » : le point d'entrée naturel est l'UE. Surtout, la page Parcours vient
  de `main` ; y greffer l'attribution aurait obligé la page UE et la page Parcours à se
  connaître. L'inverse (« quelles UE dans ce parcours ») reste possible plus tard via
  `GET /api/parcours/:id/ues`, sans toucher à ce code.

### Le composant de sélection

Des **cases à cocher groupées par année (M1 / M2), avec un champ de filtre**
(`UeParcoursDialog`).

| Nombre de parcours | Comportement |
| --- | --- |
| 5 | Tout tient à l'écran, le filtre est superflu mais ne gêne pas |
| 200 | Le filtre prend le relais (insensible aux accents), la liste défile dans une zone de hauteur fixe |

Un `<select multiple>` aurait été illisible et peu accessible. Une autocomplétion aurait
caché l'état courant — quels parcours sont déjà cochés — alors que c'est justement
l'information utile. Les cases sont pré-cochées avec l'état du serveur à chaque ouverture,
et « Enregistrer » reste désactivé tant que rien n'a changé.

### Affichage dans la liste

Deux badges au maximum (`VISIBLE_BADGES = 2`), puis un compteur « +N » cliquable. La ligne
garde une hauteur constante même avec dix parcours, et l'on voit d'un coup d'œil où l'UE est
enseignée. Une UE sans parcours affiche un bouton « Attribuer » en pointillés plutôt qu'une
cellule vide. Chaque badge porte un « × » pour le retrait immédiat.

### Stratégie d'appel à l'API : les deux, chacune là où elle est juste

| Geste | Appel | Pourquoi |
| --- | --- | --- |
| Modale → « Enregistrer » | `PUT /api/ues/:id/parcours` avec la liste complète | L'utilisateur édite un état global (des cases). On envoie cet état, le backend le remplace dans une transaction. |
| « × » sur un badge | `DELETE /api/ues/:ueId/parcours/:parcoursId` | L'utilisateur fait exactement un changement. Pas besoin de reconstruire la liste, et l'échec ne concerne que ce retrait. |

Le calcul demandé par le sujet : **cocher 3 parcours et en décocher 1**.

- Remplacement complet : **1 requête**, quel que soit le nombre de changements.
- Opérations unitaires : **4 requêtes** (3 `POST` + 1 `DELETE`), avec un risque d'état
  intermédiaire si l'une échoue au milieu.

C'est ce qui nous a fait choisir le remplacement complet pour la modale. Le « × » reste
unitaire parce qu'il n'y a là qu'un seul changement : le remplacement complet n'apporterait
rien et obligerait à connaître toute la liste au moment du clic.

### Création + attribution en une seule action

Non retenu. Ce seraient deux requêtes successives : si la création réussit et
l'attribution échoue, l'UE existe sans ses parcours, et le message à afficher est forcément
ambigu (« c'est enregistré… en partie »). Nous avons préféré deux actions aux résultats nets :
créer l'UE (toast, elle apparaît dans la liste), puis cliquer « Attribuer ».

---

## 3. Synchronisation

### Ce que `main` faisait déjà, et ce que nous avons prolongé

La page Parcours de `main` avait déjà de bons réflexes, que nous avons gardés :

- `useUpdateParcours` et `useDeleteParcours` écrivent le résultat directement dans le cache
  avec `setQueryData`, sans recharger la liste ;
- sur un 404, `useResyncIfGone` recharge la liste : l'affichage revient à l'état réel ;
- `PARCOURS_MUTATION_KEY` + `useIsMutating` verrouillent la modale pendant l'enregistrement.
  Nous avons repris le même mécanisme pour les UE (`UE_MUTATION_KEY`).

Ce que `main` ne pouvait pas prévoir : une deuxième entité liée aux parcours. Nous avons
ajouté deux choses.

1. **La suppression d'un parcours invalide aussi `["ues","detail"]`.** Le backend supprime
   les attributions en cascade : les parcours mis en cache pour chaque UE ne sont plus fiables.
2. **Le renommage n'a besoin d'aucune invalidation supplémentaire.** Le `setQueryData` de
   `main` suffit : les badges UE lisent les noms dans la liste des parcours (voir plus bas).

### Un registre de clés partagé : `lib/queryKeys.ts`

Les clés de cache vivent dans `lib/queryKeys.ts`, et non dans chaque feature. Parcours et UE
doivent pouvoir invalider les données l'une de l'autre ; si chaque feature gardait ses clés,
`parcours` importerait `ue` et `ue` importerait `parcours` — une dépendance circulaire. Les
clés sont un contrat partagé, pas un détail interne.

Elles sont hiérarchiques, pour invalider exactement le bon périmètre :

```
["parcours", "list"]                      ["ues", "list"]
["parcours", "detail", 3]                 ["ues", "detail", 7]
["parcours", "detail", 3, "ues"]          ["ues", "detail", 7, "parcours"]
```

| Action | Invalidé / mis à jour | Pas touché |
| --- | --- | --- |
| Créer une UE | `["ues","list"]` | les attributions (une UE neuve n'en a pas) |
| Modifier une UE | `["ues","list"]` | les attributions (inchangées) |
| Supprimer une UE | `["ues","list"]`, `["parcours","detail"]` ; `removeQueries(["ues","detail",id])` | `["parcours","list"]` |
| Changer les attributions (modale ou ×) | `["ues","detail",id,"parcours"]`, `["parcours","detail"]` | `["ues","list"]`, `["parcours","list"]` |
| Modifier un parcours *(main)* | `setQueryData` sur `["parcours","list"]` | tout le reste |
| Supprimer un parcours *(main + ajout)* | `setQueryData` sur `["parcours","list"]` ; `removeQueries(["parcours","detail",id])` ; **`["ues","detail"]`** | `["ues","list"]` |

Après un échec de retrait (« × »), nous invalidons quand même les attributions : l'affichage
doit refléter l'état réel du serveur, pas ce que l'utilisateur a tenté.

### Pas de nom périmé, pas de parcours fantôme

Le choix de conception le plus important : **la relation ne stocke que des identifiants.**
`getUeParcoursIds` reçoit du serveur les parcours complets, mais n'en garde que les `id`.
Les noms et les années sont lus dans `["parcours","list"]`, seule source de vérité
(`useUeParcours`).

- Un parcours **renommé** est à jour immédiatement sur la page UE : la mutation de `main`
  écrit le nouveau nom dans la liste, les badges le relisent.
- Un parcours **supprimé** disparaît des badges par simple filtrage (son `id` n'est plus
  dans la liste), avant même que les attributions soient rechargées. Aucun nom obsolète ne
  peut s'afficher, par construction.

Vérifié dans l'application : nous avons renommé un parcours attribué à deux UE, puis l'avons
supprimé depuis la page Parcours. La page UE a affiché le nouveau nom, puis plus aucun badge
pour ce parcours, sans rechargement.

### Qui sait quoi

- **`UePage` détient l'état d'édition.** Trois `useDialogTarget` (formulaire, attribution,
  suppression) : la page est le seul endroit qui sait quelle UE est en cours de modification.
  Ce hook vient de `main` (`features/parcours/hooks`) ; nous l'avons remonté dans `hooks/`
  pour que les deux pages l'utilisent.
- **Les modales sont contrôlées** et ne savent rien de la liste. Leur contenu est remonté à
  chaque ouverture (même astuce de `key` que `ParcoursFormDialog` dans `main`) : un
  formulaire ou une sélection abandonnés ne réapparaissent jamais.
- **La page UE ne dépend pas des détails de la page Parcours.** Elle n'importe que
  `features/parcours/api.ts` : le type `Parcours`, le hook `useParcours` et `formatAnnee`.
  Aucun composant, aucun hook interne de la page Parcours.

---

## 4. Accompagnement de l'utilisateur

### Situations de l'étape D

| Situation | Comportement |
| --- | --- |
| L'utilisateur ouvre la page UE | La liste s'affiche avec, pour chaque UE, ses parcours en badges (deux au maximum, puis « +N »). Pendant le chargement des attributions, un squelette occupe la cellule. |
| Aucune UE n'existe | Bloc explicite « Aucune UE pour le moment » avec un bouton « Créer une UE ». Distinct de « aucun résultat » quand c'est la recherche qui ne trouve rien. |
| Numéro déjà utilisé, en création **ou** en modification | Le 409 du serveur devient une **erreur sous le champ numéro**, pas un bandeau générique. La saisie est conservée, et le message disparaît dès que l'utilisateur modifie le numéro. |
| Champ obligatoire vide | Erreur sous le champ concerné, `aria-invalid`, aucun appel réseau. Le numéro est aussi validé côté frontend (pas d'espace, 32 caractères max) avec l'indication « Sans espace, par exemple UE-ASIW-01 ». |
| Il ouvre l'attribution d'une UE | Les parcours actuellement attribués sont pré-cochés. La liste est groupée par année (M1 / M2) et filtrable. « Enregistrer » reste désactivé tant que rien n'a changé. |
| Aucun parcours n'existe encore | La modale d'attribution l'explique (« une UE ne peut être attribuée qu'à un parcours existant ») et propose un lien « Aller aux parcours ». |
| L'action est en cours | Boutons désactivés, libellé « Enregistrement… » avec indicateur, modale impossible à fermer : la demande ne peut pas être relancée. |
| L'action réussit | Toast de confirmation, liste à jour sans rechargement. Recherche, tri et page sont conservés, puisqu'ils vivent dans l'URL. |
| L'action échoue | Formulaires : le message du serveur s'affiche **dans** la modale, qui reste ouverte avec la saisie conservée. Attributions : toast d'erreur. Après l'échec d'un retrait unitaire, les attributions de l'UE sont réinvalidées pour revenir à l'état réel du serveur. |
| Il supprime une UE attribuée | La confirmation **nomme** les parcours concernés (« Elle sera également retirée de 3 parcours : … ») et précise que les parcours eux-mêmes ne sont pas supprimés. |
| Un parcours a été renommé ou supprimé | Les badges lisent les noms dans la liste des parcours : un renommage s'affiche aussitôt, un parcours supprimé disparaît sans laisser de badge fantôme (voir §3). |
| L'UE ou le parcours n'existe plus côté serveur (supprimé par un autre gestionnaire) | Message en français (« Cette UE n'existe plus : elle a peut-être été supprimée par un autre gestionnaire ») au lieu du « UE not found » brut du backend, et rechargement des listes sur un 404 : l'affichage revient à l'état réel. Même mécanique que `useResyncIfGone` dans `main`, étendue aux quatre mutations UE. Vérifié dans l'application. |

### Hérité de `main`, étendu aux UE

Deux bonnes idées de la page Parcours de `main` ont été reprises telles quelles pour les UE :

- **`isDirty`** : en modification, « Enregistrer » est désactivé tant que rien n'a changé, et
  soumettre un formulaire inchangé ferme la modale sans appeler le serveur.
- **`useIsMutating` sur une clé de mutation dédiée** (`PARCOURS_MUTATION_KEY` côté parcours,
  `UE_MUTATION_KEY` côté UE) : la modale sait qu'un enregistrement est en vol et refuse de se
  fermer, même si la mutation a été lancée par un composant enfant.

La `ConfirmDialog` de `main` (focus initial sur « Annuler », bouton qui devient « Réessayer »
après un échec) est utilisée telle quelle pour la suppression d'une UE.

### Correctif backend

`PUT /api/ues/:id` renvoyait **500** quand le numéro était déjà pris : la contrainte `UNIQUE`
de SQLite levait une exception, avalée par le `try/catch` du service, qui renvoyait `null`.
Le frontend ne pouvait donc pas distinguer un doublon d'une panne. La route vérifie
maintenant le numéro avant la mise à jour et renvoie **409**, comme le `POST` le faisait déjà.

---

## 5. Limites

### Nombre de requêtes à l'ouverture

`1` (liste des UE) + `1` (liste des parcours) + `1 par UE affichée` pour ses attributions,
soit **12 requêtes** avec la taille de page par défaut (10).

Le choix décisif est que `useQueries` ne porte que sur les UE **visibles**, pas sur toutes.
Le coût est borné par la taille de page, pas par la taille de la base. Changer de page en
déclenche au plus 10 nouvelles, et le cache (`staleTime` de 5 minutes) évite de refaire
celles déjà vues.

### 500 UE et 200 parcours

| | Comportement | Seuil où ça casse |
| --- | --- | --- |
| Ouverture de la page | Toujours 12 requêtes avec 10 par page, 52 avec 50 par page | Indépendant du nombre d'UE |
| Recherche, tri, pagination | Côté client, sur 500 objets : instantané | Quelques milliers d'UE : `GET /api/ues` rapatrie tout, il faudrait paginer côté serveur |
| Modale d'attribution | Filtrable et défilante, donc utilisable | Les 200 cases sont rendues d'un coup ; au-delà, virtualiser (`react-window`, déjà dans le projet) |

**Piste pour réduire les requêtes** : un `GET /api/ues?include=parcours` qui renverrait les
attributions avec la liste ferait passer l'ouverture de 12 à **2 requêtes**. C'est un
changement backend ; côté frontend, seul `useUeParcours` serait à réécrire, les composants
ne bougeraient pas.

### Deux gestionnaires sur la même UE

Rien ne les protège. Avec le remplacement complet (`PUT`), **le dernier qui enregistre
gagne** : si A coche P1 et B coche P2 en partant du même état, B écrase le choix de A sans
que personne ne soit averti.

Atténuations, par coût croissant :

1. Recharger les attributions à chaque ouverture de la modale (`refetchOnMount: "always"`) :
   réduit la fenêtre, ne la ferme pas.
2. Relire l'état serveur juste avant l'envoi et avertir s'il a changé pendant l'édition.
3. Faire porter un numéro de version à l'UE et renvoyer 409 en cas de conflit
   (**verrouillage optimiste**). C'est la seule solution correcte, et elle demande une
   modification du backend.

Les opérations unitaires (`POST` / `DELETE` par parcours) seraient moins destructrices ici :
A et B ajoutant chacun un parcours différent, les deux ajouts survivraient. C'est un argument
en leur faveur que nous avons écarté au profit d'une seule requête atomique.

### Autres limites assumées

- **Pas de mise à jour optimiste.** On invalide et on attend la réponse : l'affichage ne ment
  jamais sur l'état du serveur, au prix d'un aller-retour visible. L'optimisme aurait du sens
  pour le « × » d'un badge (geste fréquent, rollback simple).
- **Pas de filtre « UE par parcours ».** Il supposerait de connaître les attributions de
  **toutes** les UE, ce qui contredit le chargement borné à la page visible. Il viendrait
  naturellement avec `?include=parcours`.
- **Recherche non « debouncée ».** Chaque frappe réécrit l'URL. Sans effet réseau puisque le
  filtrage est local, mais à revoir si la recherche passait côté serveur.
- **Compteur d'attributions après suppression d'un parcours.** Les badges sont corrects
  immédiatement (filtrés sur la liste des parcours), mais le nombre exact est recalé par une
  invalidation, donc après un aller-retour réseau.

### Ce que nous avons modifié dans le code de `main`

- **Clé de cache plate.** `main` utilisait `PARCOURS_QUERY_KEY = ["parcours"]` pour la liste.
  Invalider cette clé invalide **tout** ce qui commence par `"parcours"`, y compris de futures
  sous-ressources (`["parcours", 3, "ues"]`). Nous l'avons remplacée par `["parcours", "list"]`
  dans le registre hiérarchique `lib/queryKeys.ts`.
- **Erreurs non reliées aux champs.** Dans le `ParcoursForm` de `main`, le message d'erreur
  sous « Nom du parcours » n'était pas relié au champ par `aria-describedby` : un lecteur
  d'écran ne l'annonçait pas. `FormField` corrige cela pour les deux formulaires.
