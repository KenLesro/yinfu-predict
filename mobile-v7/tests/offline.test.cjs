const test=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const vm=require('node:vm');
function setup(scope='https://example.com/yinfu/mobile-v7/dist/'){
  const handlers={},deleted=[],added=[];
  const state={claimed:0,skipped:0,network:0,cache:'cached asset'};
  const ownPrefix='shenji-v7:'+new URL(scope).pathname+':';
  const context={URL,Set,Promise,
    self:{registration:{scope},location:{origin:new URL(scope).origin},
      addEventListener:(type,callback)=>handlers[type]=callback,
      clients:{claim:async()=>{state.claimed++;}},skipWaiting:()=>{state.skipped++;}},
    caches:{open:async name=>{state.cacheName=name;return {addAll:async urls=>{added.push(...urls);},match:async()=>state.cache};},
      keys:async()=>['unrelated-app','shenji-v7:/other/dist/:old',ownPrefix+'old',state.cacheName],
      delete:async name=>{deleted.push(name);return true;}},
    fetch:async()=>{state.network++;return 'network asset';}}
  vm.runInNewContext(fs.readFileSync(path.resolve(__dirname,'../dist/sw.js'),'utf8'),context);
  return {handlers,state,added,deleted,ownPrefix};
}
test('offline install precaches the complete local app at its actual subdirectory',async()=>{
  const t=setup();let finished;
  t.handlers.install({waitUntil:promise=>finished=promise});await finished;
  assert.equal(t.added.length,10);
  assert.ok(t.added.includes('https://example.com/yinfu/mobile-v7/dist/vendor/lunar-1.6.12.js'));
  for(const url of t.added)assert.ok(url.startsWith('https://example.com/yinfu/mobile-v7/dist/'));
  t.handlers.activate({waitUntil:promise=>finished=promise});await finished;
  assert.deepEqual(t.deleted,[t.ownPrefix+'old']);assert.equal(t.state.claimed,1);
});
test('offline fetch handles only its own assets, with a cache-miss fallback',async()=>{
  const t=setup();let response;
  const event=url=>({request:{method:'GET',url},respondWith:promise=>response=promise});
  t.handlers.fetch(event('https://example.com/yinfu/mobile-v7/dist/'));
  assert.equal(await response,'cached asset');assert.equal(t.state.network,0);
  response=null;t.handlers.fetch(event('https://elsewhere.test/file'));assert.equal(response,null);
  t.handlers.fetch(event('https://example.com/private.json'));assert.equal(response,null);
  t.state.cache=undefined;t.handlers.fetch(event('https://example.com/yinfu/mobile-v7/dist/app.js'));
  assert.equal(await response,'network asset');assert.equal(t.state.network,1);
});
test('new offline versions activate only after an explicit update action',()=>{
  const t=setup();assert.equal(t.state.skipped,0);
  t.handlers.message({data:{type:'OTHER'}});assert.equal(t.state.skipped,0);
  t.handlers.message({data:{type:'ACTIVATE_UPDATE'}});assert.equal(t.state.skipped,1);
});
