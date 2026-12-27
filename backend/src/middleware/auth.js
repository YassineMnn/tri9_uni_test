const jwt = require('jsonwebtoken');
module.exports = (req, res, next) => {
  const token = req.headers.authorization?.replace(/^Bearer\s+/i, '');
  if (!token) return res.status(401).json({ message: 'Authentification requise.' });
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET, {issuer:'tri9uni-api', algorithms:['HS256']});
    next();
  } catch { return res.status(401).json({ message: 'Session invalide ou expirée.' }); }
};
