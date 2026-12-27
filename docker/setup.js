// Le premier utilisateur est créé depuis localhost, une fois le primaire élu.
const admin=db.getSiblingDB('admin');
const adminPwd=process.env.MONGO_ADMIN;
let ready=false;
try { const result=admin.auth('siteAdmin',adminPwd); ready=result===1||result.ok===1; } catch {}
if (!ready) {
  const hello=admin.runCommand({hello:1});
  if (!hello.setName) {
    admin.runCommand({replSetInitiate:{_id:'rs0',members:[
      {_id:0,host:'mongo:27017',priority:2},
      {_id:1,host:'mongo2:27017'}, {_id:2,host:'mongo3:27017'}
    ]}});
    quit(1);
  }
  if(!hello.setName || !hello.isWritablePrimary) quit(1);
  admin.createUser({user:'siteAdmin',pwd:adminPwd,roles:['root']});
  admin.auth('siteAdmin',adminPwd);
}
if(!admin.getUser('app_mongo')){
  admin.createUser({user:'app_mongo',pwd:process.env.MONGO_PASSWORD,roles:[{role:'readWrite',db:'campusride'}]});
}
