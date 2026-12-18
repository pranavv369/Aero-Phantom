const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("worker returns host and guest identities",()=>{const {a,b}=lobby('worker');assert(a.host&&!b.host);assert.notEqual(a.id,b.id);});

test("worker room codes have expected format",()=>{assert.match(roomRuntime('worker').call({op:'create'}).code,/^[A-F0-9]{8}$/);});

test("worker public player records omit keys",()=>{const {b}=lobby('worker');assert(b.players.every(p=>!Object.hasOwn(p,'key')));});

test("worker rejects invalid room keys",()=>{const {r,a}=lobby('worker');assert.throws(()=>r.call({op:'ready',code:a.code,key:'no'}),/Room expired/);});

test("worker preserves permitted paint",()=>{const a=roomRuntime('worker').call({op:'create',color:'#abcdef'});assert.equal(a.players[0].color,'#abcdef');});

test("worker validates finish type",()=>{const a=roomRuntime('worker').call({op:'create',finishType:'invalid'});assert.equal(a.players[0].finishType,'gloss');});

test("worker retains numeric race number",()=>{const a=roomRuntime('worker').call({op:'create',numberText:'123',raceNum:true});assert.equal(a.players[0].numberText,'123');assert.equal(a.players[0].raceNum,true);});

test("worker rejects nonnumeric race number",()=>{const a=roomRuntime('worker').call({op:'create',numberText:'abc'});assert.equal(a.players[0].numberText,undefined);});

test("worker requires two racers",()=>{const r=roomRuntime('worker'),a=r.call({op:'create'});r.call({op:'ready',code:a.code,key:a.key});assert.throws(()=>r.call({op:'start',code:a.code,key:a.key}),/All racers/);});

test("worker map change clears ready flags",()=>{const {a,b,op}=lobby('worker');op(a,'ready');op(b,'ready');assert(op(a,'map',{city:1}).players.every(p=>!p.ready));});

test("worker ignores movement before countdown",()=>{const {a,b,op}=lobby('worker');op(a,'ready');op(b,'ready');op(a,'start');assert.equal(op(a,'sync',{z:100}).players[0].z,0);});

test("worker clamps race speed and positions",()=>{const {r,a,b,op}=lobby('worker');op(a,'ready');op(b,'ready');op(a,'start');r.advance(5000);const p=op(a,'sync',{z:20,speed:999,x:99,y:99}).players[0];assert.equal(p.speed,110);assert.equal(p.x,16);assert.equal(p.y,20);});

test("worker does not allow backwards progress",()=>{const {r,a,b,op}=lobby('worker');op(a,'ready');op(b,'ready');op(a,'start');r.advance(5000);op(a,'sync',{z:20});r.advance(100);assert.equal(op(a,'sync',{z:1}).players[0].z,20);});

test("worker rejects joining active race",()=>{const {r,a,b,op}=lobby('worker');op(a,'ready');op(b,'ready');op(a,'start');assert.throws(()=>r.call({op:'join',code:a.code}),/Room full or racing/);});

test("worker transfers host after lobby leave",()=>{const {a,b,op}=lobby('worker');op(a,'leave');assert(op(b,'ready').host);});
