const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const server = fs.readFileSync(path.join(root, 'server.cjs'), 'utf8');
const worker = fs.readFileSync(path.join(root, 'sites-worker/index.js'), 'utf8');
const slice = (text, start, end) => { const a=text.indexOf(start); const b=text.indexOf(end,a+start.length); assert(a>=0&&b>a,`Source boundary missing: ${start}`); return text.slice(a,b); };
function game(extra='', result='') {
  const code=slice(html,'const STORAGE_KEY','const TRACK_LOOPS')+slice(html,'const PAINT_COLORS','// 3. PERSISTENCE & ONLINE LEADERBOARD').replace(/\/\/ ============================================================\s*$/,'')+slice(html,'function defaultSave()','loadSave();');
  const storage=new Map(); const localStorage={getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v)};
  return vm.runInNewContext(code+'\n'+extra+'\n'+result,{localStorage,console});
}
function roomRuntime(which='local') {
  const isLocal=which==='local'; let now=100000;
  const FakeDate=class extends Date {static now(){return now;}};
  const source=isLocal?slice(server,'const rooms=','setInterval('):slice(worker,'const limit=','let init;');
  const ctx=vm.createContext({crypto,Date:FakeDate});
  vm.runInContext(source+(isLocal?'\nglobalThis.call=action;':'\nconst rooms=new Map();globalThis.call=b=>action(b,rooms);'),ctx);
  return {call:b=>JSON.parse(JSON.stringify(ctx.call(b))),advance:ms=>{now+=ms;}};
}
function lobby(which='local') {const r=roomRuntime(which);const a=r.call({op:'create',name:'Host'});const b=r.call({op:'join',code:a.code,name:'Guest'});const op=(p,op,params={})=>r.call({op,code:a.code,key:p.key,...params});return {r,a,b,op};}
module.exports={assert,html,server,worker,root,slice,game,roomRuntime,lobby};
