import test from'node:test';import assert from'node:assert/strict';import{settings,projection,assetRecord,MAX}from'../backend/core.mjs';import{makeServer}from'../backend/http.mjs';const id='12345678-1234-4abc-8abc-123456789abc';
test('runtime target fails closed',()=>{assert.throws(()=>settings({FIREBASE_PROJECT_ID:'millionsnest',LUMEVIA_DATABASE_ID:'(default)'}));assert.throws(()=>settings({FIREBASE_PROJECT_ID:'millionsnest',LUMEVIA_DATABASE_ID:'lumevia',LUMEVIA_ENABLE_MEDIA:'true',LUMEVIA_BUCKET:'other'}));assert.equal(settings({FIREBASE_PROJECT_ID:'millionsnest',LUMEVIA_DATABASE_ID:'lumevia'}).media,false)});
test('projection excludes internal data and media is bounded',()=>{const p=projection({id,product:'Magic',status:'Produção',client:'private',price:100,operations:{brief:'private'}},'customer');assert(!JSON.stringify(p).includes('private'));assert.equal(p.price,undefined);const b=Buffer.from([137,80,78,71,13,10,26,10,0]);assert.equal(assetRecord(id,b,'image/png').bytes,9);assert.throws(()=>assetRecord(id,b,'video/mp4'));assert.throws(()=>assetRecord(id,Buffer.alloc(MAX+1),'image/png'))});
test('HTTP denies guest and non-admin, customer sees only own projection',async()=>{let owner;const s=makeServer({verify:async t=>({uid:t,firebase:{sign_in_provider:t==='anonymous'?'anonymous':'google.com'}}),store:{admin:async u=>u==='admin',orders:async u=>{owner=u;return[{id,title:'Magic',status:'Produção',internal:'secret'}]},projects:async()=>[],assign:async()=>{}}});await new Promise(r=>s.listen(0,'127.0.0.1',r));const root='http://127.0.0.1:'+s.address().port,call=(p,t)=>fetch(root+p,{headers:t?{Authorization:'Bearer '+t}:{}});try{assert.equal((await call('/healthz')).status,200);assert.equal((await call('/api/me/orders')).status,401);assert.equal((await call('/api/me/orders','anonymous')).status,403);const p=await(await call('/api/me/orders','customer')).json();assert.equal(owner,'customer');assert.equal(p.orders[0].internal,undefined);assert.equal((await call('/api/studio/projects','customer')).status,403);assert.equal((await call('/api/studio/assets?project='+id,'admin')).status,503)}finally{s.closeAllConnections();await new Promise(r=>s.close(r))}});
test('RSVP accepts a private guest token and keeps general API authorization', async () => {
  const invite = '123e4567-e89b-42d3-a456-426614174000';
  const records = new Map();
  const server = makeServer({ store: {
    async saveGuestRsvp(id, response) { assert.equal(id, invite); records.set(response.guestId, response); },
  } }).listen(0, '127.0.0.1');
  try {
    await new Promise(resolve => server.once('listening', resolve));
    const url = 'http://127.0.0.1:' + server.address().port + '/api/invites/' + invite + '/rsvp';
    const body = { token:'a'.repeat(64), name:' Convidado ', attending:true, partySize:2 };
    const send = (data, origin = 'https://lumevia.millionsnest.com') => fetch(url, {
      method:'POST', headers:{origin, 'content-type':'application/json'}, body:JSON.stringify(data),
    });
    assert.equal((await send(body, 'https://example.org')).status, 403);
    assert.equal((await send({...body, partySize:11})).status, 400);
    assert.equal((await send(body)).status, 200);
    assert.equal((await send({...body, attending:false, partySize:0})).status, 200);
    assert.equal(records.size, 1);
    const [answer] = records.values();
    assert.deepEqual({ ...answer, guestId:undefined }, {
      guestId:undefined, name:'Convidado', attending:false, partySize:0,
    });
    assert.match(answer.guestId, /^guest-[a-f0-9]{64}$/);
    assert.ok(!answer.guestId.includes(body.token));
    assert.equal((await fetch(url)).status, 401);
  } finally { server.close(); }
});
