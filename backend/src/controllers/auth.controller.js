const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { pg } = require('../config/db');
const Profile = require('../services/profile.service');

const createToken = (user) => jwt.sign(
  { id: user.id, email: user.email },
  process.env.JWT_SECRET,
  { expiresIn: process.env.JWT_EXPIRES_IN || '2h', issuer: 'tri9uni-api' }
);

exports.register = async (req, res, next) => {
  const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : '';
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!fullName || fullName.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 255 || password.length < 8 || Buffer.byteLength(password)>72 || phone.length>30) {
    return res.status(400).json({ message: 'Nom, email valide et mot de passe (8 caractères minimum, 72 octets maximum) requis.' });
  }
  try {
    const hash = await bcrypt.hash(password, 12);
    const result = await pg.query(
      'INSERT INTO users(full_name,email,password_hash) VALUES($1,$2,$3) RETURNING id,full_name,email',
      [fullName, email, hash]
    );
    const user = result.rows[0];
    try {
      await Profile.findOneAndUpdate(
        { userId: Number(user.id) },
        { $set: { fullName: user.full_name, phone } },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    } catch (profileError) {
      // PostgreSQL remains the identity source of truth; profile can be repaired later.
      console.error('Profile creation failed for user', user.id, profileError.message);
    }
    res.status(201).json({ user, token: createToken(user) });
  } catch (e) {
    if (e.code === '23505') return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
    next(e);
  }
};

exports.login = async (req, res, next) => {
  const email = typeof req.body.email === 'string' ? req.body.email.trim().toLowerCase() : '';
  const password = typeof req.body.password === 'string' ? req.body.password : '';
  if (!email || !password) return res.status(400).json({ message: 'Email et mot de passe requis.' });
  try {
    const result = await pg.query('SELECT id,full_name,email,password_hash FROM users WHERE email=$1', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
    }
    res.json({ user: { id: user.id, full_name: user.full_name, email: user.email }, token: createToken(user) });
  } catch (e) { next(e); }
};

exports.me = async (req, res, next) => {
  try {
    const result = await pg.query('SELECT id, full_name, email, created_at FROM users WHERE id=$1', [req.user.id]);
    if (!result.rows[0]) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    let profile = null;
    try { profile = await Profile.findOne({ userId: Number(req.user.id) }).lean(); } catch (e) { console.error('Profile read failed:', e.message); }
    res.json({ user: { ...result.rows[0], phone: profile?.phone || '', preferences: profile?.preferences || [] } });
  } catch (e) { next(e); }
};
