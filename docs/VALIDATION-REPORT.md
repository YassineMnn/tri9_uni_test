# Tri9UNI — Validation report

## Implemented in this handoff
- Mobile profile editing for full name, phone number and preferences.
- Profile screen displays reviews received from the API.
- Completed reservations expose a 1–5 star review form.
- Unified mobile session storage keys with the API client's `tri9uni_token`.
- Added environment-based Expo API URL configuration (`EXPO_PUBLIC_API_URL`).
- API health endpoint checks PostgreSQL, MongoDB and Neo4j connectivity.
- Added validation for trip search filters and trip publication/update dates, cities, price and seat limits.
- Updated project naming to Tri9UNI and added `.gitignore`.
- Kept `.env` and dependency folders out of the delivery archive.

## Checks performed
- `node --check` passed for every backend JavaScript source file.
- `node --check` passed for `mobile/App.js` and `mobile/app.config.js`.
- JSON parsing passed for mobile app/package and backend package manifests.

## Not claimed as tested
- Live API/database integration tests.
- Android/iOS device or emulator test run.
- MongoDB replica-set failover on this packaged copy.
- PostgreSQL primary/standby replication on this packaged copy.
- Neo4j RBAC provisioning, backup and restore.
- Security penetration testing and sub-two-second performance benchmark.

## Required environment follow-up
The existing Compose configuration still connects Neo4j using the built-in `neo4j` account and connects to MongoDB without authentication. Do not enable authentication or replace database credentials on existing persistent volumes without planning and testing the migration. Provision dedicated application accounts and verify least-privilege access on the actual running environment before public deployment.

## Mobile API URL
For a physical phone on the same Wi-Fi network, start Expo with your computer's LAN address, for example:
`EXPO_PUBLIC_API_URL=http://192.168.x.x:4000/api npx expo start -c`

For Android emulator, the default is `http://10.0.2.2:4000/api`.
For iOS simulator, set `EXPO_PUBLIC_API_URL=http://localhost:4000/api`.
