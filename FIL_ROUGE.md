# Fil rouge du projet GitOps checkout-platform

## Étape 1 - Préparation de l'environnement de travail

- Initialisation du repository en local
- Création du repository Github distant
- Association de la remote au dépôt local

## Étape 2 - Calcul du prix d'une commande

- Initialisation de `checkout-api` en TypeScript (exécuté avec `tsx`, géré avec `pnpm`)
- Calcul du total d'un panier, avec refus des produits inconnus et des quantités invalides
- Prix stockés en centimes pour éviter les erreurs d'arrondi

## Étape 3 - Exposition de l'API en HTTP

- `GET /healthz` : permet à Kubernetes de savoir si l'API répond
- `GET /api/products` : liste les produits
- `POST /api/quote` : calcule le total d'un panier
- Arrêt propre sur `SIGTERM`, pour terminer les requêtes en cours quand un pod est remplacé

`/healthz` indique que l'API répond, pas que ses calculs sont justes.

## Étape 4 - Configuration par environnement

- `APP_ENV`, `PAYMENT_MODE` et `PAYMENT_API_KEY` sont lues au démarrage
- L'API refuse de démarrer s'il en manque une
- `GET /api/info` : affiche l'environnement, la version et le mode de paiement
- `POST /api/orders` : simule une commande

La même image servira en dev, staging et prod : seule la configuration change.
La clé de paiement est fictive et ne sera jamais versionnée.

## Étape 5 - Construction et publication de l'image

- Image Docker de `checkout-api`, exécutée sans droits root
- GitHub Actions lance les tests à chaque pull request et à chaque push sur `dev` ou `main`
- Un tag Git (`1.0.0`) publie l'image du même numéro sur `ghrc.io`, en amd64 et arm64

La CI publie l'image, mais n'a aucuna ccès au cluster : c'est ArgoCD qui viendra lire Git.
Chaque version a son propre tag, juamais `latest`, pour qu'un retour en arrière retrouve exactement l'ancienne image.
