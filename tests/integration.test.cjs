const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("local server parses as JavaScript",()=>{new (require('node:vm').Script)(server);});

test("worker parses as an ES module",()=>{const {spawnSync}=require('node:child_process');const r=spawnSync(process.execPath,['--input-type=module','--check'],{input:worker});assert.equal(r.status,0,String(r.stderr));});

test("inline game script parses as JavaScript",()=>{new (require('node:vm').Script)(slice(html,'<script>','</script>').slice(8));});

test("game HTML declares its title and language",()=>{assert.match(html,/<html lang="en">/);assert.match(html,/<title>Aero Phantom<\/title>/);});

test("game layers have distinct canvas IDs",()=>{for(const id of ['c','world','effects'])assert.equal((html.match(new RegExp('<canvas id="'+id+'"','g'))||[]).length,1);});

test("decorative canvases are hidden from assistive technology",()=>{for(const id of ['world','effects'])assert.match(html,new RegExp('<canvas id="'+id+'" aria-hidden="true"'));});

test("client declares reduced motion preference styling",()=>{assert.match(html,/prefers-reduced-motion:reduce/);});

test("client contains keyboard focus styling",()=>{assert.match(html,/\.btn:focus-visible/);});

test("audio attribution notice is retained",()=>{assert(html.includes('Audio attribution')&&html.includes('CC BY 3.0'));});

test("client and local server share room route",()=>{assert(html.includes("fetch('/room")&&server.includes("req.url==='/room'"));});

test("worker declares database room table and revisions",()=>{assert(worker.includes('CREATE TABLE IF NOT EXISTS live_rooms')&&worker.includes('rev=rev+1'));});

test("worker declares no-store room responses",()=>{assert(worker.includes("'Cache-Control':'no-store'"));});

test("local server documents configurable port in source",()=>{assert(server.includes('process.env.PORT||8442'));});

test("worker serves an embedded Aero Phantom page",()=>{const page=JSON.parse(worker.slice(worker.indexOf('const page=')+11).trim().replace(/;$/,''));assert.match(page,/<title>Aero Phantom<\/title>/);assert(page.includes("fetch('/room"));});
