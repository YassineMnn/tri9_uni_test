# Fiche technique et validation

Expo et React Navigation utilisent Context API pour la session. AsyncStorage conserve le jeton, les recherches et les favoris du compte. L’API Express est le seul accès applicatif aux trois bases. JWT signé et limité à deux heures, bcrypt, limitation des tentatives de connexion. Les secrets sont générés à la première installation.

| Base | Fonction et permissions | Disponibilité |
| --- | --- | --- |
| PostgreSQL | Identifiants de référence, trajets et réservations. app_runtime peut lire, insérer et modifier. Retrait logique, aucun droit de suppression de table. | Standby en lecture avec réplication WAL. Pas de promotion automatique. |
| MongoDB | Profils et avis, compte app_mongo limité à campusride avec readWrite. Clé interne partagée. | Trois membres rs0 sur le même PC. Une panne du PC interrompt les trois membres. |
| Neo4j | Compte app_graph distinct. L’édition Community ne garantit pas un rôle restreint. Graphe reconstruit depuis SQL lors des recherches et après les écritures de trajets et réservations. | Un nœud. Projection destinée à un petit jeu de données. |

Les liens CONNECTED_TO suivent les trajets futurs ouverts. DRIVES_FROM relie un conducteur au départ, RODE_WITH relie un passager au conducteur après le départ. Le graphe est actualisé avant le calcul. La recherche parcourt jusqu’à 25 chemins et 100 offres par tronçon. Les recommandations supposent un trajet antérieur confirmé. Les dates de recherche utilisent Africa/Casablanca.

## Contrôles

Les 19 tests locaux de règles couvrent dates, sièges, prix, villes et formes d’entrée. Les sources JavaScript et JSX ont été analysées et le YAML chargé. Le lancement Docker, Expo, le chronométrage, la réplication et les tests de bout en bout restent à vérifier sur cette livraison. Les essais de l’ancienne instance ne valident pas ce ZIP.

Depuis la racine, après démarrage, sur les bases de démonstration uniquement. Le test live ajoute trois comptes et deux trajets ensuite retirés. Il contrôle le login, les profils, les filtres, une escale, deux demandes de dernière place simultanées, le refus des avis anticipés et la restitution de la place.

```powershell
node --test backend/test/rules.test.js
node backend/test/live.cjs
docker compose exec postgres psql -U db_owner -d campusride -c "SELECT state FROM pg_stat_replication"
docker compose exec postgres-standby psql -U db_owner -d campusride -c "SELECT pg_is_in_recovery()"
docker compose exec postgres psql -U db_owner -d campusride -c "SELECT rolsuper,has_schema_privilege('app_runtime','public','CREATE'),pg_has_role('app_runtime','db_owner','MEMBER') FROM pg_roles WHERE rolname='app_runtime'"
docker compose exec mongo mongosh --quiet --eval "db.hello().primary"
```

Résultats attendus — streaming, true, trois false et le nom du primaire. En démo, arrêter uniquement ce membre avec docker compose stop suivi du nom de service, vérifier l’élection sur un membre restant et /api/health, puis redémarrer le membre arrêté avec docker compose start suivi de son nom. Garder deux membres actifs. Vérifier la recherche sous 2 secondes sur plusieurs essais. Sur Android et iPhone, vérifier inscription, favoris après reconnexion, édition du trajet, annulation, avis après départ et refus d’un second avis.

## Sauvegarde et reprise

Conserver les sauvegardes et le .env hors du dépôt. Pour Neo4j, suspendre les écritures puis, depuis la racine sous PowerShell, effectuer une sauvegarde hors ligne.

```powershell
New-Item -ItemType Directory -Force backups | Out-Null
docker compose stop api neo4j
docker compose run --rm --no-deps -v "${PWD}/backups:/backups" neo4j neo4j-admin database dump neo4j --to-path=/backups
docker compose start neo4j api
```

Vérifier le fichier neo4j.dump. Pour tester la restauration, utiliser un projet Docker distinct avec un volume vierge, jamais les volumes actifs. Remplacer dans la commande run le préfixe docker compose par docker compose -p tri9uni_reprise et la fin database dump neo4j --to-path=/backups par database load neo4j --from-path=/backups. Vérifier ensuite le graphe sur cette copie. Le dump de la base neo4j ne contient pas la base system. Recréer les comptes séparément. Prévoir pg_dump et mongodump avant toute migration des sources SQL et MongoDB.

## Limites

Les départs récurrents et le prix suggéré selon la distance sont des extensions facultatives non incluses. Le modèle ne fournit pas les heures d’arrivée. Le déploiement public, la vidéo sur appareils réels et les preuves de collaboration GitHub restent à réaliser avec l’équipe.
