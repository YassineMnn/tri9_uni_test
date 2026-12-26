
const { pg } = require('../config/db');
const graphController = require('./graph.controller');

const isRealDate = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
};

// 1. Search available rides (only future rides with free seats)
exports.search = async (req, res, next) => {
  const { departure, arrival, date, maxPrice, seats } = req.query;

  if (date !== undefined && date !== '' && !isRealDate(date)) {
    return res.status(400).json({ message: 'Date invalide (AAAA-MM-JJ).' });
  }
  if (maxPrice !== undefined && maxPrice !== '' &&
      (typeof maxPrice !== 'string' || !Number.isFinite(Number(maxPrice)) || Number(maxPrice) < 0)) {
    return res.status(400).json({ message: 'Prix maximum invalide.' });
  }
  if (seats !== undefined && seats !== '' &&
      (typeof seats !== 'string' || !/^\d+$/.test(seats) || Number(seats) < 1 || Number(seats) > 6)) {
    return res.status(400).json({ message: 'Nombre de places invalide (1 à 6).' });
  }
  if ([departure, arrival].some(value => value !== undefined && (typeof value !== 'string' || value.length > 120))) {
    return res.status(400).json({ message: 'Ville invalide.' });
  }

  try {
    const result = await pg.query(
      `SELECT
        t.id,
        t.departure_city,
        t.arrival_city,
        t.departure_at,
        t.price,
        t.seats_available,
        u.full_name AS driver_name
       FROM trips t
       JOIN users u ON u.id = t.driver_id
       WHERE ($1::text IS NULL OR LOWER(t.departure_city) = LOWER($1))
         AND ($2::text IS NULL OR LOWER(t.arrival_city) = LOWER($2))
         AND ($3::date IS NULL OR (t.departure_at AT TIME ZONE 'Africa/Casablanca')::date = $3::date)
         AND ($4::numeric IS NULL OR t.price <= $4)
         AND ($5::int IS NULL OR t.seats_available >= $5)
         AND t.seats_available > 0
         AND t.departure_at > NOW()
       ORDER BY t.departure_at
       LIMIT 100`,
      [
        departure?.trim() || null,
        arrival?.trim() || null,
        date || null,
        maxPrice || null,
        seats || null
      ]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

// 2. Publish a new ride
exports.create = async (req, res, next) => {
  const {
    departureCity,
    arrivalCity,
    departureAt,
    price,
    seatsAvailable
  } = req.body;

  if (
    !departureCity?.trim() ||
    !arrivalCity?.trim() ||
    !departureAt ||
    !Number.isFinite(Date.parse(departureAt)) ||
    new Date(departureAt) <= new Date() ||
    departureCity.trim().length > 120 || arrivalCity.trim().length > 120 ||
    price == null ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0 ||
    !Number.isInteger(seatsAvailable) ||
    seatsAvailable < 1 || seatsAvailable > 6
  ) {
    return res.status(400).json({
      message: 'Please check the ride information.'
    });
  }

  try {
    const result = await pg.query(
      `INSERT INTO trips (
        driver_id,
        departure_city,
        arrival_city,
        departure_at,
        price,
        seats_available
      )
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING *`,
      [
        req.user.id,
        departureCity.trim(),
        arrivalCity.trim(),
        departureAt,
        Number(price),
        seatsAvailable
      ]
    );

    try {
      await graphController.recordConnection(departureCity.trim(), arrivalCity.trim());
    } catch (graphError) {
      console.error('Graph route indexing failed:', graphError.message);
    }
    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
};

// 3. Get rides published by the logged-in driver
exports.myTrips = async (req, res, next) => {
  try {
    const result = await pg.query(
      `SELECT
        t.id,
        t.departure_city,
        t.arrival_city,
        t.departure_at,
        t.price,
        t.seats_available,
        t.created_at
       FROM trips t
       WHERE t.driver_id = $1
       ORDER BY t.departure_at DESC`,
      [req.user.id]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
};

// 4. Update a ride owned by the logged-in driver
exports.update = async (req, res, next) => {
  const tripId = Number(req.params.id);

  const {
    departureCity,
    arrivalCity,
    departureAt,
    price,
    seatsAvailable
  } = req.body;

  if (
    !Number.isInteger(tripId) ||
    tripId <= 0 ||
    !departureCity?.trim() ||
    !arrivalCity?.trim() ||
    !departureAt ||
    !Number.isFinite(Date.parse(departureAt)) ||
    new Date(departureAt) <= new Date() ||
    departureCity.trim().length > 120 || arrivalCity.trim().length > 120 ||
    price == null ||
    !Number.isFinite(Number(price)) ||
    Number(price) < 0 ||
    !Number.isInteger(seatsAvailable) ||
    seatsAvailable < 0 || seatsAvailable > 6
  ) {
    return res.status(400).json({
      message: 'Please check the ride information.'
    });
  }

  try {
    const result = await pg.query(
      `UPDATE trips
       SET departure_city = $1,
           arrival_city = $2,
           departure_at = $3,
           price = $4,
           seats_available = $5
       WHERE id = $6 AND driver_id = $7
       RETURNING *`,
      [
        departureCity.trim(),
        arrivalCity.trim(),
        departureAt,
        Number(price),
        seatsAvailable,
        tripId,
        req.user.id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: 'Ride not found or you do not own this ride.'
      });
    }

    res.json({
      message: 'Ride updated successfully.',
      trip: result.rows[0]
    });
  } catch (error) {
    next(error);
  }
};

// 5. Delete a ride only if it has no bookings
exports.remove = async (req, res, next) => {
  const tripId = Number(req.params.id);

  if (!Number.isInteger(tripId) || tripId <= 0) {
    return res.status(400).json({
      message: 'Invalid ride ID.'
    });
  }

  try {
    const result = await pg.query(
      `DELETE FROM trips t
       WHERE t.id = $1
         AND t.driver_id = $2
         AND NOT EXISTS (
           SELECT 1
           FROM bookings b
           WHERE b.trip_id = t.id
         )
       RETURNING t.id`,
      [tripId, req.user.id]
    );

    if (result.rows.length > 0) {
      return res.json({
        message: 'Ride deleted successfully.'
      });
    }

    const existing = await pg.query(
      `SELECT id FROM trips
       WHERE id = $1 AND driver_id = $2`,
      [tripId, req.user.id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        message: 'Ride not found or you do not own this ride.'
      });
    }

    return res.status(409).json({
      message: 'This ride cannot be deleted because it has bookings.'
    });
  } catch (error) {
    next(error);
  }
};
