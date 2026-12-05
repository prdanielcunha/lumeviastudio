import test from 'node:test';import assert from 'node:assert/strict';import {prepareMarketingRelease} from '../scripts/prepare-marketing-release.mjs';
const html='<body data-marketing-enabled="false">';
const base={ok:true,service:'lumevia-api'};
test('Hosting only enables optional measurement from confirmed API release',()=>{
 assert.deepEqual(prepareMarketingRelease(html,base),{enabled:false,html});
 assert.deepEqual(prepareMarketingRelease(html,{...base,marketingEnabled:false}),{enabled:false,html});
 assert.equal(prepareMarketingRelease(html,{...base,marketingEnabled:true,release:'a'.repeat(40)}).html,'<body data-marketing-enabled="true">');
 assert.throws(()=>prepareMarketingRelease(html,{...base,marketingEnabled:true,release:'dev'}));
 assert.throws(()=>prepareMarketingRelease(html,{ok:true,service:'other',marketingEnabled:true}));
 assert.throws(()=>prepareMarketingRelease('<body>',base));
});