# RUNTRACK 6 — Node.js + Custom Diagnostic

**Date :** 18 mars 2026  
**Contexte :** La Plateforme, Phase 03, apprentissage Docker  
**Objectif :** Créer une application Node.js containerisée + image personnalisée avec diagnostic technique

---

## Exercice

Développer une application Node.js avec Express, créer un Dockerfile optimisé, et produire une "image de votre cru" démontrant une utilisation avancée.

---

## Partie 1 : Application Node.js standard

### Fichiers créés

**package.json**
```json
{
  "name": "runtrack6-app",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js"
  },
  "dependencies": {
    "express": "^4.18.2"
  }
}
```

**server.js**
```javascript
const express = require('express');
const app = express();
const PORT = 3000;

app.get('/', (req, res) => {
  res.send('<h1>Hello from RUNTRACK 6!</h1><p>Node.js + Express in Docker</p>');
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
```

Application Express minimaliste affichant un message.

---

**Dockerfile**
```dockerfile
FROM node:20-slim
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodeapp
WORKDIR /app
COPY package.json ./
RUN npm install
ENV NODE_ENV=production
COPY server.js ./
USER nodeapp
EXPOSE 3000
CMD ["npm", "start"]
```

**Optimisations du Dockerfile :**

1. **Ordre des layers** — `package.json` copié avant `server.js` pour optimiser le cache Docker (si `server.js` change, npm install n'est pas refait)
2. **User dédié** — Création d'un user non-root (`nodeapp`) pour la sécurité
3. **Image slim** — `node:20-slim` réduit la taille de l'image (~200MB vs ~1GB pour l'image complète)
4. **Production mode** — `ENV NODE_ENV=production` désactive les dépendances de dev

---

### Étapes réalisées

**1. Build image**
```bash
docker build -t runtrack6-myapp:v1 .
```

**Capture :** [01-build-nodejs-image.png](images/01-build-nodejs-image.png)

---

**2. Run container**
```bash
docker run --rm -d -p 3000:3000 --name app-test runtrack6-myapp:v1
```

**Captures :**
- [02-run-nodejs-terminal.png](images/02-run-nodejs-terminal.png) — Terminal
- [03-nodejs-browser.png](images/03-nodejs-browser.png) — Navigateur

**Résultat :** Application accessible sur http://localhost:3000

---

## Partie 2 : Image personnalisée — Technical Diagnostic

### Pourquoi ce diagnostic ?

**Contexte production réel :**

Dans un environnement DevOps/SRE, chaque container en production expose généralement un endpoint `/health` ou `/metrics` pour :
- **Monitoring automatisé** — Prometheus, Grafana, Datadog collectent ces métriques
- **Orchestration** — Kubernetes utilise ces endpoints pour les readiness/liveness probes
- **Debugging** — Diagnostiquer rapidement les problèmes de ressources (mémoire, CPU)
- **Observabilité** — Comprendre l'état du container sans SSH

**Objectif pédagogique :**

Ce diagnostic démontre :
1. Utilisation des APIs système Node.js (`os`, `process`)
2. Compréhension de l'isolation des containers (hostname unique, PID 1)
3. Introspection runtime (mémoire, uptime, plateforme)
4. Pattern professionnel applicable en production

**Outil de diagnostic réel.**

---

### Fichiers créés

**server-custom.js**

Application Express affichant en temps réel :
- Hostname du container (isolation réseau)
- Version Node.js et plateforme
- Process ID (toujours 1 dans un container)
- Uptime du processus
- Métriques mémoire (RSS, Heap)
- CPUs visibles depuis le container
- Mémoire totale/libre du système
- User-Agent de la requête
- Timestamp de la requête

**Design minimaliste noir/blanc** inspiré des terminaux et dashboards DevOps professionnels.

---

**Dockerfile-custom**
```dockerfile
FROM node:20-slim
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 nodeapp
WORKDIR /app
COPY package.json ./
RUN npm install
ENV NODE_ENV=production
COPY server-custom.js ./
USER nodeapp
EXPOSE 3000
CMD ["node", "server-custom.js"]
```

Identique au premier Dockerfile, seul le fichier JS change.

---

### Étapes réalisées

**1. Build image custom**
```bash
docker build -f Dockerfile-custom -t runtrack6-custom:v1 .
```

**Capture :** [04-build-custom-image.png](images/04-build-custom-image.png)

---

**2. Run container custom**
```bash
docker run --rm -d -p 3001:3000 --name app-custom runtrack6-custom:v1
```

**Captures :**
- [05-run-custom-terminal.png](images/05-run-custom-terminal.png) — Terminal
- [06-custom-diagnostic-browser.png](images/06-custom-diagnostic-browser.png) — Diagnostic complet

**Résultat :** Dashboard technique accessible sur http://localhost:3001

---

## Informations techniques révélées par le diagnostic

**Process ID = 1**
- Le processus Node.js a le PID 1 dans le container
- Premier processus lancé, responsable de gérer les signaux système
- Différent d'une machine classique où init/systemd a le PID 1

**Container hostname = hash aléatoire**
- Chaque container a un hostname unique généré par Docker
- Utilisé pour l'isolation réseau et l'identification
- Exemple : `ac346a60f64a`

**Platform = linux / x64**
- Le container tourne sous Linux même si le host est macOS
- OrbStack virtualise un environnement Linux complet

**16 cores visibles**
- Le container voit tous les CPUs du host par défaut
- Possibilité de limiter avec `--cpus` au run

**Mémoire = 15.67 GB**
- Allocation OrbStack pour les containers
- Possibilité de limiter avec `--memory` au run

---

## Commandes essentielles

**Build image avec préfixe runtrack :**
```bash
docker build -t runtrack6-myapp:v1 .
```

**Build avec Dockerfile spécifique :**
```bash
docker build -f Dockerfile-custom -t runtrack6-custom:v1 .
```

**Run sur ports différents :**
```bash
docker run --rm -d -p 3000:3000 --name app-test runtrack6-myapp:v1
docker run --rm -d -p 3001:3000 --name app-custom runtrack6-custom:v1
```

**Stop containers :**
```bash
docker stop app-test app-custom
```

---

## Concepts appris

**1. Dockerfile best practices**
- Ordre des layers pour optimiser le cache Docker
- Création user non-root pour la sécurité
- Image slim vs image complète (taille)
- Variables d'environnement (`ENV`)

**2. Node.js APIs système**
- Module `os` — Informations système (hostname, CPUs, mémoire)
- Module `process` — Informations processus (PID, version, uptime, mémoire)
- Introspection runtime en production

**3. Container isolation**
- Chaque container = environnement isolé
- Hostname unique par container
- Process ID 1 pour le processus principal
- Ressources (CPU/RAM) visibles mais limitables

**4. Pattern DevOps**
- Endpoints de diagnostic en production
- Health checks pour orchestration (Kubernetes)
- Observabilité et debugging sans SSH
- Monitoring automatisé (Prometheus, Grafana)

**5. Multi-stage mental model**
- Même Dockerfile, fichiers JS différents
- Flag `-f` pour spécifier Dockerfile alternatif
- Deux images indépendantes depuis le même projet

---

## Résultat final

✅ Application Node.js/Express créée  
✅ Dockerfile optimisé (cache layers, user non-root, slim image)  
✅ Image `runtrack6-myapp:v1` buildée et testée  
✅ Image custom `runtrack6-custom:v1` avec diagnostic technique  
✅ Dashboard DevOps fonctionnel exposant métriques système  
✅ Compréhension isolation containers (PID 1, hostname, ressources)  
✅ Pattern production appliqué (health checks, observabilité)

---

**Repo GitHub :** https://github.com/stephane-nawrat-lpltfrm/docker-runtrack6
