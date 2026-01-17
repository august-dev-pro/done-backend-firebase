# Journal des modifications

Toutes les modifications notables apportées au projet **Done API** seront documentées dans ce fichier.  
Le format est basé sur [Keep a Changelog](https://keepachangelog.com/fr/1.0.0/), et ce projet adhère à la [gestion sémantique de version](https://semver.org/lang/fr/).

## [1.0.0] - 2025-04-15

### Ajouté

- Mise en place initiale du projet avec NestJS, MongoDB et Redis.

#### Module Auth :

- Inscription et connexion des utilisateurs avec l'authentification OTP de Firebase et JWT.
- Prise en charge des jetons de rafraîchissement (refresh tokens) avec stockage dans MongoDB.
- Point d'API `/auth/me` pour récupérer les informations de l'utilisateur connecté.
- Point d'API `/auth/forgot-password` pour demander une réinitialisation de mot de passe (simulé).
- Point d'API `/auth/validate-profile` pour permettre aux admins de valider les profils des runners.

#### Module Users :

- Opérations CRUD pour les utilisateurs (clients, runners, admins).
- Index MongoDB sur `phoneNumber` et `role`.
- Méthode `findAdmins` pour récupérer tous les admins pour les notifications.

#### Module Tasks :

- Création, récupération, mise à jour et suppression des tâches.
- Point d'API `/tasks/:id/apply` pour permettre aux runners de postuler à une tâche.
- Index MongoDB sur `clientId`, `status` et `runnerId`.
- Notifications pour la création, la candidature, l'achèvement et l'annulation des tâches via BullMQ.

#### Module Payments :

- Création de paiements avec Mobile Money (simulé).
- Index MongoDB sur `taskId`, `clientId` et `runnerId`.
- Notifications pour le succès/échec des paiements via BullMQ.

#### Module Queues :

- Configuration de BullMQ pour les notifications asynchrones.
- Priorisation des tâches (ex. : priorité 1 pour les événements critiques).
- Mécanisme de réessai avec backoff exponentiel (`attempts: 3`, `delay: 1000`).
- Alertes aux admins via email (simulé) en cas d'échec répété des notifications.

#### Utilitaires communs :

- Décorateur `@CurrentUser()` pour injecter l'utilisateur authentifié.
- Service `EmailService` pour envoyer des alertes aux admins (simulé).

- Index MongoDB pour optimiser les performances dans tous les modules.
- Documentation API Swagger disponible à l'adresse `/api`.

### Modifié

- Refactorisation de `queues.module.ts` pour corriger une erreur TypeScript en supprimant les propriétés invalides `settings` et `priorityRange`.
- Mise à jour de `defaultJobOptions` dans `BullModule.registerQueue` pour utiliser les bonnes propriétés de `JobOptions` (`attempts`, `backoff`).
- Amélioration du système d'alertes aux admins pour rechercher dynamiquement les utilisateurs avec `role: 'admin'` et envoyer les emails via `EmailService`.

### Corrigé

- Erreurs TypeScript dans `queues.module.ts` liées à `settings` et `priorityRange`.
- Gestion cohérente des erreurs avec `try-catch` dans tous les services.
- Correction des incohérences de type entre `User` et `UserResponseDto` dans divers modules.

---

## [Non publié]

### Planifié

- Ajouter des tests unitaires et E2E pour tous les modules.
- Intégrer un vrai service SMTP pour `EmailService` (par exemple, SendGrid).
- Implémenter Bull Board pour le monitoring des files d’attente.
- Ajouter des notifications pour d'autres événements (ex. : échec de paiement, expiration d'un jeton de rafraîchissement).
