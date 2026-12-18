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

## Étape 6 - Description des trois environnements

- `deploy/base` : Deployment et Service communs
- `deploy/overlays` : uniquement ce qui change en dev, staging et prod (namespace, réplicas, version, configuration)
- Vérification du rendu avec `kubectl kustomize deploy/overlays/prod`

### Prise de décision - Kustomize VS Helm

Les environnements ne diffèrent que par quelques valeurs. Les manifests restent du YAML lisible.

---

Le secret de paiement est référencé par son nom, mais sa valeur n'est jamais dans Git.

Rendu de prod (`kubectl kustomize deploy/overlays/prod`) :

```yaml
apiVersion: v1
data:
  APP_ENV: prod
  PAYMENT_MODE: live
kind: ConfigMap
metadata:
  name: checkout-api-config-7t92679f74
  namespace: checkout-prod
---
apiVersion: v1
kind: Service
metadata:
  name: checkout-api
  namespace: checkout-prod
spec:
  ports:
    - port: 80
      targetPort: 3000
  selector:
    app: checkout-api
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: checkout-api
  namespace: checkout-prod
spec:
  replicas: 4
  selector:
    matchLabels:
      app: checkout-api
  template:
    metadata:
      labels:
        app: checkout-api
    spec:
      containers:
        - env:
            - name: PAYMENT_API_KEY
              valueFrom:
                secretKeyRef:
                  key: api-key
                  name: checkout-payment
          envFrom:
            - configMapRef:
                name: checkout-api-config-7t92679f74
          image: ghcr.io/gauthierwebdev/checkout-api:1.0.0
          livenessProbe:
            httpGet:
              path: /healthz
              port: 3000
            initialDelaySeconds: 10
          name: checkout-api
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet:
              path: /healthz
              port: 3000
          resources:
            limits:
              memory: 192Mi
            requests:
              cpu: 25m
              memory: 64Mi
```
