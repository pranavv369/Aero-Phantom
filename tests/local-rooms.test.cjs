const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("room creation returns a lobby and host",()=>{const r=roomRuntime();const a=r.call({op:'create'});assert.match(a.code,/^[0-9A-F]{8}$/);assert.equal(a.phase,'lobby');assert.equal(a.host,true);});

test("second player joins as guest",()=>{const {a,b}=lobby();assert.equal(b.host,false);assert.notEqual(a.key,b.key);assert.equal(b.players.length,2);});

test("unknown rooms are rejected",()=>{assert.throws(()=>roomRuntime().call({op:'join',code:'BAD'}),/Room not found/);});

test("invalid player keys are rejected",()=>{const {r,a}=lobby();assert.throws(()=>r.call({op:'ready',code:a.code,key:'bad'}),/Room expired/);});

test("room capacity is four racers",()=>{const {r,a}=lobby();for(let i=0;i<2;i++)r.call({op:'join',code:a.code});assert.throws(()=>r.call({op:'join',code:a.code}),/Room full/);});

test("driver name strips markup characters",()=>{const a=roomRuntime().call({op:'create',name:'<A>&'});assert.equal(a.players[0].name,'A');});

test("invalid car and paint use defaults",()=>{const a=roomRuntime().call({op:'create',car:99,color:'invalid'});assert.equal(a.players[0].car,0);assert.equal(a.players[0].color,'#f1f5f9');});

test("ready operation toggles state",()=>{const {a,op}=lobby();assert.equal(op(a,'ready').players[0].ready,true);assert.equal(op(a,'ready').players[0].ready,false);});

test("guest cannot select map",()=>{const {b,op}=lobby();assert.equal(op(b,'map',{city:2}).city,0);});

test("host map change resets readiness",()=>{const {a,b,op}=lobby();op(a,'ready');op(b,'ready');const res=op(a,'map',{city:2});assert.equal(res.city,2);assert(res.players.every(p=>!p.ready));});

test("start requires all players ready",()=>{const {a,op}=lobby();assert.throws(()=>op(a,'start'),/All racers must be ready/);});

test("ready racers can start a race",()=>{const {a,b,op}=lobby();op(a,'ready');op(b,'ready');const res=op(a,'start');assert.equal(res.phase,'race');assert.equal(res.lanes,4);});

test("leaving lobby transfers host",()=>{const {a,b,op}=lobby();op(a,'leave');const res=op(b,'ready');assert.equal(res.host,true);assert.equal(res.players.length,1);});
