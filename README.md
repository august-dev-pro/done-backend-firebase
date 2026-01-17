

```md
# Done API

## Overview

Done est un backend d'application mobile construit avec **NestJS** et **MongoDB**, conçu pour connecter des clients et des runners en **Côte d'Ivoire** autour de services à la demande (nettoyage, livraison, réparations, etc.).  
Les clients publient des tâches, les runners y postulent, et les paiements se font via Mobile Money (Orange, MTN, Moov).  
L’API prend en charge plus de **1 million d’utilisateurs** grâce à une architecture **scalable**, **sécurisée** et **robuste**.

---

## ✨ Fonctionnalités principales

- Gestion des utilisateurs (clients, runners, admins) avec OTP Firebase + JWT
- Création, candidature, finalisation et annulation des tâches avec notifications en temps réel
- Traitement des paiements via Mobile Money (simulé)
- Notifications asynchrones via **BullMQ**
- Outils pour les admins : validation de profils, gestion des utilisateurs
- Architecture scalable avec **Clean Architecture**, **DDD** et index MongoDB

---

## 🧰 Stack Technique

- **Backend** : NestJS (TypeScript)
- **Database** : MongoDB (Mongoose)
- **Auth** : Firebase Auth (OTP), JWT
- **Queue** : BullMQ (Redis)
- **Notifications** : Firebase Cloud Messaging (simulé)
- **Email** : Service email simulé (extensible avec Nodemailer / SendGrid)
- **Validation** : class-validator
- **Docs API** : Swagger (OpenAPI)

---

## 🗂 Structure du Projet

src/
├── auth/ # Authentification (register, login, refresh, etc.)
├── common/ # Utilitaires partagés (décorateurs, EmailService, etc.)
├── config/ # Fichiers de configuration
├── database/ # Configuration MongoDB
├── payments/ # Module de paiement
├── queues/ # Module BullMQ pour les notifications async
├── tasks/ # Module de gestion des tâches
├── users/ # Module de gestion des utilisateurs
└── main.ts # Point d’entrée de l’app



---

## ⚙️ Installation

### Prérequis

- Node.js **v18+**
- MongoDB (local ou Docker)
- Redis (local ou Docker)
- Projet Firebase pour OTP

### Étapes

1. **Cloner le repo** :
   ```bash
   git clone git@github.com:ivoitagence/done-backend.git
   cd done-backend
````

2. **Installer les dépendances** :

   ```bash
   npm install
   ```

3. **Configurer les variables d’environnement** :

   ```bash
   cp .env.example .env
   ```

   Modifier le fichier `.env` :

   ```env
   PORT=3000
   MONGODB_URI=mongodb://localhost/done
   JWT_SECRET=your-secret-key
   JWT_EXPIRES_IN=1h
   FIREBASE_PROJECT_ID=your-firebase-project-id
   FIREBASE_PRIVATE_KEY=your-firebase-private-key
   FIREBASE_CLIENT_EMAIL=your-firebase-client-email
   REDIS_HOST=localhost
   REDIS_PORT=6379
   ```

4. **Démarrer MongoDB et Redis (via Docker)** :

   ```bash
   docker run -d -p 27017:27017 --name mongodb mongo
   docker run -d -p 6379:6379 --name redis redis
   ```

5. **Lancer l’application** :

   ```bash
   npm run start:dev
   ```

6. **Accéder à l’API** :
   - API : http://localhost:3000
   - Swagger : http://localhost:3000/api

---

## 📡 Points d’API

### Authentification (`/auth`)

- `POST /auth/register` : Inscription
- `POST /auth/login` : Connexion via OTP Firebase
- `POST /auth/refresh` : Rafraîchissement du token
- `GET /auth/me` : Infos de l'utilisateur connecté
- `POST /auth/forgot-password` : Demande de réinitialisation de mot de passe
- `POST /auth/validate-profile` : Validation de profil runner (admin)

### Tâches (`/tasks`)

- `POST /tasks` : Créer une tâche (client)
- `GET /tasks` : Récupérer ses tâches (client)
- `GET /tasks/available` : Voir les tâches disponibles (runner)
- `GET /tasks/:id` : Détails d’une tâche
- `PATCH /tasks/:id` : Modifier une tâche (client)
- `DELETE /tasks/:id` : Supprimer une tâche (client)
- `POST /tasks/:id/apply` : Postuler à une tâche (runner)

### Paiements (`/payments`)

- `POST /payments` : Créer un paiement (client)

---

## 🔐 Authentification

- Inscription/connexion via OTP Firebase
- JWT nécessaire pour accéder aux routes protégées :
  ```http
  Authorization: Bearer <token>
  ```

---

## 🏛 Architecture

- **Clean Architecture + DDD**
  - Séparation des responsabilités (domain, infra, app, présentation)
- **MongoDB Indexes** : Optimisation sur `phoneNumber`, `role`, `clientId`, `taskId`, etc.
- **BullMQ** : Notifications asynchrones (tâches, paiements, validation)
- **Gestion d’erreurs** : `try-catch`, logs, exceptions HTTP

---

## 🧪 Développement

### Scripts

- Lancer en dev : `npm run start:dev`
- Build : `npm run build`
- Tests (à venir) : `npm run test`

### Standards de code

- TypeScript strict
- Clean Architecture
- Documentation via Swagger
- Gestion centralisée des erreurs
- Utilisation de `Logger` pour le debug

---

## 👥 Équipe

- **Backend Lead** : Jean Anselme
- **Frontend** : [À définir]
- **QA** : [À définir]

---

## 🤝 Contribuer

1. Créer une branche :

   ```bash
   git checkout -b feature/ma-feature
   ```

2. Commiter :

   ```bash
   git commit -m "Ajout de ma feature"
   ```

3. Pousser et créer une PR :
   ```bash
   git push origin feature/ma-feature
   ```

---

## 📝 Licence

MIT License
