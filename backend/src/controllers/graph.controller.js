const { graph, pg } = require('../config/db');

// "casablanca", " CASABLANCA " and "Casablanca" must be the same city in the graph.
const canonicalCity = (value) =>
  String(value || '')
    .trim()
    .replace(/\s+/g, ' ')
    .toLocaleLowerCase()
    .replace(/(^|[\s'’-])(\p{L})/gu, (_m, sep, ch) => sep + ch.toLocaleUpperCase());
exports.canonicalCity = canonicalCity;

// Return the shortest known city-to-city route (up to 6 hops, following the
// direction of published rides) and, for every leg, the upcoming rides that
// can be booked. This is the multi-stop journey query.
exports.findRoute = async (req, res, next) => {
 const from = typeof req.query.from === 'string' ? req.query.from.trim() : '';
const to = typeof req.query.to === 'string' ? req.query.to.trim() : '';
const via = typeof req.query.via === 'string' ? req.query.via.trim() : '';

  if (
  !from || !to ||
  from.length > 120 ||
  to.length > 120 ||
  via.length > 120
) {
  return res.status(400).json({
    message: 'Les villes de départ, d’arrivée et intermédiaire doivent être valides.'
  });
}
  if (from.toLocaleLowerCase() === to.toLocaleLowerCase()) {
    return res.status(400).json({ message: 'Les deux villes doivent être différentes.' });
  }
  const session = graph.session();
  try {
    const routeQuery = via
  ? `
    MATCH (a:City), (v:City), (b:City)
    WHERE toLower(a.name) = toLower($from)
      AND toLower(v.name) = toLower($via)
      AND toLower(b.name) = toLower($to)
      AND a <> v AND v <> b AND a <> b

    MATCH p1 = shortestPath((a)-[:CONNECTED_TO*1..6]->(v))
    MATCH p2 = shortestPath((v)-[:CONNECTED_TO*1..6]->(b))

    RETURN
      [n IN nodes(p1) | n.name] +
      tail([n IN nodes(p2) | n.name]) AS cities,
      length(p1) + length(p2) AS hops
    LIMIT 1
  `
  : `
    MATCH (a:City), (b:City)
    WHERE toLower(a.name) = toLower($from)
      AND toLower(b.name) = toLower($to)

    MATCH p = shortestPath((a)-[:CONNECTED_TO*1..6]->(b))

    RETURN
      [n IN nodes(p) | n.name] AS cities,
      length(p) AS hops
    LIMIT 1
  `;

const result = await session.run(routeQuery, { from, to, via });;
    if (!result.records.length) {
      return res.status(404).json({ message: 'Aucun itinéraire connu entre ces villes.' });
    }
    const record = result.records[0];
    const cities = record.get('cities');
    const hops = record.get('hops').toNumber();

    const legs = [];
    for (let i = 0; i < cities.length - 1; i += 1) {
      const rides = await pg.query(
        `SELECT t.id, t.departure_city, t.arrival_city, t.departure_at, t.price,
                t.seats_available, u.full_name AS driver_name
         FROM trips t JOIN users u ON u.id = t.driver_id
         WHERE LOWER(t.departure_city) = LOWER($1)
           AND LOWER(t.arrival_city) = LOWER($2)
           AND t.seats_available > 0
           AND t.departure_at > NOW()
         ORDER BY t.departure_at
         LIMIT 10`,
        [cities[i], cities[i + 1]]
      );
      legs.push({ from: cities[i], to: cities[i + 1], rides: rides.rows });
    }

    const bookable = legs.length > 0 && legs.every(leg => leg.rides.length > 0);
    const estimatedPrice = bookable
      ? legs.reduce((sum, leg) => sum + Math.min(...leg.rides.map(r => Number(r.price))), 0)
      : null;

    return res.json({ cities, hops, legs, bookable, estimatedPrice });
  } catch (error) {
    return next(error);
  } finally {
    await session.close();
  }
};

// A driver's published trip contributes a directed connection in the graph.
exports.recordConnection = async (from, to) => {
  const session = graph.session();
  try {
    await session.run(
      `MERGE (a:City {name: $from})
       MERGE (b:City {name: $to})
       MERGE (a)-[r:CONNECTED_TO]->(b)
       ON CREATE SET r.createdAt = datetime()
       SET r.updatedAt = datetime()`,
      { from: canonicalCity(from), to: canonicalCity(to) }
    );
  } finally {
    await session.close();
  }
};
