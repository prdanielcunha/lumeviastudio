import fs from 'node:fs';
import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
export function prepareMarketingRelease(html,health){
 assert.equal(health?.ok,true);assert.equal(health?.service,'lumevia-api');
 const enable=health.marketingEnabled===true;
 if(enable)assert.match(health.release,/^[a-f0-9]{40}$/);
 const source='data-marketing-enabled="false"';
 assert.equal(html.split(source).length,2,'Expected a single disabled source flag');
 return {enabled:enable,html:enable?html.replace(source,'data-marketing-enabled="true"'):html};
}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){
 const health=JSON.parse(fs.readFileSync(process.argv[2],'utf8'));
 let result;
 for(const path of ['public/index.html','public/catalogo/index.html']){
  result=prepareMarketingRelease(fs.readFileSync(path,'utf8'),health);
  fs.writeFileSync(path,result.html);
 }
 console.log(result.enabled?'true':'false');
}
