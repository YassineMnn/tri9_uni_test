const {pg}=require('../config/db');
const {filters,trip}=require('../rules');
const sync=()=>require('./graph.controller').sync().catch(e=>console.warn('Index graphe',e.message));
exports.search=async(req,res,next)=>{
  const values=filters(req.query);
  if(!values) return res.status(400).json({message:'Vérifiez les villes, la date, le prix et les places (1 à 6).'});
  try {
    const result=await pg.query(`SELECT t.id,t.departure_city,t.arrival_city,t.departure_at,t.price,t.seats_available,u.full_name AS driver_name
      FROM trips t JOIN users u ON u.id=t.driver_id
      WHERE t.removed_at IS NULL AND t.departure_at>NOW()
      AND ($1::text IS NULL OR lower(t.departure_city)=lower($1))
      AND ($2::text IS NULL OR lower(t.arrival_city)=lower($2))
      AND ($3::date IS NULL OR (t.departure_at AT TIME ZONE 'Africa/Casablanca')::date=$3)
      AND ($4::numeric IS NULL OR t.price<=$4)
      AND t.seats_available>=$5 ORDER BY t.departure_at LIMIT 100`,values);
    res.json(result.rows);
  }catch(e){next(e)}
};
exports.myTrips=async(req,res,next)=>{
  try{
    res.json((await pg.query(`SELECT t.*,u.full_name AS driver_name FROM trips t JOIN users u ON t.driver_id=u.id
      WHERE driver_id=$1 AND removed_at IS NULL ORDER BY departure_at DESC`,[req.user.id])).rows);
  }catch(e){next(e)}
};
exports.create=async(req,res,next)=>{
  const data=trip(req.body);
  if(!data)return res.status(400).json({message:'Vérifiez les lieux, le prix, les places et la date future.'});
  try{
    const result=await pg.query('INSERT INTO trips(departure_city,arrival_city,departure_at,price,seats_available,driver_id) VALUES($1,$2,$3,$4,$5,$6) RETURNING *',[...data,req.user.id]);
    sync(); res.status(201).json(result.rows[0]);
  }catch(e){next(e)}
};
// Le même verrou que celui de la réservation protège la dernière place.
function change(remove){
  return async(req,res,next)=>{
    const id=Number(req.params.id), data=remove?[]:trip(req.body);
    if(!data||!Number.isSafeInteger(id)||id<1)return res.status(400).json({message:'Trajet invalide.'});
    let c;
    try{
      c=await pg.connect();
      await c.query('BEGIN');
      const found=await c.query('SELECT id FROM trips WHERE id=$1 AND driver_id=$2 AND removed_at IS NULL AND departure_at>NOW() FOR UPDATE',[id,req.user.id]);
      if(!found.rowCount){await c.query('ROLLBACK');return res.status(404).json({message:'Trajet indisponible.'})}
      if((await c.query("SELECT 1 FROM bookings WHERE trip_id=$1 AND status='confirmed'",[id])).rowCount){
        await c.query('ROLLBACK');return res.status(409).json({message:'Des réservations sont encore actives.'});
      }
      const result=await c.query(remove?'UPDATE trips SET removed_at=NOW() WHERE id=$1 RETURNING id':
        'UPDATE trips SET departure_city=$2,arrival_city=$3,departure_at=$4,price=$5,seats_available=$6 WHERE id=$1 RETURNING *',[id,...data]);
      await c.query('COMMIT');sync();res.json({trip:result.rows[0]});
    }catch(e){if(c)await c.query('ROLLBACK').catch(()=>{});next(e)}finally{c?.release()}
  }
}
exports.update=change(false);
exports.remove=change(true);
