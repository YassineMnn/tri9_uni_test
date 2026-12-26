# Tri9UNI — Student carpooling application

Tri9UNI is a React Native (Expo) application backed by a Node.js/Express REST API and PostgreSQL, MongoDB and Neo4j.

## Repository layout

- `mobile/` — Expo / React Native application
- `backend/` — Express API
- `docker/` — SQL schema, migrations and PostgreSQL replication support
- `docker-compose.yml` — local infrastructure

## Requirements

- Docker Desktop with Compose
- Node.js LTS and npm (for local mobile development)
- Expo Go or Android Studio emulator

## Start backend and databases

1. Create a local `.env` file from `.env.example` and replace every placeholder with strong, unique values.
2. Start services:

   ```bash
   docker compose up -d --build
   docker compose ps
   ```

3. Check API health at `http://localhost:4000/api/health`.

Never commit `.env`, credentials, tokens, database dumps containing personal data, or `node_modules`.

## Mobile configuration

Install dependencies:

```bash
cd mobile
npm install
```

The API URL is configurable through `EXPO_PUBLIC_API_URL` (read by `mobile/app.config.js`):
- Physical Android/iPhone: `EXPO_PUBLIC_API_URL=http://YOUR_COMPUTER_LAN_IP:4000/api`
- Android emulator default: `http://10.0.2.2:4000/api`
- iOS simulator: `EXPO_PUBLIC_API_URL=http://localhost:4000/api`

Restart Expo after changing this value: `npx expo start -c`.

Then run:

```bash
npx expo start
```

The mobile app uses AsyncStorage for its authentication token. The API client reads its base URL from Expo config and defaults to the Android emulator host.

## API routes

- `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`
- `GET /api/trips`, `POST /api/trips`, `GET /api/trips/my`, `PUT /api/trips/:id`, `DELETE /api/trips/:id`
- `POST /api/bookings/:tripId`, `GET /api/bookings/my`, `PATCH /api/bookings/:bookingId/cancel`
- `GET /api/profile`, `PUT /api/profile`
- `GET /api/reviews/user/:userId`, `POST /api/reviews/trip/:tripId`
- `GET /api/graph/route?from=...&to=...` (JWT required)

## Graph route behavior

When a driver publishes a trip, the API best-effort indexes its city connection in Neo4j. The authenticated graph route endpoint returns the shortest known path of up to six connections. PostgreSQL remains the source of truth for users, trips and bookings; graph indexing failure does not roll back a successfully created relational trip.

## Important security and completion notes

This archive is a development handoff, not a claim of production readiness. Before public deployment or assessment:
- Create dedicated least-privilege PostgreSQL, MongoDB and Neo4j API accounts; do not run the API as a database administrator.
- Verify the existing MongoDB replica set and PostgreSQL streaming standby on the running environment.
- Configure strong, unique secrets in `.env`; the sample file contains placeholders only.
- Verify all screens against the live API, including profile editing, reviews, booking cancellation and error states.
- Run database permission tests (the API role must not be able to drop tables), failover/recovery tests and performance tests.
- Back up Neo4j and demonstrate restoration.
- Confirm the app's API URL for the target phone/emulator network.

## Current implementation notes

The mobile profile screen supports editing name, phone and preferences and displays received reviews. Past confirmed reservations can be rated from the Reservations screen. App session storage uses the same `tri9uni_token` key as the API client. The API health endpoint checks PostgreSQL, MongoDB and Neo4j connectivity.

The delivered source has been syntax-checked; this does not mean live database integration or Android device testing has been performed. Existing Compose deployment still uses the Neo4j built-in account and an unauthenticated MongoDB replica set unless you separately configure those database accounts. Complete the RBAC and MongoDB user provisioning on the running environment before treating the system as secure for deployment. Do not switch authentication on existing volumes without planning and testing the migration.

## Validation

Backend JavaScript syntax check:

```bash
cd backend
npm run check
```

This is a syntax check only; it does not replace integration, functional, security or performance tests.
