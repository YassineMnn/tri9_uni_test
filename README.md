# Tri9UNI · Covoiturage étudiant

## Démarrer sous Windows

1. Installez Node.js 22 LTS récent ou 24, Docker Desktop en mode Linux et Expo Go compatible avec le SDK 58. Démarrez Docker Desktop.
2. Extrayez entièrement le ZIP dans un nouveau dossier. Ouvrez Tri9UNI puis double-cliquez sur **Demarrer.cmd**. Gardez la console ouverte. Le premier démarrage télécharge les images et les dépendances.
3. Connectez l’ordinateur et le téléphone au même Wi-Fi privé. Scannez le QR code avec l’appareil photo de l’iPhone ou Expo Go sur Android. Autorisez l’accès au réseau local.
4. Créez un compte. Cette installation démarre avec des bases vierges. Aucun utilisateur de CampusRide ou de tri9uni_work n’est importé.

Le projet Docker porte le nom tri9uni_release. Seul le port 14100 est publié. Gardez le .env généré pour les prochains démarrages. Une nouvelle clé interne n’est pas compatible avec les anciens volumes. Ne copiez pas l’ancien .env. Ne supprimez pas vos volumes.

### Variante PowerShell à la racine du ZIP extrait

```powershell
node configure.cjs
docker compose up -d --build
docker compose ps -a
Invoke-RestMethod http://localhost:14100/api/health
Set-Location mobile
npm.cmd ci
npx.cmd expo start --lan --clear
```

Attendez le démarrage des trois bases avant de tester la santé. graph-init se termine avec le code 0 après création du compte. Si besoin, consultez `docker compose logs --tail 25 api mongo graph-init postgres-standby` et masquez les secrets avant tout partage. Pour suspendre la pile, utilisez `docker compose stop` à la racine. Pour la reprendre, relancez Demarrer.cmd.

### Réseau

L’application déduit le PC depuis l’adresse Expo en mode LAN. Dans Safari ou Chrome sur le téléphone, testez http://IP_DU_PC:14100/api/health en remplaçant IP_DU_PC par l’IPv4 Wi-Fi. Si nécessaire, créez mobile/.env.local contenant EXPO_PUBLIC_API_URL=http://IP_DU_PC:14100/api puis relancez Expo. Pour utiliser un serveur commun sur plusieurs réseaux, utilisez son URL HTTPS terminée par /api. Un hébergement est à provisionner séparément. Aucun secret dans EXPO_PUBLIC_API_URL. Utilisez des comptes de démonstration sur le réseau local.

## Parcours utilisateur

- Conducteur — Publier, choisir deux villes ou deux quartiers, le jour, l’heure, le tarif et les places. Gérer les départs futurs depuis Trajets. La modification et le retrait sont bloqués si une réservation reste active.
- Passager — Accueil, choisir un départ et une destination puis éventuellement le jour, le minimum de places et le tarif maximal. Toucher le trajet pour réserver une place. Les favoris sont des instantanés locaux. La disponibilité est contrôlée au moment de la réservation.
- Escales — Explorer les itinéraires recherche jusqu’à six tronçons orientés. Le tarif et la date s’appliquent par tronçon. Le total est une estimation minimale parmi les offres renvoyées. Vérifiez les correspondances avec les conducteurs. Les réservations sont indépendantes.
- Réservations — Annuler avant le départ. Après l’heure de départ, noter le conducteur une seule fois si la réservation est confirmée. Profil affiche les avis reçus et permet de modifier ses préférences.
- Pour les tests et la soutenance, ouvrir docs/Validation.md et docs/Demo.html.
