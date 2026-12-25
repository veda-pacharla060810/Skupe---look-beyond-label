/*
 * SKUPE matching engine
 * ---------------------
 * No page code in here, so it can be tested on its own (see tests/).
 * Works as a plain <script> in the browser (window.SkupeMatching)
 * and as a module in Node (require('./js/matching.js')).
 *
 * Rules that must not change without a product decision:
 *   - Ingredient names match exactly (ignoring capitals and extra spaces).
 *     No synonyms: "Water" and "Aqua (Water)" do not match.
 *   - Ingredient order is compared, but never turned into a concentration.
 *   - A score with too little data behind it is null, never a guess.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.SkupeMatching = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // PROVISIONAL. Review against hand-checked product pairs before relying on them.
  const CONFIG = {
    weights: { overlap: 0.35, functional: 0.25, key: 0.25, order: 0.15 },
    minFunctionCoverage: 0.5,   // share of each list with a sourced function
    highFunctionCoverage: 0.7,  // needed for "high" confidence
    minSharedForOrder: 3,       // fewer shared names than this says nothing about order
    // These describe perfume, hair or mouth products, not face skincare.
    ignoredFunctions: ['fragrance functional', 'fragrance', 'hair conditioning', 'hair fixing', 'hair waving or straightening', 'antistatic', 'oral care']
  };

  /** Comparison key only. The original name is always what gets displayed. */
  function key(name) {
    return String(name).trim().replace(/\s+/g, ' ').toLowerCase();
  }

  /**
   * Split pasted text into ingredients, keeping original names and order.
   * Returns { items: [{ name, position }], warnings: [string] }
   */
  function parseIngredients(text) {
    const warnings = [];
    let src = String(text == null ? '' : text).replace(/\s+/g, ' ').trim();

    if (/^ingredients?\s*:/i.test(src)) {
      src = src.replace(/^ingredients?\s*:\s*/i, '');
      warnings.push('Removed the "Ingredients:" heading from the start.');
    }

    const parts = [];
    let current = '';
    let depth = 0;
    for (let i = 0; i < src.length; i++) {
      const ch = src[i];
      if (ch === '(' || ch === '[') depth++;
      if (ch === ')' || ch === ']') depth = Math.max(0, depth - 1);
      // The comma in "1,2-Hexanediol" is part of the name.
      const insideNumber = ch === ',' && /^\s*\d+(,\d+)*$/.test(current) && /^\d+(,\d+)*-/.test(src.slice(i + 1));
      if (ch === ',' && depth === 0 && !insideNumber) {
        parts.push(current);
        current = '';
      } else {
        current += ch;
      }
    }
    parts.push(current);
    if (depth > 0) warnings.push('A bracket is opened but never closed, so some ingredients may be joined together.');

    let names = parts.map(function (p) { return p.trim(); });
    const empties = names.filter(function (n) { return !n; }).length;
    names = names.filter(Boolean);
    if (empties && names.length) warnings.push('Skipped ' + empties + ' empty ' + (empties === 1 ? 'entry' : 'entries') + '.');

    // A full stop that ends the whole list is punctuation, not part of a name.
    if (names.length) {
      names[names.length - 1] = names[names.length - 1].replace(/\.$/, '').trim();
      names = names.filter(Boolean);
    }

    if (names.length === 1) warnings.push('Only one ingredient found. Separate ingredients with commas.');

    const seen = new Set();
    names.forEach(function (n) {
      const k = key(n);
      if (seen.has(k)) warnings.push('"' + n + '" is listed more than once. It is counted once when comparing.');
      seen.add(k);
      if (n.length > 90) warnings.push('"' + n.slice(0, 40) + '…" is unusually long. Check for a missing comma.');
      if (/[;|•]/.test(n)) warnings.push('"' + n.slice(0, 40) + '" contains a separator other than a comma. Check that it is one ingredient.');
      if (/%/.test(n)) warnings.push('"' + n.slice(0, 40) + '" includes a percentage, which can stop it matching.');
    });

    return {
      items: names.map(function (name, i) { return { name: name, position: i + 1 }; }),
      warnings: warnings
    };
  }

  /** Remove repeats, keeping the first position. */
  function index(names) {
    const map = new Map();
    names.forEach(function (name, i) {
      const k = key(name);
      if (!map.has(k)) map.set(k, { name: name, position: i + 1 });
    });
    return map;
  }

  function overlap(aNames, bNames) {
    const a = index(aNames), b = index(bNames);
    const shared = [], onlyA = [], onlyB = [];
    a.forEach(function (v, k) {
      if (b.has(k)) {
        shared.push({ key: k, name: v.name, nameB: b.get(k).name, posA: v.position, posB: b.get(k).position });
      } else onlyA.push({ key: k, name: v.name, position: v.position });
    });
    b.forEach(function (v, k) {
      if (!a.has(k)) onlyB.push({ key: k, name: v.name, position: v.position });
    });
    const union = shared.length + onlyA.length + onlyB.length;
    return { shared: shared, onlyA: onlyA, onlyB: onlyB, union: union, score: union ? shared.length / union : null };
  }

  /**
   * Of every pair of shared ingredients, how many come in the same order in both
   * lists? This is about relative order only. It says nothing about amounts.
   */
  function orderSimilarity(shared) {
    if (shared.length < CONFIG.minSharedForOrder) return null;
    const byA = shared.slice().sort(function (x, y) { return x.posA - y.posA; });
    let same = 0, total = 0;
    for (let i = 0; i < byA.length; i++) {
      for (let j = i + 1; j < byA.length; j++) {
        total++;
        if (byA[i].posB < byA[j].posB) same++;
      }
    }
    return same / total;
  }

  /** functionMap: { ingredientKey: ['humectant', ...] } from a cited reference. */
  function functionProfile(names, functionMap) {
    const idx = index(names);
    const counts = {};
    let mapped = 0;
    idx.forEach(function (_, k) {
      const all = Object.prototype.hasOwnProperty.call(functionMap, k) ? functionMap[k] : null;
      if (!all) return;
      mapped++;
      all.forEach(function (f) {
        if (CONFIG.ignoredFunctions.indexOf(f) === -1) counts[f] = (counts[f] || 0) + 1;
      });
    });
    return { counts: counts, mapped: mapped, total: idx.size, coverage: idx.size ? mapped / idx.size : 0 };
  }

  function functionalSimilarity(aNames, bNames, functionMap) {
    const a = functionProfile(aNames, functionMap), b = functionProfile(bNames, functionMap);
    const coverage = Math.min(a.coverage, b.coverage);
    const names = Array.from(new Set(Object.keys(a.counts).concat(Object.keys(b.counts)))).sort();
    let min = 0, max = 0;
    const rows = names.map(function (f) {
      // Share of the ingredients we can look up, so list length does not dominate.
      const sa = (a.counts[f] || 0) / (a.mapped || 1), sb = (b.counts[f] || 0) / (b.mapped || 1);
      min += Math.min(sa, sb);
      max += Math.max(sa, sb);
      return { fn: f, a: a.counts[f] || 0, b: b.counts[f] || 0 };
    });
    const enough = coverage >= CONFIG.minFunctionCoverage && max > 0;
    return { score: enough ? min / max : null, coverage: coverage, coverageA: a.coverage, coverageB: b.coverage, rows: rows };
  }

  /** Ingredients each brand highlights on its own product page. */
  function keySimilarity(aKeys, bKeys) {
    if (!aKeys || !bKeys || !aKeys.length || !bKeys.length) return { score: null, shared: [], onlyA: [], onlyB: [] };
    const o = overlap(aKeys, bKeys);
    const n = function (x) { return x.name; };
    return { score: o.score, shared: o.shared.map(n), onlyA: o.onlyA.map(n), onlyB: o.onlyB.map(n) };
  }

  /**
   * Names that did not match but share a whole part, such as "Water" and
   * "Aqua (Water)". Shown as a naming note. Never counted in a score.
   */
  function possibleNamingDifferences(onlyA, onlyB) {
    const parts = function (n) {
      return key(n).split(/[\/()]/).map(function (s) { return s.trim(); }).filter(function (s) { return s.length > 3; });
    };
    const out = [];
    onlyA.forEach(function (x) {
      const px = parts(x.name);
      onlyB.forEach(function (y) {
        const py = parts(y.name);
        const bare = function (n) { return key(key(n).replace(/\([^)]*\)/g, ' ')); };
        // "Butyrospermum Parkii (Shea) Butter" and "Butyrospermum Parkii Butter"
        if (bare(x.name) === bare(y.name)) { out.push({ a: x.name, b: y.name }); return; }
        // One of the two must be nothing but the shared part or its translations.
        if ((px.length === 1 || py.length === 1) && px.some(function (p) { return py.indexOf(p) !== -1; })) {
          out.push({ a: x.name, b: y.name });
        }
      });
    });
    return out;
  }

  function confidence(a, b, functional, naming) {
    const reasons = [];
    const verified = !!(a.verified && b.verified);
    const sameMarket = !!(a.market && a.market === b.market);
    const pct = Math.round(functional.coverage * 100);
    reasons.push(verified
      ? 'Both ingredient lists come from official brand pages.'
      : 'At least one list was pasted in, so its source is not verified.');
    if (verified) reasons.push(sameMarket ? 'Both products are from the same market.' : 'The products are from different markets.');
    reasons.push('At least ' + pct + '% of each list has a sourced function.');
    if (naming.length) {
      reasons.push(naming.length + ' possible naming ' + (naming.length === 1 ? 'difference' : 'differences') + ' may lower the overlap score.');
    }
    let level = 'low';
    // Unresolved names mean the real overlap is uncertain, so they rule out "high".
    if (verified && sameMarket && !naming.length && functional.coverage >= CONFIG.highFunctionCoverage) level = 'high';
    else if (verified && functional.coverage >= CONFIG.minFunctionCoverage) level = 'medium';
    return { level: level, reasons: reasons };
  }

  /**
   * Compare two formulations.
   * Each side: { ingredients: [names], keyIngredients?, category?, market?, verified? }
   */
  function compare(a, b, functionMap) {
    if (a.category && b.category && a.category !== b.category) {
      return { comparable: false, reason: 'SKUPE only compares products in the same category.' };
    }
    if (a.category === 'Sunscreens' || b.category === 'Sunscreens') {
      return { comparable: false, reason: 'Sunscreens need their own comparison (UV filters, SPF, UVA and labelling), which is not built yet.' };
    }
    if (!a.ingredients.length || !b.ingredients.length) {
      return { comparable: false, reason: 'Both sides need an ingredient list.' };
    }
    const ov = overlap(a.ingredients, b.ingredients);
    const order = orderSimilarity(ov.shared);
    const functional = functionalSimilarity(a.ingredients, b.ingredients, functionMap || {});
    const keys = keySimilarity(a.keyIngredients, b.keyIngredients);
    const naming = possibleNamingDifferences(ov.onlyA, ov.onlyB);

    const w = CONFIG.weights;
    // Overlap, function and order are required. Without highlighted ingredients on
    // both sides, the other weights are scaled up and the result is marked partial.
    const ready = functional.score !== null && order !== null;
    const partial = ready && keys.score === null;
    let overall = null;
    if (ready) {
      const base = w.overlap * ov.score + w.functional * functional.score + w.order * order;
      overall = partial ? base / (1 - w.key) : base + w.key * keys.score;
    }

    return {
      comparable: true,
      overlap: ov,
      order: order,
      functional: functional,
      key: keys,
      overall: overall,
      overallPartial: partial,
      naming: naming,
      confidence: confidence(a, b, functional, naming)
    };
  }

  return {
    CONFIG: CONFIG, key: key, parseIngredients: parseIngredients, overlap: overlap,
    orderSimilarity: orderSimilarity, functionalSimilarity: functionalSimilarity,
    keySimilarity: keySimilarity, possibleNamingDifferences: possibleNamingDifferences, compare: compare
  };
});
