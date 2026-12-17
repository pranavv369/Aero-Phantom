const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("room creation returns a lobby and host",()=>{const r=roomRuntime();const a=r.call({op:'create'});assert.match(a.code,/^[0-9A-F]{8}$/);assert.equal(a.phase,'lobby');assert.equal(a.host,true);});
