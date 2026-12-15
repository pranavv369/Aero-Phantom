const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("city IDs are stable and unique",()=>{assert.equal(game('','CITIES.map(c=>c.id).join(",")'),'0,1,2');});

test("city labels are present",()=>{assert.equal(game('','CITIES.map(c=>c.name).join(",")'),'Bangalore,Chennai,Kovai');});
