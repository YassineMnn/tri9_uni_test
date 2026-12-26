const { pg } = require('../config/db');
const Review = require('../services/review.service');
exports.listForDriver = async (req, res, next) => {
  const userId = Number(req.params.userId);
  if (!Number.isSafeInteger(userId) || userId <= 0) return res.status(400).json({ message: 'Utilisateur invalide.' });
  try {
    const reviews = await Review.find({ reviewedUserId: userId }).sort({ createdAt: -1 }).limit(100).lean();
    const reviewerIds = [...new Set(reviews.map(r => r.reviewerId))];
    const names = reviewerIds.length ? await pg.query('SELECT id,full_name FROM users WHERE id=ANY($1::bigint[])', [reviewerIds]) : { rows: [] };
    const nameMap = new Map(names.rows.map(u => [Number(u.id), u.full_name]));
    res.json(reviews.map(r => ({ ...r, reviewerName: nameMap.get(r.reviewerId) || 'Utilisateur' })));
  } catch (error) { next(error); }
};
exports.create = async (req, res, next) => {
  const tripId = Number(req.params.tripId), rating = Number(req.body.rating);
  const comment = typeof req.body.comment === 'string' ? req.body.comment.trim() : '';
  if (!Number.isSafeInteger(tripId) || tripId <= 0 || !Number.isInteger(rating) || rating < 1 || rating > 5 || comment.length > 1000)
    return res.status(400).json({ message: 'Note ou commentaire invalide.' });
  try {
    const trip = await pg.query(`SELECT t.id,t.driver_id FROM trips t JOIN bookings b ON b.trip_id=t.id WHERE t.id=$1 AND b.passenger_id=$2 AND b.status='confirmed' AND t.departure_at < NOW()`, [tripId, req.user.id]);
    if (!trip.rows[0]) return res.status(403).json({ message: 'Un trajet terminé et réservé est nécessaire pour laisser un avis.' });
    if (Number(trip.rows[0].driver_id) === Number(req.user.id)) return res.status(400).json({ message: 'Vous ne pouvez pas vous évaluer vous-même.' });
    const review = await Review.create({ tripId, reviewerId: Number(req.user.id), reviewedUserId: Number(trip.rows[0].driver_id), rating, comment });
    res.status(201).json({ message: 'Avis enregistré.', review });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'Vous avez déjà évalué ce trajet.' });
    next(error);
  }
};
