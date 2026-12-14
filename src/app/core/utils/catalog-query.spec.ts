// @ts-nocheck -- node-run self-check, outside the Angular build
// Self-check, runs without a test runner: `node src/app/core/utils/catalog-query.spec.ts`
import assert from 'node:assert/strict';
import { filterProducts, matchesQuery, normalizeArabic, sortProducts, stockOf, totalStock } from './catalog-query.ts';

const base = { slug: '', description: 'جلد طبيعي', images: [], material: '', sole: '', origin: '', isNew: false, createdAt: '' };
const products = [
  { ...base, id: 'a', sku: 'ARB-BOT-001', variants: [{ sku: 'ARB-BOT-001-BRN-42', color: 'بني', size: 42, stock: 4 }, { sku: 'ARB-BOT-001-BRN-43', color: 'بني', size: 43, stock: 0 }], name: 'بوت جلد', type: 'boots', gender: 'men', price: 4000, colors: [{ name: 'بني', hex: '' }], sizes: [42, 43], soldCount: 5 },
  { ...base, id: 'b', sku: 'ARB-SDL-002', variants: [], name: 'صندل', type: 'sandals', gender: 'unisex', price: 1000, colors: [{ name: 'أسود', hex: '' }], sizes: [38], soldCount: 50 },
  { ...base, id: 'c', sku: 'ARB-FRM-003', variants: [], name: 'كعب', type: 'formal', gender: 'women', price: 2000, colors: [{ name: 'أسود', hex: '' }], sizes: [37], soldCount: 9 },
] as any[];
const none = { types: [], genders: [], sizes: [], colors: [], maxPrice: null };

assert.equal(normalizeArabic('أحذيةٌ'), 'احذيه');
assert.ok(matchesQuery(products[0], 'بوت  بني'));
assert.ok(matchesQuery(products[1], 'اسود'), 'hamza-less spelling should match');
assert.ok(!matchesQuery(products[0], ''));
assert.deepEqual(filterProducts(products, { ...none, genders: ['women'] }).map((p) => p.id), ['b', 'c']);
assert.deepEqual(filterProducts(products, { ...none, colors: ['أسود'], maxPrice: 1500 }).map((p) => p.id), ['b']);
assert.deepEqual(filterProducts(products, { ...none, sizes: [43] }).map((p) => p.id), ['a']);
assert.deepEqual(sortProducts(products, 'price-asc').map((p) => p.id), ['b', 'c', 'a']);
assert.deepEqual(sortProducts(products, 'best-selling').map((p) => p.id), ['b', 'c', 'a']);
assert.ok(matchesQuery(products[0], 'arb-bot-001'), 'SKU search is case-insensitive');
assert.equal(stockOf(products[0], 'بني', 42), 4);
assert.equal(stockOf(products[0], 'بني', 43), 0);
assert.equal(stockOf(products[0], 'أسود', 42), 0, 'missing variant has no stock');
assert.equal(totalStock(products[0]), 4);
console.log('catalog-query: all checks passed');
