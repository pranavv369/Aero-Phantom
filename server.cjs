const http=require('node:http'),crypto=require('node:crypto'),path=require('node:path'),fs=require('node:fs');
const rooms=new Map(), limit=10000;
const token=()=>crypto.randomBytes(16).toString('hex');
function reject(message){throw Error(message)}
function action(b){
 const now=Date.now();
 let room=rooms.get(b.code),p;
 if(b.op==='create'){
   if(rooms.size>=250)reject('Server full');
   const code=crypto.randomBytes(4).toString('hex').toUpperCase();room={code,city:0,phase:'lobby',players:[],removed:new Set()};rooms.set(code,room);
 }
 if(!room)reject('Room not found');
 if(b.op==='create'||b.op==='join'){
   if(room.phase!=='lobby'||room.players.length>=4)reject('Room full or racing');
   const name=String(b.name||'Driver').replace(/[<>&"']/g,'').trim().slice(0,18)||'Driver';
   const car=Number.isInteger(b.car)&&b.car>=0&&b.car<18?b.car:0,color=/^#[0-9a-f]{6}$/i.test(b.color)?b.color:'#f1f5f9';
   p={name,car,color,finishType:["chrome","matte","gloss"].includes(b.finishType)?b.finishType:"gloss",rim:/^#[0-9a-f]{6}$/i.test(b.rim)?b.rim:"#cbd5e1",stripes:["white","black","gold"].includes(b.stripes)?b.stripes:"none",glass:['dark','bronze','smoke','blue'].includes(b.glass)?b.glass:'dark',numberText:/^\d{1,3}$/.test(b.numberText)?String(b.numberText):undefined,raceNum:b.raceNum===true,wing:b.wing===true,speed:0,key:token(),id:token().slice(0,8),z:0,x:0,y:0,ready:false,seen:now};room.players.push(p);
 }else{p=room.players.find(v=>v.key===b.key);if(!p)reject('Room expired');}
 const host=room.players.find(v=>!v.left)===p;p.seen=now;if(b.op==='sync'&&room.phase==='race'&&!p.quit)p.left=false;
 if(b.op==='map'&&host&&room.phase==='lobby'&&[0,1,2].includes(b.city)){room.city=b.city;room.players.forEach(v=>v.ready=false);}
 if(b.op==='ready'&&room.phase==='lobby')p.ready=typeof b.ready==='boolean'?b.ready:!p.ready;
 if(b.op==='start'&&host&&room.phase==='lobby'){
   if(room.players.length<2||room.players.some(v=>!v.ready))reject('All racers must be ready');
   room.phase='race';room.start=now+4500;room.lanes=room.players.length+2;room.players.forEach((v,i)=>{v.x=(i-(room.lanes-1)/2)*3.4;v.speed=0;});
 }
 if(b.op==='sync'&&room.phase==='race'&&now>=room.start&&!p.finish&&!p.left){
   const elapsed=(now-room.start)/1000;
   const z=Math.min(limit,p.z+Math.max(0,now-(p.tick||room.start))*.11+1,Number(b.z));
   if(Number.isFinite(z)){p.z=Math.max(p.z,z);p.tick=now;}
   for(const f of ['boostPower', 'jetValve', 'liftValve', 'liftLoad', 'vectorBank', 'yaw', 'roll', 'pitch']){const n=Number(b[f]);p[f]=Number.isFinite(n)?Math.max(-10,Math.min(10,n)):0;}p.speed=Math.max(0,Math.min(110,Number(b.speed)||0));p.x=Math.max(-16,Math.min(16,Number(b.x)||0));p.y=Math.max(0,Math.min(20,Number(b.y)||0));
   if(Number.isInteger(b.hit)&&b.hit>=0&&95+b.hit*60<=limit&&Math.abs(95+b.hit*60+elapsed*13-p.z)<55)room.removed.add(b.hit);
   if(p.z>=limit){p.finish=now-room.start;p.speed=0;room.closeAt??=now+45000;}
 }
 if(b.op==='leave'){p.left=true;p.quit=true;}
 for(const v of room.players)if(now-v.seen>20000)v.left=true;
 if(room.phase==='race'&&(now>=room.closeAt||room.players.every(v=>v.finish||v.left)))room.phase='results';
 if(room.phase==='lobby')room.players=room.players.filter(v=>!v.left);
 if(b.op==='rematch'&&host&&room.phase==='results'){
   room.phase='lobby';delete room.closeAt;delete room.start;room.players=room.players.filter(v=>!v.left);room.removed.clear();room.players.forEach(v=>Object.assign(v,{ready:false,z:0,y:0,finish:0,tick:0}));
 }
 return {code:room.code,key:p.key,id:p.id,host:room.players.find(v=>!v.left)===p,city:room.city,phase:room.phase,lanes:room.lanes,elapsed:now-(room.start||now),serverTime:now,startAt:room.start||0,removed:[...room.removed],players:room.players.map(({id,name,car,color,finishType,rim,stripes,glass,numberText,raceNum,wing,speed,z,x,y,boostPower,jetValve,liftValve,liftLoad,vectorBank,yaw,roll,pitch,finish,ready,left,tick})=>({ageMs:tick?Math.max(0,now-tick):0,id,name,car,color,finishType,rim,stripes,glass,numberText,raceNum,wing,speed,z,x,y,boostPower,jetValve,liftValve,liftLoad,vectorBank,yaw,roll,pitch,finish,ready,left}))};
}
setInterval(()=>{for(const [k,r] of rooms)if(!r.players.some(p=>Date.now()-p.seen<90000))rooms.delete(k)},30000).unref();
http.createServer(async(req,res)=>{
 res.setHeader('Cache-Control','no-store');
 if(req.url==='/room'&&req.method==='POST'){
  try{let data='';for await(const chunk of req){data+=chunk;if(data.length>2048)reject('Request too large');}
   res.setHeader('Content-Type','application/json');res.end(JSON.stringify(action(JSON.parse(data))));
  }catch(e){res.writeHead(400);res.end(JSON.stringify({error:e.message}));}return;
 }
 if(req.method==='GET'&&req.url.split('?')[0]==='/'){res.setHeader('Content-Type','text/html; charset=utf-8');fs.createReadStream(path.join(__dirname,'index.html')).pipe(res);return;}
 res.writeHead(404);res.end();
}).listen(Number(process.env.PORT||8442),'0.0.0.0');
