# Skupe---look-beyond-label
Skincare research and comparison platform focused on ingredient transparency, formulation similarity, and affordable alternatives.

Built by Vedasri Pacharla.

## What works in this release
- Search 92 real products from 20 brands, with filters that update when you press Apply
- Look up other brands live in Open Beauty Facts, kept apart from the verified list
- Compare one product with up to three others in the same category
- Four separate scores, a confidence label and a plain-language explanation
- A diagram joining the ingredients two products share, plus a full ingredient table
- Paste any comma-separated ingredient list to read or compare it
- An ingredient library with functions, chemistry and cited research
- Source links and check dates beside product facts

## Run it
Open `index.html` in a browser. There is nothing to install or build.

To use a local server: `npm start`, then open http://localhost:8000.

Run the tests (Node 18 or newer): `npm test`

## Demo flow
1. On the home page, open the full comparison under the ingredient diagram.
2. Read the four scores, then the plain-language note.
3. Tick a different product under "Compare with" and choose it in the table.
4. Open an ingredient, such as Niacinamide, to see its functions and research.
5. Go to "Paste an ingredient list" and try one from a product at home.

## How it is organized
| File | Job |
| --- | --- |
| `js/matching.js` | Parser and scores. No page code, tested on its own |
| `js/app.js` | Search, comparison, library and page navigation |
| `data/products.js` | Verified products with source and check date |
| `data/products-more.js` | The rest of the verified products, same format |
| `data/ingredients.js` | Ingredient library, functions and research |
| `data/functions.js` | Sourced functions for ingredients without a library page |
| `tests/` | Parser, scoring and data checks |

## How the scores work
| Score | Calculation |
| --- | --- |
| Ingredient overlap | Shared exact names ÷ all different names on both lists |
| Functional similarity | How often each sourced function appears in each list. Hidden below 50% coverage |
| Active ingredient similarity | Overlap of the ingredients each brand highlights, or names in the product title or description |
| Overall | 35% overlap, 25% functional, 25% active, 15% ingredient order. Without an active score, the other three are scaled up and it is marked partial |

**The weights and limits are provisional.** Review them against hand-checked product pairs before treating the scores as reliable. They are in `CONFIG` at the top of `js/matching.js`.

## Data sources
- Names, ingredients, prices and availability: each brand's own US site, checked December 25, 2026. Brands: Beauty of Joseon, CeraVe, Cetaphil, Clinique, COSRX, Dermalogica, Drunk Elephant, Farmacy, First Aid Beauty, Glow Recipe, Good Molecules, Laneige, Murad, Naturium, Paula's Choice, Summer Fridays, Sunday Riley, Tatcha, The INKEY List, The Ordinary
- Live lookup: [Open Beauty Facts](https://world.openbeautyfacts.org), Open Database License, community data
- Ingredient functions: [COSMILE Europe](https://cosmileeurope.eu/inci/)
- Research: PubMed and PubMed Central records, linked from each claim

Data was copied from those pages on that date. It is not a live feed. Check each source's terms, or ask permission, before growing the catalog or launching publicly.

## Known limitations
- US prices only, and they are not live. CeraVe and Cetaphil list none on their own sites
- A few products per brand, not full catalogs
- La Roche-Posay, Kiehl's, Olay, Neutrogena and Aveeno are not in the verified list. Their sites blocked reading, or did not give a full list
- The live lookup allows about 10 searches a minute per visitor, and needs the site to be on its own web address
- Sunscreens need their own comparison, which is not built
- Exact names only: "Water" and "Aqua (Water)" do not match. The app points out likely cases
- "Active" means highlighted by the brand, not a regulatory definition
- No product photos, because their use needs permission from each brand
- No ratings
- Research has been reviewed for 5 of the 40 library ingredients. The chemistry notes should be checked before launch
- Scores compare labels. They do not predict results, safety or suitability

## Adding a product
Copy an entry in `data/products.js` or `data/products-more.js`, replace every value from the brand's own page, set `retrieved` to today, and run `npm test`.

Fonts are Gilda Display and Figtree, both under the SIL Open Font License (see `fonts/`).
