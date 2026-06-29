# Rapport technique — BadWallet Web Dashboard

## Choix d'architecture

L'application est construite en **Angular 18 avec des Standalone Components**, sans NgModule,
conformément aux recommandations actuelles d'Angular et du cours. Le code est organisé en trois
couches : **core** (services, state, guards, interceptors — la logique transverse en singleton),
**shared** (pipes, validateurs et composants UI réutilisables) et **features** (les écrans, chargés
en *lazy loading* via `loadComponent`).

La communication avec le backend passe par deux services dédiés, **WalletApiService** et
**BillingApiService**, qui centralisent tous les appels `HttpClient` et renvoient des `Observable`
typés. Les modèles TypeScript reproduisent fidèlement les réponses JSON de la BadWallet API.

## Gestion d'état et réactivité

La contrainte clé du sujet — « le solde doit s'actualiser dans le header sans rechargement » — est
résolue avec les **Signals** d'Angular 16+. Un `BalanceStore` expose un `signal<number>` ; après
chaque opération (transfert, paiement, connexion) le composant met à jour ce signal, et le header
le reflète automatiquement grâce à la réactivité fine des signals. Le `SessionStore` gère de la même
façon le rôle et le portefeuille courant, avec persistance en `localStorage` pour survivre à un
rafraîchissement.

## Gestion des erreurs

Un **interceptor HTTP fonctionnel** capture toutes les erreurs, extrait le message métier renvoyé
par le backend (ex. « Solde insuffisant ») et l'affiche via un service de **toasts**. Les composants
n'ont donc pas à gérer l'affichage des erreurs : c'est centralisé.

## Difficultés rencontrées

1. **CORS** : le front (`:4200`) et l'API (`:8080`) étant sur des origines différentes, les requêtes
   étaient bloquées. Plutôt que de modifier le backend, j'ai utilisé un **proxy de développement**
   (`proxy.conf.json`) qui redirige `/api/**` vers le port 8080.
2. **Absence d'authentification dans l'API** : le sujet demande des rôles Client/Agent et des guards,
   mais l'API n'a pas de login. J'ai donc mis en place une **authentification simulée** (choix du rôle,
   récupération du wallet par téléphone pour le client) protégée par des guards par rôle.
3. **Formulaire de transfert** : la règle « destinataire différent de l'expéditeur » est implémentée
   avec un **validateur personnalisé** (`differentPhoneValidator`) qui compare la saisie au numéro
   de la session.

## Pistes d'amélioration

- Brancher une vraie authentification (JWT) si l'API l'expose un jour, et réactiver l'interceptor de token.
- Ajouter des tests unitaires (services + validateurs) et un cache RxJS sur le listing.
- Remplacer le graphe maison par une librairie de charting pour des visualisations plus riches.
