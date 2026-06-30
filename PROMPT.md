# Prompt

Tu es un UX/UI Designer senior, un développeur Frontend expert et un développeur Backend Node.js expérimenté.

Conçois une application web complète de dénonciation de fraude destinée aux employés d'une entreprise.

L'objectif n'est pas de créer une ambiance de surveillance ou de peur, mais plutôt de donner aux employés le sentiment qu'ils accomplissent un acte citoyen et protègent l'avenir de leur entreprise, de leurs collègues, de leurs familles et des générations futures.

L'application doit inspirer :

* confiance ;
* sécurité ;
* confidentialité ;
* simplicité ;
* engagement citoyen ;
* responsabilité collective.

L'utilisateur doit ressentir qu'il contribue à quelque chose de plus grand que lui.

Le message implicite est :

> **"Chaque signalement protège notre entreprise, nos emplois et les générations futures."**

L'interface doit être adaptée à tous les âges, notamment aux personnes peu à l'aise avec l'informatique et aux employés plus âgés.

---

# Stack technique

L'application doit être développée avec une architecture simple et facile à maintenir.

## Frontend

Utiliser uniquement :

* HTML5
* CSS3
* JavaScript Vanilla

Aucun framework (React, Vue, Angular, Bootstrap, Tailwind, etc.).

Le code doit être :

* responsive ;
* moderne ;
* léger ;
* rapide ;
* accessible ;
* bien organisé ;
* facilement maintenable.

## Backend

Créer un backend simple avec :

* Node.js
* Express.js

Le backend doit être volontairement minimaliste, clair et bien structuré afin de servir de base solide pour une évolution future.

### Structure du projet

```
project/
│
├── client/
│   ├── index.html
│   ├── css/
│   │   └── style.css
│   ├── js/
│   │   ├── main.js
│   │   ├── form.js
│   │   └── api.js
│   └── assets/
│
├── server/
│   ├── server.js
│   ├── routes/
│   │   └── reports.routes.js
│   ├── controllers/
│   │   └── reports.controller.js
│   ├── middleware/
│   │   ├── upload.middleware.js
│   │   ├── validate.middleware.js
│   │   └── error.middleware.js
│   ├── services/
│   │   └── storage.service.js
│   ├── uploads/
│   └── config/
│       └── index.js
│
├── data/
│   └── reports.json
│
├── package.json
└── README.md
```

### Responsabilités du backend

Le backend devra :

* recevoir les signalements via une API REST ;
* gérer l'envoi des données depuis le frontend ;
* accepter l'envoi de pièces jointes (images, PDF, vidéos) ;
* valider les données côté serveur ;
* retourner des réponses JSON claires et cohérentes ;
* être facilement connectable plus tard à une base de données (PostgreSQL ou MySQL) ;
* être sécurisé contre les erreurs courantes (validation des entrées, limitation de la taille des fichiers, gestion des erreurs).

Pour cette première version, il n'est pas nécessaire d'intégrer une base de données. Les données peuvent être stockées temporairement en mémoire ou dans un fichier JSON (`data/reports.json`) afin de garder le projet simple.

### API REST

#### Endpoints

| Méthode | Route | Description |
|---------|-------|-------------|
| `POST` | `/api/reports` | Créer un nouveau signalement (multipart/form-data) |
| `GET` | `/api/reports` | Lister les signalements (usage interne / debug uniquement) |
| `GET` | `/api/reports/:id` | Récupérer un signalement par son identifiant |
| `GET` | `/api/health` | Vérifier que le serveur fonctionne |

#### Corps de la requête — `POST /api/reports`

Envoi en `multipart/form-data` pour supporter les pièces jointes :

| Champ | Type | Obligatoire | Description |
|-------|------|-------------|-------------|
| `fraudType` | string | oui | Type de fraude signalée |
| `description` | string | oui | Description détaillée (min. 20 caractères) |
| `date` | string (ISO 8601) | oui | Date de l'incident |
| `location` | string | oui | Lieu de l'incident |
| `personsInvolved` | string | non | Personnes concernées |
| `isAnonymous` | boolean | oui | `true` ou `false` |
| `attachments` | File[] | non | Pièces jointes (max 5 fichiers) |

#### Réponse succès — `201 Created`

```json
{
  "success": true,
  "message": "Votre signalement a été enregistré avec succès.",
  "data": {
    "id": "uuid-v4",
    "reference": "SIG-2026-00042",
    "createdAt": "2026-06-27T14:30:00.000Z"
  }
}
```

#### Réponse erreur — `400 Bad Request`

```json
{
  "success": false,
  "message": "Les données soumises sont invalides.",
  "errors": [
    { "field": "description", "message": "La description doit contenir au moins 20 caractères." }
  ]
}
```

#### Réponse erreur — `413 Payload Too Large`

```json
{
  "success": false,
  "message": "Un ou plusieurs fichiers dépassent la taille maximale autorisée (10 Mo)."
}
```

### Modèle de données

Chaque signalement stocké doit respecter ce schéma :

```json
{
  "id": "uuid-v4",
  "reference": "SIG-2026-00042",
  "fraudType": "string",
  "description": "string",
  "date": "2026-06-15",
  "location": "string",
  "personsInvolved": "string | null",
  "isAnonymous": true,
  "attachments": [
    {
      "originalName": "preuve.pdf",
      "filename": "uuid-preuve.pdf",
      "mimetype": "application/pdf",
      "size": 204800
    }
  ],
  "status": "pending",
  "createdAt": "2026-06-27T14:30:00.000Z",
  "updatedAt": "2026-06-27T14:30:00.000Z"
}
```

Prévoir une couche `storage.service.js` abstraite pour faciliter le remplacement ultérieur du stockage JSON par PostgreSQL ou MySQL.

### Gestion des pièces jointes

* Utiliser **Multer** pour le traitement des fichiers uploadés.
* Types MIME autorisés : `image/jpeg`, `image/png`, `image/webp`, `application/pdf`, `video/mp4`, `video/webm`.
* Taille maximale par fichier : **10 Mo**.
* Nombre maximal de fichiers par signalement : **5**.
* Stocker les fichiers dans `server/uploads/` avec un nom unique (UUID + extension).
* Ne jamais exposer le chemin physique des fichiers dans les réponses API.

### Validation côté serveur

Valider systématiquement :

* présence et format de chaque champ obligatoire ;
* longueur minimale de la description (20 caractères) ;
* format de date valide et non future ;
* type MIME et taille de chaque pièce jointe ;
* conversion correcte de `isAnonymous` (string `"true"`/`"false"` → boolean).

Retourner des messages d'erreur en français, clairs et exploitables par le frontend.

### Sécurité et robustesse

* Configurer **CORS** pour autoriser uniquement l'origine du client en développement (`http://localhost:3000` ou port configuré).
* Ajouter **Helmet** pour les en-têtes HTTP de sécurité.
* Limiter la taille globale du corps des requêtes (`express.json` + limite Multer).
* Implémenter un **middleware de gestion d'erreurs centralisé** (`error.middleware.js`) qui capture toutes les exceptions et retourne du JSON structuré.
* Sanitiser les entrées texte (supprimer les balises HTML, trim des espaces).
* Ne jamais logger en clair des données sensibles dans la console.
* Prévoir un fichier `.env.example` avec `PORT`, `NODE_ENV`, `MAX_FILE_SIZE`, `UPLOAD_DIR`.

### Intégration frontend ↔ backend

Le frontend doit :

* envoyer le formulaire via `fetch()` en `multipart/form-data` (objet `FormData`) ;
* afficher un état de chargement pendant l'envoi (bouton désactivé, indicateur visuel) ;
* gérer les réponses succès et erreur de manière conviviale ;
* afficher les messages d'erreur de validation champ par champ ;
* rediriger vers la page de confirmation uniquement en cas de succès (`201`).

Créer un module `client/js/api.js` dédié aux appels réseau, séparé de la logique UI.

### Démarrage et scripts

Le `package.json` doit inclure :

```json
{
  "scripts": {
    "start": "node server/server.js",
    "dev": "node --watch server/server.js"
  },
  "dependencies": {
    "express": "^4.x",
    "multer": "^1.x",
    "cors": "^2.x",
    "helmet": "^7.x",
    "uuid": "^9.x"
  }
}
```

Le serveur Express doit :

* servir les fichiers statiques du dossier `client/` ;
* monter les routes API sous `/api` ;
* écouter sur le port défini dans la configuration (défaut : `3000`).

Le `README.md` doit expliquer comment installer (`npm install`), lancer (`npm start`) et tester l'application.

---

# Style graphique

Le design doit être inspiré des meilleures interfaces modernes (Apple, Stripe, Linear, Notion, Microsoft Fluent, GOV.UK) tout en restant extrêmement simple.

Palette :

* blanc ;
* bleu profond ;
* vert confiance ;
* gris très clair.

Éviter :

* rouge agressif ;
* noir dominant ;
* surcharge visuelle ;
* effets futuristes.

Utiliser :

* beaucoup d'espace blanc ;
* coins légèrement arrondis ;
* ombres douces ;
* animations discrètes ;
* transitions fluides ;
* icônes minimalistes ;
* typographie claire.

Le site doit paraître rassurant dès la première seconde.

---

# Expérience utilisateur

La navigation doit être intuitive.

Une personne de 60 ans doit comprendre immédiatement comment effectuer un signalement.

Limiter les choix affichés.

Les boutons doivent être grands.

Les textes doivent être lisibles.

Le parcours utilisateur doit demander le minimum d'effort cognitif.

---

# Structure souhaitée

### 1. Page d'accueil

Grand message inspirant.

> Ensemble, protégeons notre entreprise.

Sous-titre :

> Chaque signalement contribue à préserver nos emplois, nos valeurs et l'avenir des générations futures.

Illustration moderne représentant :

* protection ;
* collaboration ;
* intégrité ;
* confiance.

Deux boutons principaux :

* Faire un signalement ;
* En savoir plus.

---

### 2. Pourquoi signaler ?

Présenter plusieurs cartes illustrant les bénéfices :

* Préserver les emplois ;
* Renforcer la confiance ;
* Lutter contre la fraude ;
* Construire un avenir durable.

Chaque carte doit comporter une icône simple et un court texte explicatif.

---

### 3. Comment ça fonctionne ?

Présenter le processus en trois étapes :

1. Vous décrivez la situation.
2. Votre signalement est transmis de manière sécurisée (et peut être anonyme si cette fonctionnalité est prévue).
3. Les équipes compétentes analysent votre dossier.

Utiliser une frise avec des icônes.

---

### 4. Formulaire de signalement

Le formulaire doit être simple, rassurant et guider l'utilisateur.

Champs :

* Type de fraude ;
* Description ;
* Date ;
* Lieu ;
* Personnes concernées (optionnel) ;
* Pièces jointes ;
* Souhaitez-vous rester anonyme ? (si applicable).

Prévoir une barre de progression et une validation côté client.

Lors de la soumission, le formulaire doit appeler `POST /api/reports` et gérer les états : chargement, succès, erreur.

---

### 5. Confirmation

Après l'envoi réussi :

Illustration positive.

Message :

> Merci.

> Votre geste contribue à protéger notre entreprise, vos collègues et les générations futures.

Afficher le numéro de référence du signalement (ex. : `SIG-2026-00042`).

Ajouter une légère animation de confirmation.

---

# Animations

Utiliser uniquement CSS et JavaScript.

Prévoir des animations discrètes :

* fade-in ;
* slide-in ;
* hover élégants ;
* transitions fluides ;
* micro-interactions.

Éviter les effets excessifs.

---

# Responsive

L'application doit être optimisée pour :

* smartphone ;
* tablette ;
* ordinateur.

Adopter une approche **mobile-first**.

---

# Accessibilité

Respecter les bonnes pratiques :

* contrastes élevés ;
* taille de police suffisante ;
* navigation au clavier ;
* labels accessibles ;
* boutons larges ;
* focus visible ;
* messages d'erreur associés aux champs via `aria-describedby` ;
* annonces pour les lecteurs d'écran lors de la soumission du formulaire (`aria-live`).

---

# Qualité du code

Le code doit être :

* propre ;
* modulaire ;
* commenté lorsque nécessaire ;
* facilement extensible.

Séparer clairement les responsabilités :

**Frontend :**

* `client/index.html` — structure sémantique ;
* `client/css/style.css` — styles et animations ;
* `client/js/main.js` — navigation et interactions générales ;
* `client/js/form.js` — logique du formulaire et validation client ;
* `client/js/api.js` — appels à l'API backend.

**Backend :**

* `server/server.js` — point d'entrée, configuration Express ;
* `server/routes/` — définition des routes ;
* `server/controllers/` — logique métier ;
* `server/middleware/` — upload, validation, gestion d'erreurs ;
* `server/services/` — couche d'accès aux données (JSON, puis BDD) ;
* `server/config/` — variables de configuration centralisées.

---

# Bonus

Ajouter subtilement des éléments qui renforcent l'engagement :

* citations inspirantes ;
* statistiques illustratives (ex. : « Un signalement peut éviter des pertes importantes. ») ;
* icônes évoquant la solidarité, la protection et la transparence ;
* messages encourageants pendant le remplissage du formulaire.

Le résultat final doit donner l'impression d'utiliser une plateforme institutionnelle moderne, professionnelle, chaleureuse et crédible. L'expérience utilisateur doit inspirer confiance sans jamais être intimidante. L'employé doit quitter l'application avec le sentiment d'avoir accompli un acte utile pour sa communauté, son entreprise et les générations futures. Le code produit doit être complet, directement exécutable (`npm install` puis `npm start`), bien structuré et prêt à servir de base pour un projet de production.
