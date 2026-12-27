// Exécution volontaire uniquement sur la nouvelle instance de démonstration.
const assert=require('node:assert/strict');
const {randomBytes}=require('node:crypto');
const tag=randomBytes(6).toString('hex');
const password=randomBytes(15).toString('hex');
async function call(path,token,body,method=body?'POST':'GET',want=200){
  const r=await fetch('http://localhost:14100/api'+path,{method,headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:JSON.stringify(body),signal:AbortSignal.timeout(20000)});
  const json=await r.json();
  if(want===null)return r.status;
  assert.equal(r.status,want,path+' '+(json.message||r.status));
  return json;
}
async function main(){
  assert.equal((await call('/health')).status,'ok');
  await call('/trips?date=2026-02-30',null,undefined,'GET',400);
  await call('/graph/route?from=A&to=B',null,undefined,'GET',401);
  const users=[];
  for(const name of ['Conducteur','PassagerA','PassagerB']){
    const account={fullName:name,email:name+tag+'@example.org',password};
    await call('/auth/register',null,account,'POST',201);
    users.push((await call('/auth/login',null,account)).token);
  }
  const [d,a,b]=users;
  await call('/profile',a,{phone:'0600000000'},'PUT');
  assert.equal((await call('/profile',a,{preferences:['Musique']},'PUT')).user.phone,'0600000000');
  const from='A'+tag,mid='B'+tag,to='C'+tag;
  const publish=(departureCity,arrivalCity,h)=>call('/trips',d,{departureCity,arrivalCity,departureAt:new Date(Date.now()+3600000*h).toISOString(),price:24,seatsAvailable:1},'POST',201);
  const first=await publish(from,mid,3),second=await publish(mid,to,6);
  const path='/trips?departure='+from+'&arrival='+mid;
  const start=Date.now();
  assert.equal((await call(path+'&maxPrice=24&seats=1')).length,1);
  console.log('Recherche (ms)',Date.now()-start);
  assert.equal((await call(path+'&seats=2')).length,0);
  const route=await call('/graph/route?from='+from+'&to='+to,a);
  assert.equal(route.hops,2);assert.equal(route.estimatedPrice,48);
  const url='/bookings/'+first.id;
  await call(url,d,{},'POST',400);
  const codes=await Promise.all([a,b].map(t=>call(url,t,{},'POST',null)));
  assert.deepEqual([...codes].sort(),[201,409]);
  const winner=[a,b][codes.indexOf(201)];
  const [booking]=await call('/bookings/my',winner);
  await call('/reviews/trip/'+first.id,winner,{rating:5},'POST',403);
  await call('/trips/'+first.id,d,undefined,'DELETE',409);
  await call('/bookings/'+booking.booking_id+'/cancel',winner,{},'PATCH');
  assert.equal((await call(path))[0].seats_available,1);
  for(const t of [first,second])await call('/trips/'+t.id,d,undefined,'DELETE');
  console.log('Parcours API validé. Comptes de démonstration conservés.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
