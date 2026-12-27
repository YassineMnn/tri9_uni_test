const { pg } = require('../config/db');

exports.create = async (req, res, next) => {
  const tripId = Number(req.params.tripId);
  if (!Number.isSafeInteger(tripId) || tripId <= 0) return res.status(400).json({ message: 'Identifiant de trajet invalide.' });
  let client;
  try {
    client = await pg.connect();
    await client.query('BEGIN');
    const tripResult = await client.query('SELECT id, driver_id, seats_available, departure_at FROM trips WHERE id=$1 AND removed_at IS NULL FOR UPDATE', [tripId]);
    if (!tripResult.rows[0]) { await client.query('ROLLBACK'); return res.status(404).json({ message: 'Trajet introuvable.' }); }
    const trip = tripResult.rows[0];
    if (Number(trip.driver_id) === Number(req.user.id)) { await client.query('ROLLBACK'); return res.status(400).json({ message: 'Vous ne pouvez pas réserver votre propre trajet.' }); }
    if (new Date(trip.departure_at) <= new Date()) { await client.query('ROLLBACK'); return res.status(400).json({ message: 'Ce trajet est déjà passé.' }); }
    if (trip.seats_available < 1) { await client.query('ROLLBACK'); return res.status(409).json({ message: 'Aucune place disponible.' }); }
    const existing = await client.query("SELECT id FROM bookings WHERE trip_id=$1 AND passenger_id=$2 AND status='confirmed'", [tripId, req.user.id]);
    if (existing.rows[0]) { await client.query('ROLLBACK'); return res.status(409).json({ message: 'Vous avez déjà réservé ce trajet.' }); }
    const booking = await client.query('INSERT INTO bookings(trip_id,passenger_id) VALUES($1,$2) RETURNING *', [tripId, req.user.id]);
    await client.query('UPDATE trips SET seats_available=seats_available-1 WHERE id=$1', [tripId]);
    await client.query('COMMIT');
    require("./graph.controller").sync().catch(e=>console.warn(e.message));
    res.status(201).json({ message: 'Réservation confirmée.', booking: booking.rows[0] });
  } catch (error) {
    if (client) { try { await client.query('ROLLBACK'); } catch (_) {} }
    next(error);
  } finally { if (client) client.release(); }
};

exports.myBookings = async (req, res, next) => {
  try {
    const result = await pg.query(
      `SELECT b.id AS booking_id,b.status,b.created_at AS booking_date,t.id AS trip_id,
       t.departure_city,t.arrival_city,t.departure_at,t.price,t.seats_available,u.full_name AS driver_name
       FROM bookings b JOIN trips t ON t.id=b.trip_id JOIN users u ON u.id=t.driver_id
       WHERE b.passenger_id=$1 ORDER BY b.created_at DESC`, [req.user.id]);
    const ids=await require("../services/review.service").distinct("tripId",{reviewerId:Number(req.user.id)});
    const reviewed=new Set(ids);
    res.json(result.rows.map(b=>({...b,reviewed:reviewed.has(Number(b.trip_id))})));
  } catch (error) { next(error); }
};

exports.cancel = async (req, res, next) => {
  const bookingId = Number(req.params.bookingId);
  if (!Number.isSafeInteger(bookingId) || bookingId <= 0) return res.status(400).json({ message: 'Identifiant de réservation invalide.' });
  let client;
  try {
    client = await pg.connect();
    await client.query('BEGIN');
    const result = await client.query(
      `SELECT b.id,b.status,b.trip_id,t.departure_at FROM bookings b JOIN trips t ON t.id=b.trip_id
       WHERE b.id=$1 AND b.passenger_id=$2 FOR UPDATE OF b`, [bookingId, req.user.id]);
    const booking = result.rows[0];
    if (!booking) { await client.query('ROLLBACK'); return res.status(404).json({ message: 'Réservation introuvable.' }); }
    if (booking.status !== 'confirmed') { await client.query('ROLLBACK'); return res.status(409).json({ message: 'Cette réservation n’est plus active.' }); }
    if (new Date(booking.departure_at) <= new Date()) { await client.query('ROLLBACK'); return res.status(400).json({ message: 'Impossible d’annuler après le départ.' }); }
    await client.query("UPDATE bookings SET status='cancelled' WHERE id=$1", [bookingId]);
    await client.query('UPDATE trips SET seats_available=seats_available+1 WHERE id=$1', [booking.trip_id]);
    await client.query('COMMIT');
    require("./graph.controller").sync().catch(e=>console.warn(e.message));
    res.json({ message: 'Réservation annulée.' });
  } catch (error) {
    if (client) { try { await client.query('ROLLBACK'); } catch (_) {} }
    next(error);
  } finally { if (client) client.release(); }
};
