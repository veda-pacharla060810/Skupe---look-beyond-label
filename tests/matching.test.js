const test = require('node:test');
const assert = require('node:assert');
const M = require('../js/matching.js');
const products = require('../data/products.js').concat(require('../data/products-more.js'));
const reference = require('../data/ingredients.js');

const extra = require('../data/functions.js');

const fnMap = {};
extra.forEach(r => { fnMap[M.key(r[0])] = r[2]; });
reference.forEach(i => { fnMap[M.key(i.name)] = i.functions; });
const by = id => products.find(p => p.id === id);
const side = p => ({ ...p, verified: true });
const names = t => M.parseIngredients(t).items.map(i => i.name);

test('parser keeps order and original names, trims, drops empties', () => {
  const r = M.parseIngredients('  Water ,, Niacinamide,  Zinc   PCA , ');
  assert.deepEqual(r.items.map(i => i.name), ['Water', 'Niacinamide', 'Zinc PCA']);
  assert.deepEqual(r.items.map(i => i.position), [1, 2, 3]);
  assert.match(r.warnings.join(), /2 empty entries/);
});
test('parser keeps commas that belong to a chemical name', () => {
  assert.deepEqual(names('Water,1,2-Hexanediol,Glycerin, 2,3-Butanediol'), ['Water', '1,2-Hexanediol', 'Glycerin', '2,3-Butanediol']);
  assert.deepEqual(names('Polysorbate 20,1,2-Hexanediol'), ['Polysorbate 20', '1,2-Hexanediol']);
  assert.deepEqual(names('Isoceteth-20,Water'), ['Isoceteth-20', 'Water']);
});
test('parser flags input it is unsure about', () => {
  assert.match(M.parseIngredients('Water (Aqua, Glycerin').warnings.join(), /never closed/);
  assert.match(M.parseIngredients('Water; Glycerin').warnings.join(), /separator/);
  assert.match(M.parseIngredients('Water, water').warnings.join(), /more than once/);
  assert.equal(M.parseIngredients('').items.length, 0);
  assert.equal(M.parseIngredients(null).items.length, 0);
});
test('every stored list survives a round trip through the parser', () => {
  products.forEach(p => assert.deepEqual(names(p.ingredients.join(', ') + '.'), p.ingredients, p.id));
});
test('identical lists give 100% overlap and order', () => {
  products.forEach(p => {
    const r = M.compare(side(p), side(p), fnMap);
    assert.equal(r.overlap.score, 1);
    assert.equal(r.order, 1);
  });
});
test('lists with nothing in common invent no matches', () => {
  const r = M.compare({ ingredients: ['A', 'B'] }, { ingredients: ['C', 'D'] }, fnMap);
  assert.equal(r.overlap.score, 0);
  assert.equal(r.overlap.shared.length, 0);
  assert.equal(r.order, null);
});
test('synonyms do not match but are noted', () => {
  const r = M.compare({ ingredients: ['Water', 'Glycerin'] }, { ingredients: ['Aqua (Water)', 'glycerin'] }, fnMap);
  assert.deepEqual(r.overlap.shared.map(s => s.name), ['Glycerin']);
  assert.deepEqual(r.naming, [{ a: 'Water', b: 'Aqua (Water)' }]);
});
test('reversed order is detected', () => {
  const r = M.compare({ ingredients: ['A', 'B', 'C'] }, { ingredients: ['C', 'B', 'A'] }, fnMap);
  assert.equal(r.overlap.score, 1);
  assert.equal(r.order, 0);
});
test('hand-worked example: The Ordinary and Naturium niacinamide serums', () => {
  const r = M.compare(side(by('ordinary-niacinamide')), side(by('naturium-niacinamide')), fnMap);
  // 11 + 16 names, 4 shared, so 23 different names in total
  assert.deepEqual(r.overlap.shared.map(s => s.name).sort(), ['Niacinamide', 'Phenoxyethanol', 'Xanthan Gum', 'Zinc PCA']);
  assert.equal(r.overlap.union, 23);
  assert.equal(r.overlap.score, 4 / 23);
  assert.equal(r.key.score, 1);
  assert.equal(r.order, 5 / 6); // only Xanthan Gum and Phenoxyethanol swap places
});
test('different categories and sunscreens are refused', () => {
  assert.equal(M.compare(side(by('ordinary-ha')), side(by('ordinary-nmf')), fnMap).comparable, false);
  const s = { ingredients: ['A'], category: 'Sunscreens' };
  assert.equal(M.compare(s, s, fnMap).comparable, false);
});
test('functional score is withheld without a documented mapping', () => {
  const r = M.compare(side(by('ordinary-ha')), side(by('paulaschoice-ha')), {});
  assert.equal(r.functional.score, null);
  assert.equal(r.overall, null);
  assert.equal(r.confidence.level, 'low');
});
test('a pasted list lowers confidence', () => {
  const p = by('ordinary-ha');
  assert.equal(M.compare(side(p), { ingredients: p.ingredients }, fnMap).confidence.level, 'low');
});
test('possible naming differences rule out high confidence', () => {
  assert.equal(M.compare(side(by('ordinary-ha')), side(by('goodmolecules-ha')), fnMap).confidence.level, 'high');
  assert.equal(M.compare(side(by('ordinary-ha')), side(by('paulaschoice-ha')), fnMap).confidence.level, 'medium');
});
test('all scores stay between 0 and 1 and do not depend on direction', () => {
  products.forEach(a => products.filter(b => b.category === a.category).forEach(b => {
    const r = M.compare(side(a), side(b), fnMap), q = M.compare(side(b), side(a), fnMap);
    [[r.overlap.score, q.overlap.score], [r.functional.score, q.functional.score], [r.key.score, q.key.score], [r.order, q.order], [r.overall, q.overall]].forEach(([x, y]) => {
      if (x === null) return assert.equal(y, null);
      assert.ok(x >= 0 && x <= 1);
      assert.ok(Math.abs(x - y) < 1e-9);
    });
  }));
});
test('product records are complete and internally consistent', () => {
  products.forEach(p => {
    ['id', 'brand', 'name', 'category', 'market', 'currency', 'sourceUrl', 'retrieved'].forEach(f => assert.ok(p[f], p.id + ' ' + f));
    assert.ok(p.price === null || p.price > 0, p.id);
    assert.ok(p.sourceUrl.startsWith('https://'), p.id);
    assert.ok(p.ingredients.length > 5);
    [...(p.keyIngredients || []), ...Object.keys(p.disclosed || {}), ...Object.keys(p.keyWording || {})].forEach(n => assert.ok(p.ingredients.includes(n), p.id + ': ' + n));
  });
});
test('ids are unique and no two products share an identical list', () => {
  assert.equal(new Set(products.map(p => p.id)).size, products.length);
  const lists = products.map(p => p.ingredients.map(M.key).join('|'));
  assert.equal(new Set(lists).size, lists.length);
});
test('overall is marked partial when highlights are missing', () => {
  const a = by('ordinary-niacinamide'), b = { ...by('naturium-niacinamide'), keyIngredients: undefined };
  const r = M.compare(side(a), side(b), fnMap);
  assert.equal(r.key.score, null);
  assert.equal(r.overallPartial, true);
  assert.ok(Math.abs(r.overall - (0.35 * r.overlap.score + 0.25 * r.functional.score + 0.15 * r.order) / 0.75) < 1e-9);
});
