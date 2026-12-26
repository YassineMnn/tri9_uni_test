require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { pg, connectMongo, connectNeo4j, graph } = require('./config/db');
const mongoose = require('mongoose');

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  throw new Error('JWT_SECRET must be configured with at least 32 characters.');
}

const app = express();
const allowedOrigins = (process.env.CORS_ORIGIN || '*').split(',').map(v => v.trim()).filter(Boolean);
app.use(helmet());
app.use(cors({ origin: allowedOrigins.includes('*') ? '*' : allowedOrigins }));
app.use(express.json({ limit: '1mb' }));
app.use(rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: 'draft-7', legacyHeaders: false }));

// Stricter limits against password guessing and mass sign-ups.
// Only failed logins count towards the login limit.
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Trop de tentatives de connexion. Réessayez dans quelques minutes.' }
});
const registerLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { message: 'Trop de créations de compte. Réessayez plus tard.' }
});
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/register', registerLimiter);

app.get('/api/health', async (_req, res) => {
  try {
    await pg.query('SELECT 1');
    if (mongoose.connection.readyState !== 1) throw new Error('MongoDB unavailable');
    await graph.verifyConnectivity();
    res.json({ status: 'ok', service: 'Tri9UNI API', databases: { postgresql: 'ok', mongodb: 'ok', neo4j: 'ok' } });
  } catch {
    res.status(503).json({ status: 'error', service: 'Tri9UNI API', message: 'One or more database connections are unavailable.' });
  }
});
app.use('/api/auth', require('./routes/auth.routes'));
app.use('/api/trips', require('./routes/trips.routes'));
app.use('/api/bookings', require('./routes/bookings.routes'));
app.use('/api/profile', require('./routes/profile.routes'));
app.use('/api/reviews', require('./routes/reviews.routes'));
app.use('/api/graph', require('./routes/graph.routes'));

app.use((_req, res) => res.status(404).json({ message: 'Route introuvable.' }));

app.use((err, _req, res, _next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ message: 'JSON invalide.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ message: 'Requête trop volumineuse.' });
  console.error(err);
  if (err.code === '23503') return res.status(400).json({ message: 'Référence de donnée invalide.' });
  if (err.code === '23514' || err.code === '22P02') return res.status(400).json({ message: 'Données invalides.' });
  if (err.code === '22007' || err.code === '22008') return res.status(400).json({ message: 'Date invalide.' });
  res.status(500).json({ message: 'Une erreur interne est survenue.' });
});

const port = Number(process.env.PORT || 4000);
(async () => {
  try {
    await pg.query('SELECT 1');
    await connectMongo();
    await connectNeo4j();
    app.listen(port, '0.0.0.0', () => console.log(`Tri9UNI API listening on ${port}`));
  } catch (e) {
    console.error('Database startup failed:', e.message);
    try { await graph.close(); } catch (_) {}
    process.exit(1);
  }
})();

const shutdown = async () => {
  try {
    await pg.end();
    await graph.close();
    await mongoose.disconnect();
  } finally {
    process.exit(0);
  }
};
process.on('SIGTERM', shutdown);
process.on('SIGINT', shutdown);
