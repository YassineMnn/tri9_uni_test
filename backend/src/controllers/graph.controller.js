const {pg,graph}=require('../config/db');
const {city,filters}=require('../rules');

// Projection reconstruisible. Seuls les liens marqués sont gérés ici.
async function refresh(){
  const rows=(await pg.query(`SELECT t.id,t.driver_id,t.departure_city,t.arrival_city,
    (t.departure_at>NOW() AND t.seats_available>0) AS open,
    CASE WHEN t.departure_at<=NOW() THEN b.passenger_id END AS passenger
    FROM trips t LEFT JOIN bookings b ON t.id=b.trip_id AND b.status='confirmed'
    WHERE t.removed_at IS NULL`)).rows.map(r=>({...r,from:city(r.departure_city),to:city(r.arrival_city)}));
  const session=graph.session();
  try{
    await session.executeWrite(async tx=>{
      await tx.run('MATCH ()-[r]->() WHERE r.tri9uni=true DELETE r');
      await tx.run(`UNWIND $rows AS row
        MERGE (u:User {user_id:row.driver_id})
        MERGE (a:City {name:row.from}) MERGE (b:City {name:row.to})
        MERGE (u)-[:DRIVES_FROM {tri9uni:true}]->(a)
        FOREACH (_ IN CASE WHEN row.open THEN [1] ELSE [] END |
          MERGE (a)-[:CONNECTED_TO {tri9uni:true}]->(b))
        FOREACH (_ IN CASE WHEN row.passenger IS NULL THEN [] ELSE [1] END |
          MERGE (p:User {user_id:row.passenger})
          MERGE (p)-[:RODE_WITH {tri9uni:true}]->(u))`,{rows});
    });
  }finally{await session.close()}
}
let tail=Promise.resolve();
exports.sync=()=>{tail=tail.catch(()=>{}).then(refresh);return tail};
exports.findRoute=async(req,res,next)=>{
  const {from,to,...other}=req.query;
  const args=filters({...other,departure:from,arrival:to});
  if(!args||!args[0]||!args[1]||args[0]===args[1])return res.status(400).json({message:'Vérifiez les deux villes et les filtres.'});
  const [a,b,date,max,seats]=args;
  const s=graph.session();
  try{
    await exports.sync();
    const paths=await s.run(`MATCH p=(a:City {name:$a})-[:CONNECTED_TO*1..6]->(b:City {name:$b})
      WHERE all(r IN relationships(p) WHERE r.tri9uni=true)
      AND all(n IN nodes(p) WHERE single(m IN nodes(p) WHERE m=n))
      RETURN [n IN nodes(p)|n.name] AS cities ORDER BY length(p) LIMIT 25`,{a,b});
    for(const record of paths.records){
      const cities=record.get('cities'), legs=[];
      for(let i=1;i<cities.length;i++){
        const rides=(await pg.query(`SELECT t.id,t.departure_city,t.arrival_city,t.departure_at,t.price,t.seats_available,u.full_name AS driver_name
          FROM trips t JOIN users u ON u.id=t.driver_id
          WHERE lower(departure_city)=lower($1) AND lower(arrival_city)=lower($2)
          AND removed_at IS NULL AND departure_at>NOW() AND seats_available>=$3
          AND ($4::date IS NULL OR (departure_at AT TIME ZONE 'Africa/Casablanca')::date=$4)
          AND ($5::numeric IS NULL OR price<=$5) ORDER BY departure_at LIMIT 100`,
          [cities[i-1],cities[i],seats,date,max])).rows;
        if(!rides.length)break;
        legs.push({from:cities[i-1],to:cities[i],rides});
      }
      if(legs.length!==cities.length-1)continue;
      const estimate=legs.reduce((n,l)=>n+Math.min(...l.rides.map(r=>Math.round(Number(r.price)*100))),0)/100;
      return res.json({cities,hops:legs.length,legs,estimatedPrice:estimate,bookable:legs.length===1,
        requiresScheduleCheck:legs.length>1});
    }
    res.status(404).json({message:'Aucun itinéraire disponible avec ces critères.'});
  }catch(e){next(e)}finally{await s.close()}
};
exports.recommend=async(req,res,next)=>{
  const s=graph.session();
  try{
    await exports.sync();
    const list=await s.run(`MATCH (:User {user_id:$id})-[:RODE_WITH]->(d:User)-[:DRIVES_FROM]->(c:City)
      RETURN DISTINCT d.user_id AS driver`,{id:String(req.user.id)});
    const ids=list.records.map(r=>r.get('driver'));
    const rides=await pg.query(`SELECT t.*,u.full_name AS driver_name FROM trips t JOIN users u ON u.id=t.driver_id
      WHERE driver_id=ANY($1::bigint[]) AND removed_at IS NULL AND departure_at>NOW() AND seats_available>0
      ORDER BY departure_at LIMIT 8`,[ids]);
    res.json(rides.rows);
  }catch(e){next(e)}finally{await s.close()}
};
