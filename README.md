\# Tri9UNI — Student Carpooling Application



Tri9UNI is a student carpooling platform built with React Native,

Expo, Node.js, Express and three database technologies.



\## Architecture



\- Mobile: React Native / Expo

\- Backend: Node.js / Express REST API

\- Relational database: PostgreSQL

\- Document database: MongoDB

\- Graph database: Neo4j

\- Infrastructure: Docker Compose



\## Repository structure



\- mobile/ — Mobile application

\- backend/ — REST API and controllers

\- docker/ — SQL schema, migrations and replication scripts

\- docs/ — Project documentation and validation report

\- docker-compose.yml — Infrastructure configuration

\- check-db.js — PostgreSQL permission checker



\## Requirements



\- Docker Desktop with Docker Compose

\- Node.js and npm

\- Expo Go or Android emulator



\## Start the infrastructure



Create a local .env file using the required environment variables.

Never publish passwords, tokens or private keys.



Start the services:



&#x20;   docker compose up -d --build



Check their status:



&#x20;   docker compose ps



The API container listens on port 4000 internally.

The current host mapping uses port 14000.



API health endpoint:



&#x20;   http://localhost:14000/api/health



\## Mobile application



Install dependencies:



&#x20;   cd mobile

&#x20;   npm install



Start Expo:



&#x20;   npx.cmd expo start --lan -c



The current mobile API configuration uses the computer's LAN

address and port 14000.



For a physical phone, make sure the phone and computer are

connected to the same Wi-Fi network.



Update the API address in mobile/src/services/api.js

if your computer's LAN address changes.



\## Main API routes



Authentication:

\- POST /api/auth/register

\- POST /api/auth/login

\- GET /api/auth/me



Trips:

\- GET /api/trips

\- POST /api/trips

\- GET /api/trips/my

\- PUT /api/trips/:id

\- DELETE /api/trips/:id



Bookings:

\- POST /api/bookings/:tripId

\- GET /api/bookings/my

\- PATCH /api/bookings/:bookingId/cancel



Profiles:

\- GET /api/profile

\- PUT /api/profile



Reviews:

\- GET /api/reviews/user/:userId

\- POST /api/reviews/trip/:tripId



Graph:

\- GET /api/graph/route



Protected endpoints require JWT authentication.



\## Database architecture



PostgreSQL:

\- Users

\- Trips

\- Bookings

\- Primary/standby streaming replication



MongoDB:

\- User profiles

\- Reviews

\- Three-member replica set



Neo4j:

\- City connections

\- Graph-based route search



PostgreSQL remains the source of truth for users,

trips and bookings.



\## Verified functionality



The following application workflows have been tested:

\- Registration and login

\- Session persistence

\- Trip search

\- Trip publication

\- Booking and cancellation

\- Seat restoration after cancellation

\- Profile editing and persistence



Database checks previously confirmed:

\- PostgreSQL streaming replication

\- Three-member MongoDB replica set

\- Neo4j connectivity

\- API connectivity to MongoDB and Neo4j after correcting

&#x20; the MongoDB connection URI



\## Remaining work



\- Enable MongoDB authentication properly on all replica members.

\- Complete least-privilege database account configuration.

\- Replace the Neo4j administrator account in the API.

\- Test PostgreSQL and MongoDB failover.

\- Verify Neo4j backup and restoration.

\- Complete responsive and dark-mode testing.

\- Complete reviews and graph-route integration tests.

\- Finalize documentation and presentation materials.



\## Security



Never commit:

\- .env files

\- Database passwords

\- JWT secrets

\- MongoDB keyfiles

\- Database backups containing personal data

\- node\_modules



Do not enable authentication on existing database volumes

without a controlled migration and verified backups.



\## Backend syntax validation



&#x20;   cd backend

&#x20;   npm run check



This command checks JavaScript syntax.

It does not replace integration, security or performance testing.

