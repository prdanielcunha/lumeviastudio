import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { catalog, commercialCatalog } from '../public/catalog.js';
const source=JSON.parse(readFileSync(new URL('../config/lumevia-pricing.v1.json',import.meta.url),'utf8'));
const html=readFileSync(new URL('../public/index.html',import.meta.url),'utf8');
test('catálogo e preços públicos correspondem à referência comercial',()=>{
  assert.deepEqual(commercialCatalog,source);
  assert.deepEqual(JSON.parse(readFileSync(new URL('../public/pricing.json',import.meta.url),'utf8')),source);
  assert.equal(catalog.length,source.products.length);
  for(const [i,p] of source.products.entries()){assert.equal(catalog[i].name,p.name);assert.equal(Math.round(catalog[i].price*100),p.launchCents);}
  for(const p of source.products.filter(p=>source.policy.publicFormats.includes(p.id))){const v='R$ '+(p.launchCents/100).toFixed(2).replace('.',',');assert.ok(html.includes('data-pricing="'+p.id+'"><span>A partir de</span><strong>'+v+'</strong>'));}
});
