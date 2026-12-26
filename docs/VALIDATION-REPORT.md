# Tri9UNI — Rapport de validation

## 1. Fonctionnalités implémentées

### Application mobile
- Inscription et connexion des utilisateurs.
- Gestion de session avec AsyncStorage.
- Recherche de trajets.
- Publication et gestion des trajets.
- Réservation et annulation.
- Restauration des places après annulation.
- Modification du profil utilisateur.
- Consultation des avis reçus.
- Système de notation des trajets terminés.

### Backend
- API REST développée avec Node.js et Express.
- Authentification JWT.
- Contrôleurs pour les utilisateurs, trajets, réservations, profils et avis.
- Validation des données.
- Connexion aux trois bases de données.
- Endpoint de santé `/api/health`.

## 2. Infrastructure et bases de données

### PostgreSQL
- Base relationnelle opérationnelle.
- Tables users, trips et bookings.
- Compte applicatif `app_runtime`.
- Réplication primaire/standby en streaming vérifiée.

### MongoDB
- Replica set `rs0` composé de trois membres.
- Un membre primaire et deux membres secondaires vérifiés.
- Collections profiles et reviews présentes.
- Compte applicatif `app_mongo` créé et authentification du compte testée.
- Authentification globale des membres et autorisation à finaliser.

### Neo4j
- Base de données opérationnelle.
- Connexion depuis le backend vérifiée.
- Relations `CONNECTED_TO` utilisées pour la recherche de chemins.
- Compte applicatif à privilèges limités à mettre en place.

## 3. Tests fonctionnels réalisés

Les parcours suivants ont été testés :
- Inscription et connexion.
- Persistance de session.
- Recherche de trajets.
- Publication de trajets.
- Réservation avec un second compte.
- Annulation d'une réservation.
- Restitution des places disponibles.
- Modification et persistance du profil.
- Connexion du backend à MongoDB et Neo4j après correction de l'URI MongoDB.

## 4. Tests techniques

- Vérification de la configuration Docker Compose.
- Vérification du démarrage des conteneurs.
- Vérification de la réplication PostgreSQL.
- Vérification de l'état du replica set MongoDB.
- Vérification de la connectivité Neo4j.
- Vérification syntaxique JavaScript du backend précédemment effectuée.

Ces vérifications ne constituent pas une validation complète de sécurité ou de performance.

## 5. Travaux restant à réaliser

### Sécurité
- Activer l'authentification MongoDB sur les trois membres du replica set.
- Finaliser les privilèges minimaux des comptes applicatifs.
- Remplacer le compte administrateur Neo4j utilisé par l'API.
- Renouveler les secrets qui ont été exposés.
- Vérifier l'exclusion de tous les fichiers sensibles de Git.

### Résilience
- Effectuer un test de failover PostgreSQL.
- Effectuer un test de failover MongoDB.
- Tester la sauvegarde et la restauration Neo4j.
- Vérifier les procédures de récupération.

### Application
- Tester l'interface sur plusieurs tailles d'écran.
- Vérifier complètement le mode sombre.
- Tester les avis et les notes de bout en bout.
- Compléter les tests des itinéraires avec escales.

### Livrables
- Finaliser la documentation technique.
- Finaliser le guide utilisateur.
- Préparer les slides de présentation.
- Vérifier les livrables GitHub.

## 6. Conclusion

Tri9UNI dispose d'une application mobile, d'un backend REST et d'une infrastructure multi-bases de données fonctionnelle.

Les principales fonctionnalités de covoiturage ont été testées. La réplication PostgreSQL, le replica set MongoDB et les connexions aux bases ont également fait l'objet de vérifications.

Le projet reste à finaliser sur certains aspects de sécurité, de résilience, de tests complémentaires et de documentation avant une mise en production.