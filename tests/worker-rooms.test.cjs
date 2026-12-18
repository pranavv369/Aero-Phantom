const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("worker returns host and guest identities",()=>{const {a,b}=lobby('worker');assert(a.host&&!b.host);assert.notEqual(a.id,b.id);});

test("worker room codes have expected format",()=>{assert.match(roomRuntime('worker').call({op:'create'}).code,/^[A-F0-9]{8}$/);});

test("worker public player records omit keys",()=>{const {b}=lobby('worker');assert(b.players.every(p=>!Object.hasOwn(p,'key')));});
