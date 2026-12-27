const fs=require('node:fs'), {randomBytes}=require('node:crypto');
const keys=['POSTGRES_PASSWORD','POSTGRES_APP_PASSWORD','REPLICATION_PASSWORD','NEO4J_PASSWORD','GRAPH_PASSWORD','MONGO_ADMIN','MONGO_PASSWORD','JWT_SECRET','MONGO_KEY'];
const data=keys.map(k=>k+'='+randomBytes(k==='MONGO_KEY'?256:32).toString('hex')).join('\n')+'\n';
if(!fs.existsSync('.env')) fs.writeFileSync('.env',data,{flag:'wx',mode:0o600});
else console.log('Configuration existante conservée.');
