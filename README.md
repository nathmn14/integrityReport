# IntegrityReport — Application de signalement de fraude

Application web complète permettant aux employés de signaler des situations de fraude ou d'irrégularité de manière simple, confidentielle et rassurante.

## Stack technique

- **Frontend** : HTML5, CSS3, JavaScript Vanilla
- **Backend** : Node.js, Express.js
- **Stockage** : Fichier JSON (`data/reports.json`) + fichiers uploadés (`server/uploads/`)

## Prérequis

- [Node.js](https://nodejs.org/) version 18 ou supérieure
- npm (inclus avec Node.js)

## Installation

```bash
npm install
```

## Configuration

Copiez le fichier d'exemple et adaptez si nécessaire :

```bash
cp .env.example .env
```

Variables disponibles :

| Variable | Défaut | Description |
|----------|--------|-------------|
| `PORT` | `3000` | Port du serveur |
| `NODE_ENV` | `development` | Environnement |
| `MAX_FILE_SIZE` | `10485760` | Taille max par fichier (10 Mo) |
| `UPLOAD_DIR` | `server/uploads` | Dossier des pièces jointes |

## Lancement

```bash
npm start
```

Mode développement avec rechargement automatique :

```bash
npm run dev
```

L'application est accessible sur [http://localhost:3000](http://localhost:3000).

## Structure du projet

```
├── client/              # Frontend (HTML, CSS, JS)
├── server/              # Backend Express
│   ├── routes/          # Routes API
│   ├── controllers/     # Logique métier
│   ├── middleware/      # Upload, validation, erreurs
│   ├── services/        # Couche de stockage
│   └── uploads/         # Pièces jointes
├── data/
│   └── reports.json     # Signalements enregistrés
└── package.json
```

## API REST

| Méthode | Route | Description |
|---------|-------|-------------|
| `GET` | `/api/health` | État du serveur |
| `POST` | `/api/reports` | Créer un signalement |
| `GET` | `/api/reports` | Lister les signalements |
| `GET` | `/api/reports/:id` | Détail d'un signalement |

### Exemple — Créer un signalement

```bash
curl -X POST http://localhost:3000/api/reports \
  -F "fraudType=fraude-financiere" \
  -F "description=Description détaillée de la situation observée." \
  -F "date=2026-06-15" \
  -F "location=Bureau Paris" \
  -F "isAnonymous=true"
```

## Évolution future

La couche `storage.service.js` est conçue pour être remplacée facilement par une connexion PostgreSQL ou MySQL sans modifier les controllers ni les routes.
# integrityReport
