const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("worker returns host and guest identities",()=>{const {a,b}=lobby('worker');assert(a.host&&!b.host);assert.notEqual(a.id,b.id);});
