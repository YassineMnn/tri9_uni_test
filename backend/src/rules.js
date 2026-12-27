const city = v => typeof v==='string' ? v.normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()
  .replace(/(^|[\s'’-])(\p{L})/gu,(_,s,c)=>s+c.toUpperCase()) : '';
function dateOK(s) {
  if(typeof s!=='string'|| !/^[1-9]\d{3}-\d\d-\d\d$/.test(s)) return false;
  const d=new Date(s+'T00:00:00Z');
  return Number.isFinite(+d)&&d.toISOString().slice(0,10)===s;
}
function filters(q) {
  const {departure,arrival,date,maxPrice,seats}=q;
  if([departure,arrival,date,maxPrice,seats].some(v=>v!==undefined&&(typeof v!=='string'||v.length>120))) return null;
  if(date&&!dateOK(date)||seats&&!/^[1-6]$/.test(seats)||maxPrice&&!/^\d{1,8}(\.\d{1,2})?$/.test(maxPrice)) return null;
  return [city(departure)||null,city(arrival)||null,date||null,maxPrice||null,seats||'1'];
}
function trip(b) {
  const from=city(b.departureCity), to=city(b.arrivalCity);
  const {departureAt,price,seatsAvailable}=b;
  if(!from||!to||from===to||Math.max(from.length,to.length)>120||
     typeof departureAt!=='string'||!dateOK(departureAt.slice(0,10))||
     !/^.{10}T([01]\d|2[0-3]):[0-5]\d(:[0-5]\d(\.\d{1,3})?)?(Z|[+-]\d\d:\d\d)$/.test(departureAt)||
     !(Date.parse(departureAt)>Date.now())||!['string','number'].includes(typeof price)||
     !/^\d{1,8}(\.\d{1,2})?$/.test(String(price))||
     !Number.isInteger(seatsAvailable)||seatsAvailable<1||seatsAvailable>6) return null;
  return [from,to,departureAt,price,seatsAvailable];
}
module.exports={city,dateOK,filters,trip};
