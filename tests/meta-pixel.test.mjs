import test from 'node:test';
import assert from 'node:assert/strict';
import {isMetaPixelId,isMetaStorefront,META_CONSENT_KEY,mountMetaPixel} from '../public/meta-pixel.js';

test('Meta Pixel accepts only numerical IDs and never tracks guest or admin routes',()=>{
  assert.equal(META_CONSENT_KEY,'lumevia-meta-pixel-consent-v2');
  for(const id of ['','123','abc123456789','123456789012345<script>'])assert.equal(isMetaPixelId(id),false);
  assert.equal(isMetaPixelId('123456789012345'),true);
  assert.equal(isMetaStorefront('/'),true);
  for(const path of ['/c/demo/','/c/client/','/studio/','/criar/','/privacidade/'])assert.equal(isMetaStorefront(path),false);
});
test('Meta tracking fails closed without a configured ID and does not access consent DOM',()=>{
  let read=false;
  const root={body:{dataset:{metaPixelId:''}},getElementById(){read=true;throw Error('DOM accessed')}};
  const win={localStorage:{getItem(){throw Error('storage accessed')}},location:{pathname:'/'}};
  assert.equal(mountMetaPixel({root,win}),null);
  assert.equal(read,false);
  assert.equal(mountMetaPixel({root,win,pixelId:'123456789012345',pathname:'/c/demo/'}),null);
  assert.equal(read,false);
});

test('Lumévia product contract is additive and cannot be overridden', async () => {
  const {metaProductData} = await import('../public/meta-pixel.js');
  assert.deepEqual(metaProductData({channel:'whatsapp',placement:'hero',product:'other'}),{channel:'whatsapp',placement:'hero',product:'lumevia',content_category:'lumevia'});
});
