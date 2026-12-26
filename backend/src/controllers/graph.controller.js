const { graph } = require('../config/db');

// Return the shortest known city-to-city route (up to 6 hops).
exports.findRoute = async (req, res, next) => {
  const from = typeof req.query.from === 'string' ? req.query.from.trim() : '';
  const to = typeof req.query.to === 'string' ? req.query.to.trim() : '';
  if (!from || !to || from.length > 120 || to.length > 120) {
    return res.status(400).json({ message: 'Les villes de départ et d’arrivée sont requises.' });
  }
  if (from.toLocaleLowerCase() === to.toLocaleLowerCase()) {
    return res.status(400).json({ message: 'Les deux villes doivent être différentes.' });
  }
  const session = graph.session();
  try {
    const result = await session.run(
      `MATCH (a:City), (b:City)
       WHERE toLower(a.name) = toLower($from) AND toLower(b.name) = toLower($to)
       MATCH p = shortestPath((a)-[:CONNECTED_TO*..6]-(b))
       RETURN [n IN nodes(p) | n.name] AS cities,
              length(p) AS hops
       LIMIT 1`,
      { from, to }
    );
    if (!result.records.length) {
      return res.status(404).json({ message: 'Aucun itinéraire connu entre ces villes.' });
    }
    const record = result.records[0];
    return res.json({ cities: record.get('cities'), hops: record.get('hops').toNumber() });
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
      { from, to }
    );
  } finally {
    await session.close();
  }
};
