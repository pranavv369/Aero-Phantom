const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("local server parses as JavaScript",()=>{new (require('node:vm').Script)(server);});
