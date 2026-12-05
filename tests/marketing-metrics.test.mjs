import test from 'node:test';
import assert from 'node:assert/strict';
import {makeMarketingCollector} from '../backend/marketing-metrics.mjs';
import {makeServer} from '../backend/http.mjs';
test('optional collector fails closed, accepts only known event, limits flood, excludes arbitrary metadata',()=>{
 let now=0,rows=[];const opt={now:()=>now,log:r=>rows.push(r)};
 assert.throws(()=>makeMarketingCollector(opt).accept('https://lumevia.millionsnest.com',{version:1,event:'visit'}),/desativada/);
 const c=makeMarketingCollector({...opt,enabled:true});
 assert.throws(()=>c.accept('https://other.example',{version:1,event:'visit'}),/Origem/);
 assert.throws(()=>c.accept('https://lumevia.millionsnest.com',{version:1,event:'visit',name:'private'}),/Evento/);
 assert.throws(()=>c.accept('https://lumevia.millionsnest.com',{version:1,event:'sale'}),/Evento/);
 for(let i=0;i<60;i++)c.accept('https://lumevia.millionsnest.com',{version:1,event:'visit'});
 assert.throws(()=>c.accept('https://lumevia.millionsnest.com',{version:1,event:'visit'}),/Limite/);
 now+=60000;c.accept('https://lumevia.millionsnest.com',{version:1,event:'whatsapp_clicked'});
 assert.deepEqual(rows.at(-1),{severity:'INFO',message:'LUMEVIA_MARKETING_EVENT',event:'whatsapp_clicked',version:1});
});
test('HTTP rejects disabled and forged collection requests and preserves auth',async()=>{
 const rows=[],marketing=makeMarketingCollector({enabled:true,log:r=>rows.push(r)});
 const s=makeServer({verify:async()=>{throw Error()},store:{},marketing});
 await new Promise(r=>s.listen(0,'127.0.0.1',r));
 const base='http://127.0.0.1:'+s.address().port;
 const send=(origin,data,extra={})=>fetch(base+'/api/marketing/events',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json',...extra},body:JSON.stringify(data)});
 try{
  assert.equal((await send('https://other.example',{version:1,event:'visit'})).status,403);
  assert.equal((await send('https://lumevia.millionsnest.com',{version:1,event:'visit',private:'test'})).status,400);
  assert.equal((await send('https://lumevia.millionsnest.com',{version:1,event:'visit'},{'Sec-Fetch-Site':'cross-site'})).status,403);
  assert.equal((await send('https://lumevia.millionsnest.com',{version:1,event:'visit'})).status,202);
  assert.equal(rows.length,1);
  assert.equal((await fetch(base+'/api/studio/projects')).status,401);
 }finally{s.closeAllConnections();await new Promise(r=>s.close(r))}
});
