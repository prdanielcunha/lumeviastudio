import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, commercialCatalog } from '../public/catalog.js';
const source=JSON.parse(readFileSync(new URL('../config/lumevia-pricing.v1.json',import.meta.url),'utf8'));
const html=readFileSync(new URL('../public/catalogo/index.html',import.meta.url),'utf8');
test('catálogo e preços públicos correspondem à referência comercial',()=>{
  assert.deepEqual(commercialCatalog,source);
  assert.deepEqual(JSON.parse(readFileSync(new URL('../public/pricing.json',import.meta.url),'utf8')),source);
  assert.equal(catalog.length,source.products.length);
  for(const [i,p] of source.products.entries()){assert.equal(catalog[i].name,p.name);assert.equal(Math.round(catalog[i].price*100),p.launchCents);}
  for(const p of source.products.filter(p=>source.policy.publicFormats.includes(p.id))){const v='R$ '+(p.launchCents/100).toFixed(2).replace('.',',');assert.ok(html.includes('data-pricing="'+p.id+'"><span>A partir de</span><strong>'+v+'</strong>'));}
});

test('catálogo expandido preserva seis valores e adicionais oficiais',()=>{
  for(const p of source.products){const row=html.match(new RegExp('<li class="catalog-row" data-catalog-product="'+p.id+'">([\\s\\S]*?)</li>'));assert.ok(row,p.id);assert.ok(row[1].includes('R$ '+(p.launchCents/100).toFixed(2).replace('.',',')));}
  for(const [i,p] of source.extras.entries()){const row=html.match(new RegExp('<li data-catalog-extra="'+i+'">([\\s\\S]*?)</li>'));assert.ok(row,p.name);assert.ok(row[1].includes('R$ '+(p.minCents/100).toFixed(2).replace('.',',')));if(p.maxCents)assert.ok(row[1].includes('R$ '+(p.maxCents/100).toFixed(2).replace('.',',')));}
});

test('lançamento aprovado preserva referência anterior e preços em destaque',()=>{assert.deepEqual(source.products.map(p=>p.launchCents),[2990,4490,5990,9990,14990,18990]);for(const p of source.products){const row=html.match(new RegExp('<li class="catalog-row" data-catalog-product="'+p.id+'">([\\s\\S]*?)</li>'));assert.ok(row[1].includes('<s>R$ '+(p.previousLaunchCents/100).toFixed(2).replace('.',',')+'</s>'));}assert.ok(html.includes('id="whatsapp-direct"'));});
