const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("local server parses as JavaScript",()=>{new (require('node:vm').Script)(server);});

test("worker parses as an ES module",()=>{const {spawnSync}=require('node:child_process');const r=spawnSync(process.execPath,['--input-type=module','--check'],{input:worker});assert.equal(r.status,0,String(r.stderr));});

test("inline game script parses as JavaScript",()=>{new (require('node:vm').Script)(slice(html,'<script>','</script>').slice(8));});
