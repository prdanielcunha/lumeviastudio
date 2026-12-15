import test from 'node:test';
import assert from 'node:assert/strict';
import {quotePairs} from '../public/combos.js';

test('combos follow active products and the current Hub extra only', () => {
  const products = [{id:'cinema', launchCents:100}, {id:'other', launchCents:500}];
  const extras = [{id:'save-the-date', minCents:40}];
  assert.deepEqual(quotePairs({products,extras}).map(x=>x.total), [140]);
  extras[0].minCents = 99;
  assert.equal(quotePairs({products,extras})[0].total, 199);
  assert.deepEqual(quotePairs({products,extras:[]}), []);
  assert.deepEqual(quotePairs({products:[],extras}), []);
  assert.deepEqual(quotePairs(null), []);
});
