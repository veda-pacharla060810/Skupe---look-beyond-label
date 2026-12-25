/*
 * SKUPE pages: search, comparison, paste a list, ingredient library.
 * All scoring lives in js/matching.js. This file only shows it.
 */
(function () {
  'use strict';
  const M = window.SkupeMatching;
  const PRODUCTS = window.SKUPE_PRODUCTS;
  const LIBRARY = window.SKUPE_INGREDIENTS;
  const EXTRA = window.SKUPE_FUNCTIONS;
  const COSMILE = 'https://cosmileeurope.eu/inci/detail/';

  // Markets listed here without products show an honest empty state.
  const MARKETS = { US: 'United States', KR: 'South Korea', IN: 'India', FR: 'France', GB: 'United Kingdom' };
  const CATEGORIES = ['Cleansers', 'Moisturizers', 'Serums', 'Sunscreens', 'Toners', 'Exfoliants', 'Treatments'];
  const MAX_ALTERNATIVES = 3;

  /* ---------- helpers ---------- */
  const $ = function (id) { return document.getElementById(id); };
  const esc = function (s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  };
  const slug = function (n) { return M.key(n).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); };
  const pct = function (x) { return Math.round(x * 100) + '%'; };
  const money = function (p) { return p.price === null ? 'No price listed' : new Intl.NumberFormat('en', { style: 'currency', currency: p.currency }).format(p.price); };
  const priced = function (p) { return money(p) + (p.price !== null && p.size ? ' for ' + esc(p.size) : ''); };
  const day = function (iso) {
    const d = iso.split('-').map(Number);
    return new Date(d[0], d[1] - 1, d[2]).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };
  const ext = function (url, text) { return '<a href="' + esc(url) + '" target="_blank" rel="noopener">' + esc(text) + '</a>'; };
  const plural = function (n, one, many) { return n + ' ' + (n === 1 ? one : many || one + 's'); };
  const full = function (p) { return p.brand + ' ' + p.name; };
  const byId = function (id) { return PRODUCTS.find(function (p) { return p.id === id; }); };

  const functions = Object.create(null), refs = Object.create(null), pages = Object.create(null);
  EXTRA.forEach(function (r) { functions[M.key(r[0])] = r[2]; refs[M.key(r[0])] = r[1]; });
  LIBRARY.forEach(function (i) { const k = M.key(i.name); functions[k] = i.functions; refs[k] = i.ref; pages[k] = i; });

  // A product needs a full list, a market and a source. Some brands (CeraVe, Cetaphil)
  // publish no price on their own site. Those show as "No price listed", never a guess.
  const complete = PRODUCTS.filter(function (p) {
    return p.ingredients && p.ingredients.length && (p.price === null || p.price > 0) && p.currency && p.sourceUrl && p.retrieved && MARKETS[p.market];
  });
  const side = function (p) { return Object.assign({}, p, { verified: true }); };
  const ingredientLink = function (name) {
    return pages[M.key(name)] ? '<a href="#ingredient-' + slug(name) + '">' + esc(name) + '</a>' : esc(name);
  };

  const brands = Array.from(new Set(complete.map(function (p) { return p.brand; }))).sort(function (a, b) { return a.localeCompare(b); });

  /* ---------- products ---------- */
  const PAGE = 12;
  let applied = {}, shown = PAGE;

  function productRow(p) {
    const status = p.available === null ? 'Availability not stated. Checked ' : (p.available ? 'Available' : 'Unavailable') + ' when checked ';
    return '<li><div><span class="brand">' + esc(p.brand) + '</span><h3>' + esc(p.name) + '</h3>' +
      '<span class="meta">' + esc(p.category) + (p.size ? ', ' + esc(p.size) : '') + '. ' + status + day(p.retrieved) + '.</span></div>' +
      '<div class="price">' + money(p) + '<small>' + (p.price === null ? '' : esc(p.currency) + ', ') + ext(p.sourceUrl, 'source') + '</small></div>' +
      '<div class="actions"><a class="button quiet" href="#compare--' + p.id + '">Compare</a></div>' +
      '<details><summary>' + plural(p.ingredients.length, 'ingredient') + '</summary><p>' + p.ingredients.map(ingredientLink).join(', ') +
      '</p><p class="note">As listed by the brand' + (p.version ? ', formula version ' + esc(p.version) : '') + '. ' + ext(p.sourceUrl, 'Ingredient source') + '</p></details></li>';
  }

  function readFilters() {
    return {
      q: $('f-q').value.trim(), market: $('f-market').value, category: $('f-category').value, brand: $('f-brand').value, fn: $('f-function').value,
      include: $('f-include').value.trim(), exclude: $('f-exclude').value.trim(), key: $('f-key').value,
      fragrance: $('f-fragrance').checked, alcohol: $('f-alcohol').checked
    };
  }

  function matches(p, f) {
    const list = p.ingredients.map(M.key);
    const words = M.key(f.q || '').split(' ').filter(Boolean);
    const text = M.key(full(p) + ' ' + p.category).replace(/['’]/g, '');
    if (!words.every(function (w) { return text.indexOf(w.replace(/['’]/g, '')) !== -1; })) return false;
    if (f.market && p.market !== f.market) return false;
    if (f.category && p.category !== f.category) return false;
    if (f.brand && p.brand !== f.brand) return false;
    if (f.include && list.indexOf(M.key(f.include)) === -1) return false;
    if (f.exclude && list.indexOf(M.key(f.exclude)) !== -1) return false;
    if (f.key && (p.keyIngredients || []).map(M.key).indexOf(f.key) === -1) return false;
    if (f.fn && !list.some(function (k) { return (functions[k] || []).indexOf(f.fn) !== -1; })) return false;
    if (f.fragrance && list.some(function (k) { return /^(fragrance|parfum|perfume|aroma)\b/.test(k); })) return false;
    if (f.alcohol && list.some(function (k) { return /^(alcohol|alcohol denat\.?|sd alcohol.*|ethanol|denatured alcohol)$/.test(k); })) return false;
    return true;
  }

  function renderResults() {
    const found = complete.filter(function (p) { return matches(p, applied); });
    const inMarket = complete.some(function (p) { return p.market === applied.market; });
    if (found.length) {
      $('results').innerHTML = '<h2>' + plural(found.length, 'product') + '</h2><ul class="rows">' + found.slice(0, shown).map(productRow).join('') + '</ul>' +
        (found.length > shown ? '<p class="more"><button type="button" class="quiet" id="show-more">Show ' + Math.min(PAGE, found.length - shown) + ' more</button></p>' : '');
      if ($('show-more')) $('show-more').addEventListener('click', function () {
        const at = shown;
        shown += PAGE;
        renderResults();
        const next = $('results').querySelectorAll('.rows > li')[at];
        if (next) next.querySelector('a.button').focus();
      });
    } else if (applied.market && !inMarket) {
      $('results').innerHTML = '<div class="empty"><h2>No verified products for ' + esc(MARKETS[applied.market]) + ' yet</h2><p>SKUPE only lists products whose ingredients and local price have been checked. So far that is the United States. You can still <a href="#analyze">paste an ingredient list</a> from any country.</p></div>';
    } else {
      $('results').innerHTML = '<div class="empty"><h2>No verified product matches</h2><p>Try a shorter search or clear a filter, search Open Beauty Facts below, or <a href="#analyze">paste the ingredient list</a>.</p></div>';
    }
    renderLive();
  }

  /* ---------- live lookup: Open Beauty Facts ----------
   * Runs only when the visitor presses the button (the service allows about 10
   * searches a minute and asks apps not to search while people type).
   * Results are community data, so they never mix with the verified list. */
  const OBF = 'https://world.openbeautyfacts.org';

  function renderLive() {
    const q = applied.q;
    $('live').innerHTML = '<h2>Look beyond this list</h2><p class="note">Open Beauty Facts is a free database of cosmetics from thousands of brands. Volunteers add it from packaging, so check the list against your own pack. It has no prices.</p>' +
      '<form id="live-form" class="search-container"><input type="search" id="live-q" aria-label="Search Open Beauty Facts" placeholder="Brand and product, e.g. Neutrogena Hydro Boost" value="' + esc(q || '') + '"><button type="submit">Search</button></form><div id="live-results" aria-live="polite"></div>';
    $('live-form').addEventListener('submit', function (e) { e.preventDefault(); liveSearch($('live-q').value.trim()); });
  }

  function liveSearch(q) {
    const box = $('live-results');
    if (q.length < 3) { box.innerHTML = '<p class="note">Type at least 3 letters.</p>'; return; }
    box.innerHTML = '<p class="note">Searching Open Beauty Facts…</p>';
    const url = OBF + '/cgi/search.pl?action=process&json=1&page_size=40&fields=code,product_name,brands,ingredients_text,ingredients_text_en,last_modified_t&search_terms=' + encodeURIComponent(q);
    fetch(url).then(function (r) {
      if (!r.ok) throw new Error(r.status === 429 ? 'busy' : 'failed');
      return r.json();
    }).then(function (j) {
      const items = (j.products || []).map(function (p) {
        const text = String(p.ingredients_text_en || p.ingredients_text || '').replace(/_/g, '');
        return { code: String(p.code || '').replace(/\D/g, ''), name: p.product_name || 'Unnamed product', brand: p.brands || 'Brand not given', text: text, count: M.parseIngredients(text).items.length, edited: p.last_modified_t };
      }).filter(function (p) { return p.count > 7 && p.code; }).slice(0, 12);
      if (!items.length) {
        box.innerHTML = '<p class="note">Nothing there with a usable ingredient list. Try the brand and one word of the name, or <a href="#analyze">paste the list</a>.</p>';
        return;
      }
      box.innerHTML = '<ul class="rows">' + items.map(function (p, i) {
        return '<li><div><span class="brand">' + esc(p.brand) + '</span><h3>' + esc(p.name) + '</h3><span class="meta">' + plural(p.count, 'ingredient') + ', community data' + (p.edited ? ', last edited ' + new Date(p.edited * 1000).getFullYear() : '') + '. ' + ext(OBF + '/product/' + p.code, 'Source') + '</span></div><div></div><div class="actions"><button type="button" class="quiet" data-use="' + i + '">Read and compare</button></div></li>';
      }).join('') + '</ul>';
      box.querySelectorAll('[data-use]').forEach(function (b) {
        b.addEventListener('click', function () {
          const p = items[Number(b.dataset.use)];
          $('paste').value = p.text;
          pasted = { brand: p.brand, name: p.name, url: OBF + '/product/' + p.code, text: p.text };
          $('analyze-form').requestSubmit();
          location.hash = 'analyze';
        });
      });
    }).catch(function (e) {
      box.innerHTML = '<p class="note">' + (e.message === 'busy' ? 'Open Beauty Facts is limiting searches right now. Wait a minute and try again.' : 'Could not reach Open Beauty Facts. Private previews block outside services, so this search works once the site is on its own web address. You can still <a href="#analyze">paste an ingredient list</a>.') + '</p>';
    });
  }

  function setupFilters() {
    const opt = function (v, t) { return '<option value="' + esc(v) + '">' + esc(t) + '</option>'; };
    $('f-market').innerHTML = Object.keys(MARKETS).map(function (m) { return opt(m, MARKETS[m]); }).join('');
    $('f-category').innerHTML = opt('', 'All categories') + CATEGORIES.map(function (c) { return opt(c, c); }).join('');
    $('f-brand').innerHTML = opt('', 'All brands') + brands.map(function (b) { return opt(b, b); }).join('');
    const fns = new Set(), keys = new Map(), names = new Map();
    complete.forEach(function (p) {
      p.ingredients.forEach(function (n) {
        if (!names.has(M.key(n))) names.set(M.key(n), n);
        (functions[M.key(n)] || []).forEach(function (f) { if (M.CONFIG.ignoredFunctions.indexOf(f) === -1) fns.add(f); });
      });
      (p.keyIngredients || []).forEach(function (n) { keys.set(M.key(n), n); });
    });
    const sorted = function (it) { return Array.from(it).sort(function (a, b) { return a.localeCompare(b); }); };
    $('f-function').innerHTML = opt('', 'Any function') + sorted(fns).map(function (f) { return opt(f, f); }).join('');
    $('f-key').innerHTML = opt('', 'Any ingredient') + sorted(keys.values()).map(function (n) { return opt(M.key(n), n); }).join('');
    $('ingredient-names').innerHTML = sorted(names.values()).map(function (n) { return '<option value="' + esc(n) + '">'; }).join('');

    const apply = function () { applied = readFilters(); shown = PAGE; $('f-pending').textContent = ''; renderResults(); };
    $('filters').addEventListener('submit', function (e) { e.preventDefault(); apply(); });
    $('filters').addEventListener('input', function () { $('f-pending').textContent = 'Press Apply to update the results.'; });
    $('f-reset').addEventListener('click', function () { $('filters').reset(); apply(); });
    applied = readFilters();
    document.querySelectorAll('[data-search]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        $('filters').reset();
        $('f-q').value = form.querySelector('input').value;
        apply();
        location.hash = 'search';
      });
    });
  }

  /* ---------- comparison ---------- */
  function ladder(a, b, shared) {
    const inA = {}, inB = {};
    shared.forEach(function (s) { inA[s.posA] = 1; inB[s.posB] = 1; });
    const rows = Math.max(a.length, b.length);
    const col = function (list, on) {
      return '<ol>' + list.map(function (n, i) { return '<li' + (on[i + 1] ? ' class="on"' : '') + ' title="' + esc((i + 1) + '. ' + n) + '">' + esc(n) + '</li>'; }).join('') + '</ol>';
    };
    const lines = shared.map(function (s) { return '<line x1="6" x2="94" y1="' + (s.posA - 0.5) + '" y2="' + (s.posB - 0.5) + '"/>'; }).join('');
    return '<div class="ladder">' + col(a, inA) + '<svg style="height:calc(var(--row,28px)*' + rows + ')" viewBox="0 0 100 ' + rows + '" preserveAspectRatio="none" aria-hidden="true">' + lines + '</svg>' + col(b, inB) + '</div>';
  }

  function ladderHead(a, b) {
    return '<div class="ladder-head"><div>' + a + '</div><div>' + b + '</div></div>';
  }

  function scoreCard(title, value, why, none) {
    return '<div class="score"><h3>' + title + '</h3><div class="num' + (value === null ? ' none' : '') + '">' + (value === null ? none || 'Not enough data' : pct(value)) + '</div><p>' + why + '</p></div>';
  }

  function explain(a, b, r) {
    const s = r.overlap.shared.map(function (x) { return x.name; });
    const out = [];
    out.push('These lists share ' + plural(s.length, 'exact ingredient name') + ' out of ' + r.overlap.union + ' different names in total' + (s.length ? ', including ' + s.slice(0, 3).map(esc).join(', ') : '') + '.');
    if (r.functional.score !== null) out.push('Looking only at what ingredients are used for, the lists are ' + pct(r.functional.score) + ' alike' + (r.functional.score > r.overlap.score + 0.15 ? '. That is higher than the name overlap, so different ingredients are listed for some of the same jobs.' : '.'));
    if (r.key.shared.length) out.push('Both brands highlight ' + r.key.shared.map(esc).join(', ') + '.');
    else if (r.key.score !== null) out.push('The brands do not highlight any of the same ingredients.');
    if (r.order !== null) out.push(r.order === 1 ? 'The shared ingredients come in the same order in both lists.' : 'Some shared ingredients come in a different order. That does not reveal how much of each is used.');
    if (r.naming.length) out.push('Some ingredients may be the same thing under different names: ' + r.naming.map(function (n) { return '"' + esc(n.a) + '" and "' + esc(n.b) + '"'; }).join('; ') + '. SKUPE does not count these as matches.');
    return '<p>' + out.join(' ') + '</p><p>This compares labels. It does not predict that the products will feel or work the same.</p>';
  }

  function pairDetail(a, b, r) {
    const A = esc(full(a)), B = esc(full(b)), ov = r.overlap;
    if (!r.comparable) return '<div class="empty"><p>' + esc(r.reason) + '</p></div>';
    const disclosed = function (p, n) { return (p.disclosed && p.disclosed[n]) || ''; };
    const amounts = a.disclosed || b.disclosed;
    const row = function (name, posA, posB, nameB) {
      const cell = function (p, pos, n) { return pos ? 'No. ' + pos + (disclosed(p, n) ? ', ' + disclosed(p, n) : '') : 'Not listed'; };
      const gap = posA && posB ? (posA === posB ? 'Same place' : Math.abs(posA - posB) + ' ' + (Math.abs(posA - posB) === 1 ? 'place' : 'places') + (posB > posA ? ' lower in ' : ' higher in ') + esc(b.brand === a.brand ? 'the second list' : b.brand)) : '';
      const fn = (functions[M.key(name)] || []).filter(function (f) { return M.CONFIG.ignoredFunctions.indexOf(f) === -1; });
      const ref = refs[M.key(name)];
      return '<tr><th scope="row"' + (posA && posB ? ' class="yes"' : '') + '>' + ingredientLink(name) + '</th><td data-l="' + esc(a.brand) + '">' + cell(a, posA, name) + '</td><td data-l="' + esc(b.brand) + '">' + cell(b, posB, nameB || name) + '</td>' + (gap ? '<td data-l="Order">' + gap + '</td>' : '<td class="blank"></td>') + '<td data-l="Listed functions"><span>' + (ref ? esc(fn.join(', ') || 'no skincare function listed') + ' (' + ext(COSMILE + ref, 'source') + ')' : 'No sourced record') + '</span></td></tr>';
    };
    const table = ov.shared.map(function (s) { return row(s.name, s.posA, s.posB, s.nameB); }).join('') +
      ov.onlyA.map(function (s) { return row(s.name, s.position, 0); }).join('') +
      ov.onlyB.map(function (s) { return row(s.name, 0, s.position); }).join('');
    const src = function (p) { return p.communityUrl ? esc(full(p)) + ': ' + ext(p.communityUrl, 'Open Beauty Facts') + ', community data' : p.sourceUrl ? esc(full(p)) + ': ' + ext(p.sourceUrl, p.price === null ? 'ingredients' : 'ingredients and price') + ', checked ' + day(p.retrieved) : esc(full(p)) + ': pasted by you'; };
    const highlights = function (p) {
      if (!p.keyIngredients) return '<p class="note">' + (p.verified ? 'The product title and description do not name any ingredient exactly as it is listed.' : 'Not known for this list.') + '</p>';
      return '<ul>' + p.keyIngredients.map(function (n) {
        const w = p.keyWording && p.keyWording[n];
        return '<li' + (r.key.shared.map(M.key).indexOf(M.key(n)) !== -1 ? ' class="yes"' : '') + '>' + ingredientLink(n) + (w ? ' <span class="note">(brand says "' + esc(w) + '")</span>' : '') + '</li>';
      }).join('') + '</ul>' + (p.keyUnmatched ? '<p class="note">Also highlighted, but no exact match in the ingredient list: ' + esc(p.keyUnmatched.join(', ')) + '.</p>' : '') + '<p class="note">' + ext(p.sourceUrl, 'Source') + '</p>';
    };

    return '<h2 class="pair-title">' + A + ' and ' + B + '</h2>' +
      '<p class="note">' + (a.price === null && b.price === null ? 'Neither brand lists a price on its own site.</p>' : (a.sourceUrl ? 'Listed prices: ' + priced(a) + ' and ' : 'Listed price: ') + priced(b).replace('No price', 'no price') + '. Not adjusted for size.</p>') +
      '<div class="scores">' +
      scoreCard('Ingredient overlap', ov.score, 'Shared exact names, out of every name on either list.') +
      scoreCard('Functional similarity', r.functional.score, 'How alike the lists are in what their ingredients do.' + (r.functional.score === null ? ' Only ' + pct(r.functional.coverage) + ' of one list has a sourced function.' : '')) +
      scoreCard('Active ingredient similarity', r.key.score, 'Ingredients both brands highlight on their own pages.', 'Not available') +
      scoreCard('Overall formulation similarity', r.overall, r.overall === null ? 'Needs a functional score and at least ' + M.CONFIG.minSharedForOrder + ' shared ingredients.' : r.overallPartial ? 'Partial: overlap, function and order only, as no active score is available.' : 'A weighted mix of the other three scores and ingredient order.') +
      '</div>' +
      '<div class="plain"><h3>In plain language</h3>' + explain(a, b, r) + '</div>' +
      '<p><strong>Confidence in this comparison: ' + r.confidence.level + '.</strong> ' + r.confidence.reasons.map(esc).join(' ') + ' <a href="#about">How scores work</a></p>' +

      '<section class="block"><h2>Ingredient overlap</h2><div class="overlap" role="img" aria-label="' + ov.onlyA.length + ' only in the first list, ' + ov.shared.length + ' shared, ' + ov.onlyB.length + ' only in the second list">' +
      (ov.onlyA.length ? '<span class="o-a" style="flex:' + ov.onlyA.length + '">' + ov.onlyA.length + '</span>' : '') +
      (ov.shared.length ? '<span class="o-s" style="flex:' + ov.shared.length + '">' + ov.shared.length + '</span>' : '') +
      (ov.onlyB.length ? '<span class="o-b" style="flex:' + ov.onlyB.length + '">' + ov.onlyB.length + '</span>' : '') +
      '</div><ul class="legend"><li><i class="o-a"></i>Only ' + A + '</li><li><i class="o-s"></i>In both</li><li><i class="o-b"></i>Only ' + B + '</li></ul></section>' +

      '<section class="block"><h2>The two lists, side by side</h2><p class="note">Each list runs in label order. A line joins every exact match, and lines that cross show a change in order.</p>' +
      ladderHead(A, B) + ladder(a.ingredients, b.ingredients, ov.shared) + '</section>' +

      '<section class="block"><h2>What the brands highlight</h2><div class="two"><div><h3>' + A + '</h3>' + highlights(a) + '</div><div><h3>' + B + '</h3>' + highlights(b) + '</div></div></section>' +

      '<section class="block"><h2>Every ingredient</h2><p class="note">Shared ingredients come first. "No." is the place on the label. ' + (amounts ? 'Percentages appear only where the brand states them. All other amounts are unknown.' : 'Neither brand states percentages, so amounts are unknown.') + '</p>' +
      '<table class="stack"><thead><tr><th scope="col">Ingredient</th><th scope="col">' + A + '</th><th scope="col">' + B + '</th><th scope="col">Order</th><th scope="col">Listed functions</th></tr></thead><tbody>' + table + '</tbody></table></section>' +

      '<section class="block"><h2>Sources</h2><p>' + src(a) + '<br>' + src(b) + '</p></section>';
  }

  let chosen = { base: 'paulaschoice-niacinamide', alts: ['goodmolecules-niacinamide', 'ordinary-niacinamide', 'naturium-niacinamide'], focus: null };

  /* Starting suggestions only: the closest lists by exact ingredient overlap. */
  function suggest(base) {
    return complete.filter(function (p) { return p.id !== base.id && p.category === base.category && p.market === base.market; })
      .map(function (p) { return { id: p.id, s: M.overlap(base.ingredients, p.ingredients).score }; })
      .sort(function (x, y) { return y.s - x.s; }).slice(0, MAX_ALTERNATIVES).map(function (x) { return x.id; });
  }

  let pickText = '';
  function renderPicker() {
    const base = byId(chosen.base);
    const cats = CATEGORIES.filter(function (c) { return complete.some(function (p) { return p.category === c; }); });
    $('picker').innerHTML =
      '<div><label class="field">Start with<select id="pick-base">' + cats.map(function (c) {
        return '<optgroup label="' + esc(c) + '">' + complete.filter(function (p) { return p.category === c; }).sort(function (x, y) { return full(x).localeCompare(full(y)); }).map(function (p) {
          return '<option value="' + p.id + '"' + (p.id === base.id ? ' selected' : '') + '>' + esc(full(p)) + '</option>';
        }).join('') + '</optgroup>';
      }).join('') + '</select></label><p class="note" style="margin-top:.6rem">' + priced(base) + ', ' + esc(MARKETS[base.market]) + '. ' + ext(base.sourceUrl, 'Source') + ', checked ' + day(base.retrieved) + '.</p></div>' +
      '<fieldset><legend>Compare with up to ' + MAX_ALTERNATIVES + ' other ' + esc(base.category.toLowerCase()) + '</legend>' +
      '<input type="search" id="pick-filter" aria-label="Filter this list by brand or product" placeholder="Filter by brand or product" value="' + esc(pickText) + '"><div class="options" id="pick-options"></div>' +
      '<p class="note" style="margin-top:.6rem">New comparisons start with the closest ingredient lists. That is not a recommendation.</p></fieldset>';
    renderOptions(base);
    $('pick-filter').addEventListener('input', function (e) { pickText = e.target.value; renderOptions(base); });
    $('pick-base').addEventListener('change', function (e) {
      pickText = '';
      setComparison(e.target.value, suggest(byId(e.target.value)), 'pick-base');
    });
  }

  function renderOptions(base) {
    const words = M.key(pickText).replace(/['’]/g, '').split(' ').filter(Boolean);
    const on = function (p) { return chosen.alts.indexOf(p.id) !== -1; };
    const list = complete.filter(function (p) {
      const text = M.key(full(p)).replace(/['’]/g, '');
      return p.id !== base.id && p.category === base.category && p.market === base.market && (on(p) || words.every(function (w) { return text.indexOf(w) !== -1; }));
    }).sort(function (x, y) { return on(y) - on(x) || full(x).localeCompare(full(y)); });
    $('pick-options').innerHTML = list.map(function (p) {
      return '<label><input type="checkbox" id="alt-' + p.id + '" value="' + p.id + '"' + (on(p) ? ' checked' : '') + (!on(p) && chosen.alts.length >= MAX_ALTERNATIVES ? ' disabled' : '') + '><span>' + esc(full(p)) + ', ' + money(p) + '</span></label>';
    }).join('') + (chosen.alts.length >= MAX_ALTERNATIVES ? '<p class="note">Untick one to choose a different product.</p>' : '');
    $('pick-options').querySelectorAll('input').forEach(function (box) {
      box.addEventListener('change', function () {
        const alts = chosen.alts.filter(function (id) { return id !== box.value; });
        if (box.checked) alts.push(box.value);
        setComparison(chosen.base, alts, box.id);
      });
    });
  }

  function setComparison(base, alts, focusId) {
    chosen = { base: base, alts: alts, focus: chosen.focus };
    history.replaceState(null, '', '#' + ['compare', base].concat(alts).join('--'));
    renderCompare();
    if (focusId && $(focusId)) $(focusId).focus();
  }

  function renderCompare() {
    renderPicker();
    const base = byId(chosen.base);
    const alts = chosen.alts.map(byId);
    if (!alts.length) {
      $('comparison').innerHTML = '<div class="empty"><p>Choose at least one product to compare with ' + esc(full(base)) + '.</p></div>';
      return;
    }
    if (chosen.alts.indexOf(chosen.focus) === -1) chosen.focus = chosen.alts[0];
    const results = alts.map(function (p) { return M.compare(side(base), side(p), functions); });
    const v = function (x) { return x === null ? 'Not enough data' : pct(x); };
    const summary = alts.length < 2 ? '' :
      '<h2>Compared with ' + esc(full(base)) + '</h2><p class="note">In the order you picked them. Choose a product to see its details below.</p><table class="summary stack"><thead><tr><th scope="col">Product</th><th scope="col">Listed price</th><th scope="col">Ingredient overlap</th><th scope="col">Functional</th><th scope="col">Active</th><th scope="col">Overall</th><th scope="col">Confidence</th></tr></thead><tbody>' +
      alts.map(function (p, i) {
        const r = results[i];
        return '<tr' + (p.id === chosen.focus ? ' data-on' : '') + '><th scope="row"><button type="button" class="linkish" id="see-' + p.id + '" data-focus="' + p.id + '" aria-pressed="' + (p.id === chosen.focus) + '">' + esc(full(p)) + '</button></th><td data-l="Listed price">' + priced(p) + '</td><td data-l="Ingredient overlap">' + v(r.overlap.score) + '</td><td data-l="Functional">' + v(r.functional.score) + '</td><td data-l="Active">' + v(r.key.score) + '</td><td data-l="Overall">' + v(r.overall) + (r.overallPartial ? ' (partial)' : '') + '</td><td data-l="Confidence">' + r.confidence.level + '</td></tr>';
      }).join('') + '</tbody></table>';
    const at = chosen.alts.indexOf(chosen.focus);
    $('comparison').innerHTML = summary + pairDetail(side(base), side(alts[at]), results[at]);
    $('comparison').querySelectorAll('[data-focus]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        chosen.focus = btn.dataset.focus;
        renderCompare();
        $('see-' + chosen.focus).focus();
      });
    });
  }

  /* ---------- paste a list ---------- */
  let pasted = null; // set when the list came from Open Beauty Facts
  function setupAnalyze() {
    $('paste-against').innerHTML = '<option value="">Nothing, just read the list</option>' + CATEGORIES.map(function (c) {
      const list = complete.filter(function (p) { return p.category === c; }).sort(function (x, y) { return full(x).localeCompare(full(y)); });
      return list.length ? '<optgroup label="' + esc(c) + '">' + list.map(function (p) { return '<option value="' + p.id + '">' + esc(full(p)) + '</option>'; }).join('') + '</optgroup>' : '';
    }).join('');
    $('analyze-form').addEventListener('submit', function (e) {
      e.preventDefault();
      const from = pasted && pasted.text === $('paste').value ? pasted : null;
      const r = M.parseIngredients($('paste').value);
      if (!r.items.length) {
        $('analysis').innerHTML = '<div class="empty"><p>There are no ingredients to read yet. Paste a list with commas between the names.</p></div>';
        return;
      }
      const names = r.items.map(function (i) { return i.name; });
      const known = names.filter(function (n) { return refs[M.key(n)]; }).length;
      let html = (from ? '<h2>' + esc(from.name) + '</h2><p class="note">' + esc(from.brand) + '. From ' + ext(from.url, 'Open Beauty Facts') + ', a volunteer database. Check it against your own pack, then pick a product above to compare.</p>' : '') + '<h2>' + plural(names.length, 'ingredient') + ' found</h2>' +
        (r.warnings.length ? '<div class="plain"><h3>Please check</h3><ul>' + r.warnings.map(function (w) { return '<li>' + esc(w) + '</li>'; }).join('') + '</ul></div>' : '') +
        '<ol class="names">' + names.map(function (n) { return '<li>' + ingredientLink(n) + '</li>'; }).join('') + '</ol>' +
        '<p class="note">In the order you pasted them. ' + known + ' of ' + names.length + ' have a sourced function record under this exact name.</p>';
      const p = byId($('paste-against').value);
      if (p) {
        const mine = from ? { brand: from.brand, name: from.name, communityUrl: from.url, ingredients: names, category: p.category } : { brand: 'Your', name: 'list', ingredients: names, category: p.category };
        html += '<p class="note">SKUPE cannot check the category of a pasted list. This is only a fair comparison if yours is also in ' + esc(p.category.toLowerCase()) + '.</p>' + pairDetail(mine, side(p), M.compare(mine, side(p), functions));
      }
      $('analysis').innerHTML = html;
    });
  }

  /* ---------- ingredient library ---------- */
  function renderLibrary() {
    const q = M.key($('ingredient-q').value);
    const found = LIBRARY.filter(function (i) { return !q || [i.name].concat(i.common).some(function (n) { return M.key(n).indexOf(q) !== -1; }); });
    $('ingredient-results').innerHTML = found.length
      ? '<p class="note">' + plural(found.length, 'ingredient') + (q ? ' found' : ' in the library') + '</p><ul class="library">' + found.map(function (i) {
        return '<li><a href="#ingredient-' + slug(i.name) + '">' + esc(i.name) + '</a><p>' + (i.common.length ? 'Also called ' + esc(i.common.join(', ')) + '. ' : '') + esc(i.overview) + '</p></li>';
      }).join('') + '</ul>'
      : '<div class="empty"><p>No library page for that name yet. Check the spelling, or try the INCI name from the back of the pack.</p></div>';
  }

  function renderIngredient(i) {
    const used = complete.filter(function (p) { return p.ingredients.map(M.key).indexOf(M.key(i.name)) !== -1; });
    $('ingredient-detail').innerHTML = '<p><a href="#ingredients">All ingredients</a></p><h1>' + esc(i.name) + '</h1>' +
      '<p class="note">INCI name' + (i.common.length ? '. Also called ' + esc(i.common.join(', ')) : '') + '.</p>' +
      '<p class="lead">' + esc(i.overview) + '</p>' +
      '<h2>Functions in cosmetics</h2><p>' + esc(i.functions.join(', ')) + '. ' + ext(COSMILE + i.ref, 'COSMILE Europe') + '</p>' +
      '<h2>Chemistry</h2><p class="prose">' + esc(i.chemistry) + ' ' + ext('https://pubchem.ncbi.nlm.nih.gov/#query=' + encodeURIComponent(i.name), 'Look it up on PubChem') + '</p>' +
      '<h2>Research</h2>' + (i.research.length ? '<p class="note">The evidence label rates each claim, not the ingredient as a whole.</p>' + i.research.map(function (s) {
        return '<div class="study"><h3>' + esc(s.claim) + '</h3><p><span class="tier">' + esc(s.tier[0].toUpperCase() + s.tier.slice(1)) + ' evidence</span>' + esc(s.type) + '</p><p>' + esc(s.summary) + '</p><p>' + ext(s.url, s.cite) + '</p></div>';
      }).join('') : '<p>SKUPE has not reviewed any studies on this ingredient yet.' + (i.see ? ' See <a href="#ingredient-' + slug(i.see) + '">' + esc(i.see) + '</a> for a related ingredient.' : '') + '</p>') +
      '<h2>Cautions</h2><p class="prose">This page describes the ingredient in general and cannot say whether it suits your skin. Ask a pharmacist or dermatologist if you have a skin condition, an allergy or a past reaction.</p>' +
      '<h2>Listed products with this exact name</h2>' + (used.length ? '<p class="note">' + plural(used.length, 'product') + (used.length > 8 ? '. Showing 8.' : '.') + '</p><ul class="rows">' + used.slice(0, 8).map(productRow).join('') + '</ul>' : '<p>None yet. A product may list it under a different name.</p>');
  }

  /* ---------- home and about ---------- */
  function renderHome() {
    const a = byId('paulaschoice-niacinamide'), b = byId('goodmolecules-niacinamide');
    const r = M.compare(side(a), side(b), functions);
    const head = function (p) { return esc(p.brand) + '<small>' + esc(p.name) + ', ' + priced(p) + '</small>'; };
    $('hero-figure').innerHTML = ladderHead(head(a), head(b)) + ladder(a.ingredients, b.ingredients, r.overlap.shared) +
      '<p class="caption">Two 10% niacinamide products, and the ' + r.overlap.shared.length + ' ingredient names they share. <a href="#compare--' + a.id + '--' + b.id + '">See the full comparison</a></p>';

    $('home-categories').innerHTML = CATEGORIES.map(function (c) {
      const list = complete.filter(function (p) { return p.category === c; });
      if (!list.length) return '';
      const picks = [], used = {};
      list.forEach(function (p) { if (picks.length < 2 && !used[p.brand]) { used[p.brand] = 1; picks.push(p); } });
      return '<div class="category"><div><h3>' + esc(c) + '</h3><p class="note"><a href="#search" data-category="' + esc(c) + '">See all ' + list.length + '</a></p></div><ul class="rows">' + picks.map(productRow).join('') + '</ul></div>';
    }).join('');
    $('home-brands').innerHTML = brands.map(function (b) { return '<a href="#search" data-brand="' + esc(b) + '">' + esc(b) + '</a>'; }).join('');
    document.querySelectorAll('[data-category], [data-brand]').forEach(function (a) {
      a.addEventListener('click', function () {
        $('filters').reset();
        if (a.dataset.category) $('f-category').value = a.dataset.category;
        if (a.dataset.brand) $('f-brand').value = a.dataset.brand;
        $('filters').requestSubmit();
      });
    });

    const w = M.CONFIG.weights;
    $('method-list').innerHTML = [
      ['Ingredient overlap', 'Shared exact names divided by all the different names on both lists. Capital letters and extra spaces are ignored.'],
      ['Functional similarity', 'Each ingredient is looked up in a cited database of cosmetic functions. SKUPE then compares how often each function appears in each list. It is hidden when fewer than ' + pct(M.CONFIG.minFunctionCoverage) + ' of either list can be looked up. Perfume, hair and mouth-care functions are left out.'],
      ['Active ingredient similarity', 'The same overlap calculation, using only ingredients the brand puts forward: its own key ingredient list, or names from the full list that also appear in the product title or description. Brands choose what to highlight, so this is not a medical or regulatory list of actives. Many products have none, and then no score is shown.'],
      ['Ingredient order', 'For every pair of shared ingredients, whether they come in the same order on both labels.'],
      ['Overall formulation similarity', pct(w.overlap) + ' ingredient overlap, ' + pct(w.functional) + ' functional, ' + pct(w.key) + ' active and ' + pct(w.order) + ' order. If there is no active score, the other three weights are scaled up and the result is marked partial. Only products in the same category are compared.'],
      ['Confidence', 'High when both lists come from official pages in the same market and at least ' + pct(M.CONFIG.highFunctionCoverage) + ' of each list has a sourced function. A possible naming difference, such as "Water" and "Aqua (Water)", lowers it to medium, and so does coverage between ' + pct(M.CONFIG.minFunctionCoverage) + ' and ' + pct(M.CONFIG.highFunctionCoverage) + '. Low otherwise, and always low for pasted lists. It describes the data, not how similar the products are.']
    ].map(function (x) { return '<dt>' + x[0] + '</dt><dd>' + x[1] + '</dd>'; }).join('');
    const dates = complete.map(function (p) { return p.retrieved; }).sort();
    $('data-note').textContent = 'The verified list covers ' + complete.length + ' products from ' + brands.length + ' brands sold in the United States. Names, ingredient lists, prices and availability were read from each brand\'s own product page' + (dates[0] === dates[dates.length - 1] ? ' on ' + day(dates[0]) : ' between ' + day(dates[0]) + ' and ' + day(dates[dates.length - 1])) + '. CeraVe and Cetaphil do not list prices on their own sites, so none is shown. Prices are not live, so check the source link before buying. Brands can change formulas at any time, and the pack in your hand is the most reliable list.';
  }

  /* ---------- routing: #home, #search, #compare--a--b, #ingredient-name ---------- */
  function route(first) {
    const hash = decodeURIComponent(location.hash.slice(1)) || 'home';
    let view = hash;
    if (hash === 'main') return;
    if (hash.indexOf('compare') === 0) {
      view = 'compare';
      const ids = hash.split('--').slice(1).filter(byId);
      if (ids.length) {
        const base = byId(ids[0]);
        const same = function (p) { return p.id !== base.id && p.category === base.category; };
        let alts = Array.from(new Set(ids.slice(1))).filter(function (id) { return same(byId(id)); }).slice(0, MAX_ALTERNATIVES);
        if (ids.length === 1) alts = suggest(base);
        pickText = '';
        chosen = { base: base.id, alts: alts, focus: null };
      }
      renderCompare();
    } else if (hash.indexOf('ingredient-') === 0) {
      const item = LIBRARY.find(function (i) { return slug(i.name) === hash.slice(11); });
      view = item ? 'ingredient' : 'ingredients';
      if (item) renderIngredient(item);
    }
    if (!document.querySelector('[data-view="' + CSS.escape(view) + '"]')) view = 'home';
    document.querySelectorAll('[data-view]').forEach(function (v) { v.hidden = v.dataset.view !== view; });
    document.querySelectorAll('.nav-links a').forEach(function (a) {
      const target = a.getAttribute('href').slice(1);
      if (target === view || (view === 'ingredient' && target === 'ingredients')) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (!first) { window.scrollTo(0, 0); $('main').focus({ preventScroll: true }); }
  }

  setupFilters();
  renderResults();
  setupAnalyze();
  $('ingredient-form').addEventListener('submit', function (e) { e.preventDefault(); renderLibrary(); });
  $('ingredient-q').addEventListener('input', renderLibrary);
  renderLibrary();
  renderHome();
  window.addEventListener('hashchange', function () { route(false); });
  route(true);
})();
