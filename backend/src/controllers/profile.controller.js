const Profile = require('../services/profile.service');
const { pg } = require('../config/db');
exports.get = async (req, res, next) => {
  try {
    const userResult = await pg.query('SELECT id, full_name, email, created_at FROM users WHERE id=$1', [req.user.id]);
    if (!userResult.rows[0]) return res.status(404).json({ message: 'Utilisateur introuvable.' });
    const profile = await Profile.findOne({ userId: Number(req.user.id) }).lean();
    res.json({ user: { ...userResult.rows[0], phone: profile?.phone || '', preferences: profile?.preferences || [] } });
  } catch (error) { next(error); }
};
exports.update = async (req, res, next) => {
  const fullName = typeof req.body.fullName === 'string' ? req.body.fullName.trim() : '';
  const phone = typeof req.body.phone === 'string' ? req.body.phone.trim() : '';
  const preferences = req.body.preferences;
  if (fullName.length > 120 || phone.length > 30 || (preferences !== undefined && (!Array.isArray(preferences) || preferences.length > 20 || preferences.some(v => typeof v !== 'string' || v.length > 50))))
    return res.status(400).json({ message: 'Informations de profil invalides.' });
  try {
    if (fullName) await pg.query('UPDATE users SET full_name=$1 WHERE id=$2', [fullName, req.user.id]);
    const update = {}; if (req.body.phone !== undefined) update.phone = phone; if (fullName) update.fullName = fullName;
    if (preferences !== undefined) update.preferences = [...new Set(preferences.map(v => v.trim()).filter(Boolean))];
    const profile = await Profile.findOneAndUpdate({ userId: Number(req.user.id) }, { $set: update }, { upsert: true, new: true, runValidators: true }).lean();
    const user = await pg.query('SELECT id,full_name,email FROM users WHERE id=$1', [req.user.id]);
    res.json({ user: { ...user.rows[0], phone: profile.phone, preferences: profile.preferences } });
  } catch (error) { next(error); }
};
