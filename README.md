# BadWallet Web Dashboard

Single Page Application **Angular 18** consommant la **BadWallet API** et le **Payment Service**.
Deux espaces : **Agent de guichet** (gestion opérationnelle) et **Client** (self-service).

**Stack** : Angular 18 (standalone components) · RxJS · HttpClient · Reactive Forms · Signals.

---

## 1. Prérequis

- **Node.js 18+** et npm
- Le **backend BadWallet** doit tourner :
  - `payment-service` sur le port **8081** (à démarrer en premier)
  - `badwallet-api` sur le port **8080**
- Avoir lancé le **seed** côté API (`POST /api/wallets/seed`) pour disposer des portefeuilles de test (`+221770000003`, etc.).

## 2. Démarrage

```bash
npm install
npm start
```

L'application est servie sur **http://localhost:4200**.

> **CORS** : un `proxy.conf.json` redirige tous les appels `/api/**` vers `http://localhost:8080`.
> Aucune configuration CORS n'est donc nécessaire côté backend.

## 3. Connexion (login simulé)

L'API BadWallet n'expose pas d'authentification ; les rôles sont donc simulés côté front
(stockés en session, protégés par des **guards**) :

- **Agent** : accès direct à la gestion des portefeuilles.
- **Client** : saisir le numéro d'un portefeuille existant (ex. `+221770000003`). L'app récupère
  le wallet via `GET /api/wallets/{phone}` et ouvre le tableau de bord.

## 4. Fonctionnalités

**Espace Agent**
- Listing paginé des portefeuilles · Recherche par téléphone · Création · Dépôt · Retrait

**Espace Client**
- Tableau de bord (solde temps réel + graphe revenus/dépenses)
- Transfert d'argent (validation : destinataire ≠ expéditeur)
- Factures impayées du mois (filtre par fournisseur, paiement multi-sélection)
- Historique des transactions (filtres par type et par date)

## 5. Architecture

```
src/app/
├── core/            # logique transverse (singleton)
│   ├── models/      # interfaces TypeScript (alignées sur l'API)
│   ├── services/    # WalletApiService, BillingApiService, ToastService
│   ├── state/       # SessionStore, BalanceStore (Signals)
│   ├── interceptors/# gestion globale des erreurs HTTP -> toasts
│   └── guards/      # protection des routes par rôle
├── shared/          # réutilisable
│   ├── pipes/       # xof (devise), phone (+221 77...)
│   ├── validators/  # phoneValidator, differentPhoneValidator
│   └── components/  # toast, loader, bar-chart
└── features/        # écrans
    ├── auth/        # login simulé
    ├── client/      # dashboard, transfer, bills, bills-history, transactions
    └── agent/       # wallets, wallet-create, operations
```

## 6. Routes

| Route | Description | Rôle |
|---|---|---|
| `/login` | Connexion simulée | — |
| `/dashboard` | Solde + graphe + raccourcis | Client |
| `/transfer` | Transfert d'argent | Client |
| `/bills/current` | Factures impayées du mois | Client |
| `/bills/history` | Historique des paiements | Client |
| `/transactions` | Historique des mouvements | Client |
| `/admin/wallets` | Liste paginée + recherche | Agent |
| `/admin/wallets/create` | Création de portefeuille | Agent |
| `/admin/operations` | Dépôt / Retrait | Agent |

## 7. Compétences couvertes (barème)

| Compétence | Mise en œuvre |
|---|---|
| HttpClient & RxJS | Services API typés, `map`/`reduce` sur les flux |
| Reactive Forms | Transfert, création, opérations + validateurs custom (sync) |
| Pipes Angular | `xof` (50 000 XOF), `phone` (+221 77...) |
| Gestion des erreurs | Interceptor HTTP → toasts contextuels ("Fonds insuffisants") |
| State Management | `BalanceStore` (Signal) : solde mis à jour dans le header sans rechargement |
| Standalone Components | Architecture core / shared / features |
| Guards & Interceptors | Routes protégées par rôle + interceptor global |

## 8. Build de production

```bash
npm run build   # sortie dans dist/badwallet-dashboard
```
