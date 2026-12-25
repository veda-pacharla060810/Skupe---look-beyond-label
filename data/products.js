/*
 * Verified products. Every value was read from the brand's own product page
 * (sourceUrl) on the date in `retrieved`. To add or refresh a product, open the
 * page, copy the values exactly, and update `retrieved`.
 *
 * ingredients     exactly as the brand writes them, in the brand's order
 * keyIngredients  ingredients the brand highlights, as they appear in its list
 * keyWording      the brand's own wording, when it is not the listed name
 * disclosed       percentages the brand states. Leave out if not stated.
 */
(function (root, data) {
  if (typeof module === 'object' && module.exports) module.exports = data;
  else root.SKUPE_PRODUCTS = data;
})(typeof self !== 'undefined' ? self : this, [
  {
    id: 'ordinary-niacinamide', brand: 'The Ordinary', name: 'Niacinamide 10% + Zinc 1%',
    category: 'Serums', market: 'US', price: 6.00, currency: 'USD', size: '30 ml', available: true,
    sourceUrl: 'https://theordinary.com/en-us/niacinamide-10-zinc-1-serum-100436.html', retrieved: '2026-12-25',
    keyIngredients: ['Niacinamide', 'Zinc PCA'],
    disclosed: { 'Niacinamide': '10%' },
    ingredients: ['Aqua (Water)', 'Niacinamide', 'Pentylene Glycol', 'Zinc PCA', 'Dimethyl Isosorbide', 'Tamarindus Indica Seed Gum', 'Xanthan Gum', 'Isoceteth-20', 'Ethoxydiglycol', 'Phenoxyethanol', 'Chlorphenesin']
  },
  {
    id: 'goodmolecules-niacinamide', brand: 'Good Molecules', name: 'Niacinamide Serum',
    category: 'Serums', market: 'US', price: 6.00, currency: 'USD', size: '30 ml', available: true, version: '1.4',
    sourceUrl: 'https://www.goodmolecules.com/s/good-molecules-niacinamide-serum-30ml', retrieved: '2026-12-25',
    keyIngredients: ['Niacinamide'],
    disclosed: { 'Aqua/Water/Eau': '80.6%', 'Niacinamide': '10.0%', 'Dipropylene Glycol': '4.0%', 'Glycerin': '2.0%', '1,2-Hexanediol': '2.0%', 'Betaine': '1.0%', 'Ammonium Acryloyldimethyltaurate/VP Copolymer': '0.30%', 'Xanthan Gum': '0.10%', 'Ethylhexylglycerin': '0.05%', 'Tocopherol': '5 ppm' },
    ingredients: ['Aqua/Water/Eau', 'Niacinamide', 'Dipropylene Glycol', 'Glycerin', '1,2-Hexanediol', 'Betaine', 'Ammonium Acryloyldimethyltaurate/VP Copolymer', 'Xanthan Gum', 'Ethylhexylglycerin', 'Tocopherol']
  },
  {
    id: 'naturium-niacinamide', brand: 'Naturium', name: 'Niacinamide Serum 12% Plus Zinc 2%',
    category: 'Serums', market: 'US', price: 17.00, currency: 'USD', size: '30 ml', available: true,
    sourceUrl: 'https://naturium.com/products/niacinamide-serum-12-plus-zinc-2', retrieved: '2026-12-25',
    keyIngredients: ['Niacinamide', 'Zinc PCA'],
    disclosed: { 'Niacinamide': '12%', 'Zinc PCA': '2%' },
    ingredients: ['Water', 'Niacinamide', 'Propanediol', 'Glycerin', 'Zinc PCA', 'Polyacrylate Crosspolymer-11', 'Sodium Hyaluronate', 'Dimethicone', 'Caprylyl Glycol', 'Phenoxyethanol', 'Xanthan Gum', 'Potassium Sorbate', 'Glyceryl Polyacrylate', 'Tocopheryl Acetate', 'Hexylene Glycol', 'Citric Acid']
  },
  {
    id: 'paulaschoice-niacinamide', brand: "Paula's Choice", name: '10% Niacinamide Booster',
    category: 'Serums', market: 'US', price: 53.00, currency: 'USD', size: '0.67 fl oz', available: true,
    sourceUrl: 'https://www.paulaschoice.com/10pct-niacinamide-booster/798.html', retrieved: '2026-12-25',
    keyIngredients: ['Panthenol', 'Phospholipids', 'Acetyl Glucosamine', 'Glycyrrhiza Glabra (Licorice) Root Extract', 'Boerhavia Diffusa Root Extract', 'Sodium Hyaluronate', 'Beta-Glucan', 'Allantoin', 'Niacinamide', 'Epigallocatechin Gallate', 'Dipotassium Glycyrrhizate', 'Ascorbyl Glucoside', 'Genistein', 'Carnosine'],
    keyWording: { 'Phospholipids': 'Phospholipid', 'Glycyrrhiza Glabra (Licorice) Root Extract': 'Licorice Root' },
    disclosed: { 'Niacinamide': '10%' },
    ingredients: ['Water', 'Niacinamide', 'Acetyl Glucosamine', 'Ascorbyl Glucoside', 'Butylene Glycol', 'Phospholipids', 'Sodium Hyaluronate', 'Allantoin', 'Boerhavia Diffusa Root Extract', 'Glycerin', 'Dipotassium Glycyrrhizate', 'Glycyrrhiza Glabra (Licorice) Root Extract', 'Epigallocatechin Gallate', 'Beta-Glucan', 'Panthenol', 'Carnosine', 'Genistein', 'Citric Acid', 'Sodium Citrate', 'Sodium Hydroxide', 'Xanthan Gum', 'Ethylhexylglycerin', 'Polysorbate 20', 'Trisodium Ethylenediamine Disuccinate', 'Pentylene Glycol', 'Caprylyl Glycol', 'Phenoxyethanol']
  },
  {
    id: 'ordinary-ha', brand: 'The Ordinary', name: 'Hyaluronic Acid 2% + B5 (with Ceramides)',
    category: 'Serums', market: 'US', price: 9.90, currency: 'USD', size: '30 ml', available: true,
    sourceUrl: 'https://theordinary.com/en-us/hyaluronic-acid-2-b5-serum-with-ceramides-100637.html', retrieved: '2026-12-25',
    keyIngredients: ['Sodium Hyaluronate', 'Hydrolyzed Hyaluronic Acid', 'Sodium Hyaluronate Crosspolymer', 'Panthenol'],
    keyWording: { 'Sodium Hyaluronate': 'Hyaluronic acid', 'Hydrolyzed Hyaluronic Acid': 'Hyaluronic acid', 'Sodium Hyaluronate Crosspolymer': 'Hyaluronic acid', 'Panthenol': 'Pro-vitamin B5' },
    keyUnmatched: ['ceramides'],
    ingredients: ['Aqua (Water)', 'Sodium Hyaluronate', 'Propanediol', 'Pentylene Glycol', 'Hydrolyzed Hyaluronic Acid', 'Sodium Hyaluronate Crosspolymer', 'Phospholipids', 'Sphingolipids', 'Panthenol', 'Ahnfeltiopsis Concinna Extract', 'Glycerin', 'Polysorbate 20', 'Citric Acid', 'Sodium Citrate', 'p-Anisic Acid', 'Tocopherol', 'Trisodium Ethylenediamine Disuccinate', 'Caprylyl Glycol', 'Ethoxydiglycol', 'Ethylhexylglycerin', 'Hexylene Glycol', 'Phenoxyethanol', 'Chlorphenesin']
  },
  {
    id: 'goodmolecules-ha', brand: 'Good Molecules', name: 'Hyaluronic Acid Serum',
    category: 'Serums', market: 'US', price: 6.00, currency: 'USD', size: '30 ml', available: true, version: '1.2',
    sourceUrl: 'https://www.goodmolecules.com/s/good-molecules-hyaluronic-acid-serum-30ml', retrieved: '2026-12-25',
    keyIngredients: ['Sodium Hyaluronate', 'Glycerin'],
    disclosed: { 'Aqua/Water/Eau': '85.4%', 'Propanediol': '10.0%', 'Glycerin': '3.0%', 'Sodium Hyaluronate': '1.0%', 'Hydroxyacetophenone': '0.30%', 'Sodium Citrate': '0.20%', 'Citric Acid': '0.05%', 'Ethylhexylglycerin': '0.05%', 'Tocopherol': '5 ppm' },
    ingredients: ['Aqua/Water/Eau', 'Propanediol', 'Glycerin', 'Sodium Hyaluronate', 'Hydroxyacetophenone', 'Sodium Citrate', 'Citric Acid', 'Ethylhexylglycerin', 'Tocopherol']
  },
  {
    id: 'paulaschoice-ha', brand: "Paula's Choice", name: 'Hyaluronic Acid Booster',
    category: 'Serums', market: 'US', price: 39.00, currency: 'USD', size: '0.5 fl oz', available: true,
    sourceUrl: 'https://www.paulaschoice.com/hyaluronic-acid-booster/786.html', retrieved: '2026-12-25',
    keyIngredients: ['Adenosine', 'Glycerin', 'Panthenol', 'Sodium Hyaluronate', 'Phytosphingosine', 'Ceramide AP', 'Ceramide EOP', 'Cholesterol', 'Hyaluronic Acid', 'Ceramide NP'],
    ingredients: ['Water', 'Glycerin', 'Sodium Hyaluronate', 'Hyaluronic Acid', 'Ceramide NP', 'Ceramide AP', 'Ceramide EOP', 'Phytosphingosine', 'Yeast Extract', 'Adenosine', 'Cholesterol', 'Panthenol', 'Silanetriol', 'Butylene Glycol', 'Sodium Lauroyl Lactylate', 'Carbomer', 'Xanthan Gum', 'Citric Acid', 'Sodium Hydroxide', 'Polysorbate 20', 'Ethylhexylglycerin', 'Phenoxyethanol']
  },
  {
    id: 'ordinary-nmf', brand: 'The Ordinary', name: 'Natural Moisturizing Factors + HA',
    category: 'Moisturizers', market: 'US', price: 6.70, currency: 'USD', size: '30 ml', available: true,
    sourceUrl: 'https://theordinary.com/en-us/natural-moisturizing-factors-ha-moisturizer-100435.html', retrieved: '2026-12-25',
    keyIngredients: ['Sodium Hyaluronate', 'Arginine', 'Sodium PCA', 'PCA', 'Sodium Lactate'],
    keyWording: { 'Sodium Lactate': 'Lactates' },
    keyUnmatched: ['lactic acid', 'minerals'],
    ingredients: ['Aqua/Water/Eau', 'Caprylic/Capric Triglyceride', 'Cetyl Alcohol', 'Propanediol', 'Glycerin', 'Stearyl Alcohol', 'Sodium Hyaluronate', 'Arginine', 'Aspartic Acid', 'Glycine', 'Alanine', 'Serine', 'Valine', 'Isoleucine', 'Proline', 'Threonine', 'Histidine', 'Phenylalanine', 'Glucose', 'Maltose', 'Fructose', 'Trehalose', 'Sodium PCA', 'PCA', 'Sodium Lactate', 'Urea', 'Allantoin', 'Linoleic Acid', 'Oleic Acid', 'Phytosteryl Canola Glycerides', 'Palmitic Acid', 'Stearic Acid', 'Lecithin', 'Triolein', 'Tocopherol', 'Carbomer', 'Isoceteth-20', 'Polysorbate 60', 'Sodium Chloride', 'Citric Acid', 'Trisodium Ethylenediamine Disuccinate', 'Pentylene Glycol', 'Triethanolamine', 'Sodium Hydroxide', 'Ethylhexylglycerin', 'Phenoxyethanol', 'Chlorphenesin']
  },
  {
    id: 'goodmolecules-moisturizer', brand: 'Good Molecules', name: 'Lightweight Daily Moisturizer',
    category: 'Moisturizers', market: 'US', price: 12.00, currency: 'USD', size: '100 ml', available: true, version: '2.1',
    sourceUrl: 'https://www.goodmolecules.com/s/good-molecules-lightweight-daily-moisturizer-100ml', retrieved: '2026-12-25',
    keyIngredients: ['Persea Gratissima (Avocado) Oil', 'Butyrospermum Parkii (Shea) Butter', 'Sodium Hyaluronate'],
    keyWording: { 'Persea Gratissima (Avocado) Oil': 'Avocado oil', 'Butyrospermum Parkii (Shea) Butter': 'Shea butter', 'Sodium Hyaluronate': 'Hyaluronic acid' },
    keyUnmatched: ['plant-derived silicone alternative'],
    disclosed: { 'Aqua/Water/Eau': '77.4%', 'Propanediol': '5.0%', 'Butyrospermum Parkii (Shea) Butter': '3.0%', 'Neopentyl Glycol Diheptanoate': '3.0%', 'Cetearyl Alcohol': '2.5%', '1,2-Hexanediol': '2.0%', 'Persea Gratissima (Avocado) Oil': '1.5%', 'Cetearyl Olivate': '1.5%', 'Sorbitan Olivate': '1.0%', 'Glyceryl Stearate': '1.0%', 'Cetyl Ethylhexanoate': '1.0%', 'Carbomer': '0.40%', 'Tromethamine': '0.32%', 'Sodium Hyaluronate': '0.20%', 'Tocopheryl Acetate': '0.10%', 'Ethylhexylglycerin': '0.05%', 'Trisodium Ethylenediamine Disuccinate': '0.02%', 'Camellia Sinensis Leaf Water': '100 ppm' },
    ingredients: ['Aqua/Water/Eau', 'Propanediol', 'Butyrospermum Parkii (Shea) Butter', 'Neopentyl Glycol Diheptanoate', 'Cetearyl Alcohol', '1,2-Hexanediol', 'Persea Gratissima (Avocado) Oil', 'Cetearyl Olivate', 'Sorbitan Olivate', 'Glyceryl Stearate', 'Cetyl Ethylhexanoate', 'Carbomer', 'Tromethamine', 'Sodium Hyaluronate', 'Tocopheryl Acetate', 'Ethylhexylglycerin', 'Trisodium Ethylenediamine Disuccinate', 'Camellia Sinensis Leaf Water']
  },
  {
    id: 'naturium-gelcream', brand: 'Naturium', name: 'Niacinamide Gel Cream 5%',
    category: 'Moisturizers', market: 'US', price: 19.00, currency: 'USD', size: '50 g', available: true,
    sourceUrl: 'https://naturium.com/products/niacinamide-gel-cream-5', retrieved: '2026-12-25',
    keyIngredients: ['Niacinamide'],
    disclosed: { 'Niacinamide': '5%' },
    ingredients: ['Aqua', 'Dimethicone', 'Niacinamide', 'Propanediol', 'Cocos Nucifera (Coconut) Fruit Juice', 'Acrylamide/Sodium Acryloyldimethyltaurate Copolymer', 'Ammonium Acryloyldimethyltaurate/VP Copolymer', 'Dimethicone Crosspolymer', 'Kappaphycus Alvarezii Extract', 'Alteromonas Ferment Extract', 'Sodium Hyaluronate', 'Sea Water', 'Hydroxyacetophenone', 'Glycerin', 'Isohexadecane', 'Sorbitan Oleate', 'Butylene Glycol', 'Phenoxyethanol', 'Cetyl Diglyceryl Tris (Trimethylsiloxy) Silylethyl Dimethicone', '1,2-Hexanediol', 'Caprylyl Glycol', 'Polysorbate 80', 'Hexadecene', 'Sodium Hydroxide', 'Sodium Benzoate', 'Potassium Sorbate', 'Tocopherol']
  },
  {
    id: 'paulaschoice-barrier', brand: "Paula's Choice", name: 'Barrier Repair Advanced Moisturizer',
    category: 'Moisturizers', market: 'US', price: 45.00, currency: 'USD', size: '1.7 fl oz', available: true,
    sourceUrl: 'https://www.paulaschoice.com/resist-barrier-repair-advanced-moisturizer/2240.html', retrieved: '2026-12-25',
    keyIngredients: ['Palmitoyl Tripeptide-5', 'Citrullus Lanatus (Watermelon) Seed Oil', 'Ceramide NP', 'Ceramide AP', 'Ceramide AS', 'Ceramide NS', 'Ceramide EOP', 'Squalane', 'Butyrospermum Parkii Butter'],
    keyWording: { 'Ceramide NP': 'Ceramides', 'Ceramide NS': 'Ceramides', 'Ceramide EOP': 'Ceramides' },
    ingredients: ['Water', 'Dicaprylyl Carbonate', 'Ethylhexyl Stearate', 'Glycerin', 'Cocoglycerides', 'Squalane', 'Sodium Polyacrylate', 'Butyrospermum Parkii Butter', 'Ceramide NP', 'Ceramide AP', 'Ceramide AS', 'Ceramide NS', 'Ceramide EOP', 'Sodium Hyaluronate', 'Adenosine', 'Palmitoyl Tripeptide-5', 'Citrullus Lanatus (Watermelon) Seed Oil', 'Glyceryl Stearate', 'Caprylyl Glycol', 'Hydroxyacetophenone', 'Sodium Stearoyl Glutamate', 'Hexylene Glycol', 'Tocopherol', '2,3-Butanediol', 'Xanthan Gum', 'Ethylhexylglycerin', 'Sodium Phytate', 'Sodium PCA', 'Urea', 'Hydrogenated Lecithin', 'Trehalose', 'Polyquaternium-51', 'Triacetin', 'Cholesterol', 'Phenoxyethanol']
  }
]);
