const {test}=require('node:test');
const {assert,html,server,worker,root,slice,game,roomRuntime,lobby}=require('./helpers.cjs');

test("city IDs are stable and unique",()=>{assert.equal(game('','CITIES.map(c=>c.id).join(",")'),'0,1,2');});

test("city labels are present",()=>{assert.equal(game('','CITIES.map(c=>c.name).join(",")'),'Bangalore,Chennai,Kovai');});

test("weather weights sum to one",()=>{assert(game('','CITIES.every(c=>Math.abs(c.weatherOdds.reduce((a,b)=>a+b,0)-1)<1e-8 && c.weatherOdds.every(v=>v>=0))'));});

test("garage IDs match array indices",()=>{assert(game('','VEHICLES.length===18 && VEHICLES.every((v,i)=>v.id===i)'));});

test("starter car is free",()=>{assert.equal(game('','VEHICLES[0].price'),0);});

test("garage names are unique",()=>{assert(game('','new Set(VEHICLES.map(v=>v.name)).size===VEHICLES.length'));});

test("vehicle dimensions are positive",()=>{assert(game('','VEHICLES.every(v=>v.hw>0&&v.len>0)'));});

test("paint palette uses valid hex colors",()=>{assert(game('','PAINT_COLORS.every(c=>/^#[0-9a-f]{6}$/i.test(c))'));});

test("rim palette uses valid hex colors",()=>{assert(game('','RIM_COLORS.every(c=>/^#[0-9a-f]{6}$/i.test(c))'));});

test("mode IDs are unique",()=>{assert(game('','new Set(MODES.map(m=>m.id)).size===MODES.length'));});

test("camera configurations have valid horizons",()=>{assert(game('','CAMERAS.every(c=>c.F>0&&c.horizon>0&&c.horizon<1)'));});

test("clamp respects both boundaries",()=>{assert.equal(game('','[clamp(-2,0,10),clamp(4,0,10),clamp(12,0,10)].join()'),'0,4,10');});

test("linear interpolation reaches endpoints",()=>{assert.equal(game('','[lerp(10,20,0),lerp(10,20,.5),lerp(10,20,1)].join()'),'10,15,20');});

test("seeded generator is reproducible",()=>{assert(game('const a=mulberry32(42),b=mulberry32(42);','Array.from({length:20},()=>a()===b()).every(Boolean)'));});

test("fresh save grants starter car and coins",()=>{assert(game('const s=defaultSave();','s.coins===250&&s.owned.join()==="0"&&s.selectedCar===0'));});

test("save migration removes invalid garage IDs",()=>{assert(game('localStorage.setItem(STORAGE_KEY,JSON.stringify({owned:[0,0,999],selectedCar:999}));loadSave();','SAVE.owned.join()==="0"&&SAVE.selectedCar===0'));});
