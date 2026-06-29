#!/usr/bin/env bash
set -e
git init -q
git config user.name "Etudiant ISM"
git config user.email "etudiant@ism.sn"
git checkout -q -b main

commit() { git commit -q -m "$1"; }
feature() {
  local name="$1"; local msg="$2"; shift 2
  git checkout -q develop
  git checkout -q -b "feature/$name"
  git add "$@"
  commit "$msg"
  git checkout -q develop
  git merge -q --no-ff "feature/$name" -m "Merge feature/$name dans develop"
}

git add \
  package.json angular.json tsconfig.json tsconfig.app.json proxy.conf.json \
  .gitignore README.md RAPPORT.md git-setup.sh \
  src/index.html src/main.ts src/styles.css \
  src/app/app.component.ts src/app/app.config.ts src/app/app.routes.ts \
  src/app/core src/app/shared
commit "chore: socle Angular (config, core, shared, shell, routing)"

git checkout -q -b develop

feature "auth-login" \
  "feat(auth): login simule (choix du role, recuperation du wallet client)" \
  src/app/features/auth/login.component.ts

feature "agent-wallet-management" \
  "feat(agent): listing pagine, recherche et creation de portefeuilles" \
  src/app/features/agent/wallets.component.ts \
  src/app/features/agent/wallet-create.component.ts

feature "agent-operations" \
  "feat(agent): depot et retrait (operations de guichet)" \
  src/app/features/agent/operations.component.ts

feature "client-dashboard" \
  "feat(client): tableau de bord (solde temps reel + graphe revenus/depenses)" \
  src/app/features/client/dashboard.component.ts

feature "client-transfer" \
  "feat(client): transfert d'argent avec validateurs reactifs" \
  src/app/features/client/transfer.component.ts

feature "client-billing" \
  "feat(client): factures impayees, paiement multi-selection et historique" \
  src/app/features/client/bills.component.ts \
  src/app/features/client/bills-history.component.ts

feature "client-transactions" \
  "feat(client): historique des transactions avec filtres type/date" \
  src/app/features/client/transactions.component.ts

git checkout -q main
git merge -q --no-ff develop -m "Release v1.0.0 : integration de develop"
git tag -a v1.0.0 -m "BadWallet Web Dashboard v1.0.0"
git checkout -q develop

echo "===== GitFlow construit ====="
git --no-pager branch
echo ""
git --no-pager log --graph --oneline --all | head -16
