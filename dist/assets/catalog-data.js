'use strict';

const categories = [
  {
    id: 'minerals',
    name: 'Minerals',
    image: 'quartz',
    intro: 'Quartz, clays and sands for glass, ceramics, foundries and construction.'
  },
  {
    id: 'inorganic',
    name: 'Inorganic',
    image: 'inorganic',
    intro: 'Salts, oxides and silicates for manufacturers and water treatment plants.'
  },
  {
    id: 'organic',
    name: 'Organic',
    image: 'organic',
    intro: 'Acids, gums, polymers and ingredients for formulations from food to personal care.'
  },
  {
    id: 'specialty',
    name: 'Specialty',
    image: 'lab',
    intro: 'Process chemicals for oilfields, industrial water systems and specialty manufacturing.'
  }
];

const families = [
  { slug: 'calcium-carbonate', name: 'Calcium Carbonate' },
  { slug: 'sodium-carbonate-soda-ash', name: 'Soda Ash' },
  { slug: 'citric-acid', name: 'Citric Acid' },
  { slug: 'kaolin-clay', name: 'Kaolin' },
  { slug: 'bentonite', name: 'Bentonite' }
];

const products = [
  {
    category: 'inorganic',
    name: 'Calcium Carbonate GCC',
    industries: [ 'Paint', 'Plastic', 'Paper' ],
    description: 'Ground calcium carbonate is a mineral filler for paint, plastic and paper. Ask for a particle size and brightness range that matches your formulation.',
    hs: '28365000',
    packing: '25 KG / Jumbo',
    dg: 'Candidate',
    family: 'Calcium Carbonate',
    alias: 'Ground Calcium Carbonate'
  },
  {
    category: 'inorganic',
    name: 'Calcium Carbonate PCC',
    industries: [ 'Paint', 'Plastic', 'Rubber' ],
    description: 'Precipitated calcium carbonate is a filler for coatings, plastics and rubber. Particle shape and surface treatment distinguish available grades.',
    hs: '28365000',
    packing: '25 KG',
    dg: 'Candidate',
    family: 'Calcium Carbonate',
    alias: 'Precipitated Calcium Carbonate'
  },
  {
    category: 'inorganic',
    name: 'Soda Ash Dense',
    hs: '28362010',
    industries: [ 'Glass', 'Detergent' ],
    description: 'The dense form of sodium carbonate is used in glass batches and detergents. Specify bulk density and granule size for your handling equipment.',
    packing: '50 KG / Jumbo',
    dg: 'Candidate',
    family: 'Soda Ash',
    alias: 'Sodium Carbonate'
  },
  {
    category: 'inorganic',
    name: 'Soda Ash Light',
    hs: '28362020',
    industries: [ 'Detergent', 'Chemical' ],
    description: 'Light soda ash is a lower bulk density form of sodium carbonate used in powdered detergents and chemical processing.',
    packing: '50 KG / Jumbo',
    dg: 'Candidate',
    family: 'Soda Ash',
    alias: 'Sodium Carbonate'
  },
  {
    category: 'inorganic',
    name: 'Sodium Bicarbonate',
    hs: '28363000',
    alias: 'Baking Soda',
    industries: [ 'Food', 'Pharma', 'Feed' ],
    description: 'A mild alkaline powder used for buffering, neutralisation and leavening. The appropriate grade depends on the intended use.',
    applications: [ 'Bakery leavening', 'pH adjustment', 'Cleaning formulations' ],
    packing: '25 KG / 50 KG',
    dg: 'Candidate',
    slug: 'sodium-bicarbonate'
  },
  {
    category: 'inorganic',
    name: 'Sodium Sulphate Anhydrous',
    grade: 'Sodium Sulphate Anhydrous',
    hs: '28331100',
    keywords: 'Sodium Sulfate',
    industries: [ 'Detergent', 'Textile' ],
    description: 'An anhydrous inorganic salt used as a filler and processing aid in powdered formulations.',
    applications: [ 'Powder detergents', 'Textile processing' ],
    packing: '25 KG / Jumbo',
    dg: 'Candidate',
    slug: 'sodium-sulphate'
  },
  {
    category: 'inorganic',
    name: 'Magnesium Sulphate',
    keywords: 'Magnesium Sulfate',
    industries: [ 'Agriculture', 'Industrial' ],
    description: 'An inorganic salt used to supply magnesium and sulphur. Grade and hydration state affect the nutrient content by weight.',
    applications: [ 'Fertilizer blending', 'Industrial formulation' ],
    hs: '28332100',
    packing: '25 KG / 50 KG',
    dg: 'Candidate',
    slug: 'magnesium-sulphate'
  },
  {
    name: 'Aluminium Sulphate',
    category: 'inorganic',
    hs: '28332210',
    packing: '25 KG / 50 KG',
    industries: [ 'Water Treatment', 'Paper' ],
    dg: 'Conditional',
    description: 'An inorganic coagulant used in water clarification and papermaking. Ask for the aluminium content and physical form required by your process.'
  },
  {
    name: 'Barium Sulphate',
    category: 'inorganic',
    hs: '28332700',
    packing: '25 KG',
    industries: [ 'Paint', 'Plastic' ],
    dg: 'Candidate',
    description: 'A dense white filler for coatings and plastic compounds. Particle size and brightness are useful specifications when comparing grades.'
  },
  {
    name: 'Ferrous Sulphate',
    category: 'inorganic',
    hs: '28332910',
    packing: '25 KG',
    industries: [ 'Agriculture', 'Feed' ],
    dg: 'Conditional',
    description: 'An iron salt for agricultural and feed ingredient enquiries. Specify the hydration state and required iron content.'
  },
  {
    name: 'Magnesium Carbonate',
    category: 'inorganic',
    hs: '28369920',
    packing: '25 KG',
    industries: [ 'Rubber', 'Pharma' ],
    dg: 'Candidate',
    description: 'A magnesium compound used in rubber formulations and pharmaceutical applications. Specify light or heavy grade and the required documentation.'
  },
  {
    name: 'Aluminium Hydroxide',
    category: 'inorganic',
    hs: '28183000',
    packing: '25 KG',
    industries: [ 'Plastic', 'Coating' ],
    dg: 'Candidate',
    description: 'A mineral filler used in plastics and coatings. Specify the particle size distribution and any surface treatment.'
  },
  {
    name: 'Zinc Oxide',
    category: 'inorganic',
    hs: '28170010',
    packing: '25 KG',
    industries: [ 'Rubber', 'Ceramic' ],
    dg: 'Conditional',
    description: 'An oxide used in rubber compounds and ceramic glazes. Include purity and particle size in your enquiry.'
  },
  {
    category: 'organic',
    name: 'Citric Acid Monohydrate',
    grade: 'Monohydrate',
    industries: [ 'Food', 'Detergent' ],
    family: 'Citric Acid',
    description: 'The crystalline monohydrate form of citric acid, used for acidity control and tartness. Its water of crystallisation distinguishes it from anhydrous citric acid.',
    applications: [ 'Beverage and confectionery formulations', 'Acidity adjustment' ],
    hs: '29181400',
    packing: '25 KG',
    dg: 'Candidate',
    slug: 'citric-acid-monohydrate'
  },
  {
    category: 'organic',
    name: 'Citric Acid Anhydrous',
    family: 'Citric Acid',
    industries: [ 'Food', 'Pharma' ],
    description: 'Citric acid supplied in its anhydrous form for food and pharmaceutical formulations. Ask for the moisture limit and granulation you need.',
    hs: '29181400',
    packing: '25 KG',
    dg: 'Candidate'
  },
  {
    category: 'organic',
    name: 'Sodium Citrate',
    family: 'sodium-citrate',
    industries: [ 'Food', 'Pharma' ],
    description: 'A citrate salt used to buffer acidity and bind metal ions. Specify the chemical form and required grade when enquiring.',
    applications: [ 'Food and beverage formulation', 'Pharmaceutical excipient formulation' ],
    hs: '29181520',
    packing: '25 KG',
    dg: 'Candidate',
    slug: 'sodium-citrate'
  },
  {
    name: 'Potassium Citrate',
    category: 'organic',
    hs: '29181510',
    packing: '25 KG',
    industries: [ 'Food', 'Pharma' ],
    dg: 'Candidate',
    description: 'A potassium salt of citric acid used in food and pharmaceutical formulations for acidity control. Specify the hydrate and grade.'
  },
  {
    category: 'organic',
    name: 'Sodium Gluconate',
    industries: [ 'Construction', 'Detergent' ],
    description: 'The sodium salt of gluconic acid. It binds metal ions in aqueous formulations and can help control the setting profile of cement-based mixes.',
    applications: [ 'Concrete admixtures', 'Industrial cleaning', 'Metal surface treatment' ],
    hs: '29181690',
    packing: '25 KG',
    dg: 'Candidate',
    slug: 'sodium-gluconate'
  },
  {
    category: 'organic',
    name: 'Glycerine',
    alias: 'Glycerol',
    keywords: 'Glycerin',
    industries: [ 'Personal Care', 'Pharma' ],
    description: 'A viscous liquid also known as glycerol. Personal care and pharmaceutical buyers can specify purity, origin and documentation requirements.',
    hs: '29054500',
    packing: '250 KG Drum',
    dg: 'Candidate',
    slug: 'glycerine'
  },
  {
    name: 'Sorbitol',
    category: 'organic',
    hs: '29054400',
    packing: '250 KG Drum',
    industries: [ 'Toothpaste', 'Food' ],
    dg: 'Candidate',
    description: 'A sugar alcohol supplied in drums for oral care and food applications. Include the required concentration and grade in your enquiry.'
  },
  {
    name: 'Maltodextrin',
    category: 'organic',
    hs: '17029090',
    packing: '25 KG',
    industries: [ 'Food', 'Pharma' ],
    dg: 'Candidate',
    description: 'A starch derivative used as a carrier or bulking ingredient. Specify botanical source and dextrose equivalent when comparing grades.'
  },
  {
    category: 'organic',
    name: 'Carboxymethyl Cellulose (CMC)',
    alias: 'CMC',
    industries: [ 'Detergent', 'Paper' ],
    description: 'A cellulose derivative used to adjust viscosity and keep solids dispersed. The viscosity grade is an important purchasing detail.',
    applications: [ 'Detergent formulations', 'Textile sizing', 'Aqueous suspensions' ],
    hs: '39123100',
    packing: '25 KG',
    dg: 'Candidate',
    slug: 'cmc'
  },
  {
    category: 'organic',
    name: 'Sodium Alginate',
    hs: '39131000',
    description: 'A seaweed-derived polysaccharide used to thicken liquids and form gels. Grade affects viscosity and gel behaviour.',
    applications: [ 'Food texturising', 'Textile printing pastes' ],
    packing: '25 KG',
    industries: [ 'Food', 'Textile' ],
    dg: 'Candidate',
    slug: 'sodium-alginate'
  },
  {
    category: 'organic',
    name: 'Xanthan Gum',
    hs: '39139090',
    description: 'A fermentation-derived gum that adds viscosity and helps particles stay suspended in water-based products.',
    applications: [ 'Dressings and sauces', 'Industrial suspensions' ],
    packing: '25 KG',
    industries: [ 'Food', 'Industrial' ],
    dg: 'Candidate',
    slug: 'xanthan-gum'
  },
  {
    name: 'Stearic Acid',
    category: 'organic',
    hs: '29157020',
    packing: '25 KG',
    industries: [ 'Rubber', 'Plastic' ],
    dg: 'Candidate',
    description: 'A fatty acid used in rubber and plastics processing. Specify origin, physical form and fatty acid composition.'
  },
  {
    category: 'minerals',
    name: 'Talc Powder',
    industries: [ 'Paint', 'Plastic' ],
    description: 'A lamellar mineral powder used as a filler in polymer compounds and coatings. Particle size and brightness are common grade considerations.',
    applications: [ 'Plastic compounds', 'Paints and coatings' ],
    hs: '25262000',
    packing: '25 KG / Jumbo',
    dg: 'Candidate',
    slug: 'talc-powder'
  },
  {
    category: 'minerals',
    name: 'Kaolin China Clay Crude',
    industries: [ 'Ceramic', 'Paper' ],
    description: 'Crude china clay for further processing in ceramic and paper applications. Specify moisture and acceptable impurity limits.',
    hs: '25070010',
    packing: 'Jumbo',
    dg: 'Candidate',
    family: 'Kaolin'
  },
  {
    category: 'minerals',
    name: 'Kaolin Ceramic Grade',
    industries: [ 'Ceramic', 'Tiles' ],
    description: 'Kaolin for ceramic bodies and tiles. Include fired colour, plasticity and iron limits in your request.',
    hs: '25070022',
    packing: '25 KG / Jumbo',
    dg: 'Candidate',
    family: 'Kaolin'
  },
  {
    category: 'minerals',
    name: 'Kaolin Other Grade',
    industries: [ 'Paint', 'Paper' ],
    description: 'Kaolin for paint and paper applications. Specify brightness, fineness and surface treatment to narrow the grade.',
    hs: '25070029',
    packing: '25 KG / Jumbo',
    dg: 'Candidate',
    family: 'Kaolin'
  },
  {
    name: 'Quartz Powder',
    category: 'minerals',
    hs: '25061020',
    packing: 'Jumbo',
    industries: [ 'Glass', 'Ceramic' ],
    dg: 'Candidate',
    description: 'Finely milled quartz for glass batches and ceramic formulations. Ask for a mesh size, silica content and iron limit.',
    family: 'Quartz'
  },
  {
    name: 'Quartz Lumps',
    category: 'minerals',
    hs: '25061010',
    packing: 'Jumbo',
    industries: [ 'Glass', 'Ceramic' ],
    dg: 'Candidate',
    description: 'Coarse pieces of natural quartz for glass and ceramic production. Specify the lump size range and impurity limits.',
    family: 'Quartz'
  },
  {
    name: 'Silica Sand Processed White',
    category: 'minerals',
    hs: '25051011',
    packing: 'Jumbo',
    industries: [ 'Glass', 'Foundry' ],
    dg: 'Candidate',
    description: 'Processed white silica sand for glass batches and foundry moulds. Ask for the grain size range and iron specification.',
    family: 'Silica Sand'
  },
  {
    name: 'Silica Sand Processed Brown',
    category: 'minerals',
    hs: '25051012',
    packing: 'Jumbo',
    industries: [ 'Foundry', 'Construction' ],
    dg: 'Candidate',
    description: 'Brown silica sand for foundry and construction buyers. Specify grading and moisture requirements for the intended use.',
    family: 'Silica Sand'
  },
  {
    name: 'Other Silica Sand',
    category: 'minerals',
    hs: '25051019',
    packing: 'Jumbo',
    industries: [ 'Foundry', 'Industrial' ],
    dg: 'Candidate',
    description: 'Silica sand for industrial applications with specific grain size, shape or purity requirements. Include your grading curve if available.',
    family: 'Silica Sand'
  },
  {
    category: 'minerals',
    name: 'Bentonite Crude',
    industries: [ 'Foundry', 'Drilling' ],
    description: 'Raw bentonite clay for further processing. Foundry and drilling buyers can specify swelling capacity and moisture requirements.',
    hs: '25081010',
    packing: 'Jumbo',
    dg: 'Candidate',
    family: 'Bentonite'
  },
  {
    category: 'minerals',
    name: 'Bentonite Processed Ground',
    industries: [ 'Foundry', 'Industrial' ],
    description: 'Ground bentonite for foundry moulding and industrial applications. Compare fineness, binding strength and moisture between grades.',
    hs: '25081090',
    packing: '25 KG / Jumbo',
    dg: 'Candidate',
    family: 'Bentonite'
  },
  {
    name: 'Feldspar',
    category: 'minerals',
    hs: '25291000',
    packing: 'Jumbo',
    industries: [ 'Ceramic', 'Glass' ],
    dg: 'Candidate',
    description: 'A fluxing mineral for glass and ceramics. Specify the preferred sodium or potassium content and iron limits.'
  },
  {
    name: 'Dolomite',
    category: 'minerals',
    hs: '25181000',
    packing: 'Jumbo',
    industries: [ 'Ceramic', 'Construction' ],
    dg: 'Candidate',
    description: 'A calcium magnesium carbonate mineral for ceramic bodies and construction materials. Specify particle size and chemical composition.'
  },
  {
    category: 'inorganic',
    name: 'Sodium Tripolyphosphate (STPP)',
    hs: '28353100',
    keywords: 'Sodium Tri Poly Phosphate',
    customers: 'Detergent manufacturers',
    industries: [ 'Detergent', 'Textile' ],
    family: 'phosphates',
    description: 'A water-soluble phosphate that binds hardness ions in detergent systems. It also serves as a dispersant in selected industrial formulations.',
    applications: [ 'Laundry and industrial detergents', 'Mineral slurry dispersion' ],
    slug: 'sodium-tripolyphosphate-stpp'
  },
  {
    category: 'organic',
    name: 'Sodium Benzoate',
    customers: 'Food manufacturers',
    industries: [ 'Food' ],
    description: 'A benzoic acid salt used as a preservative in selected acidic formulations. Buyers can request documentation for their intended market and use.',
    applications: [ 'Acidic beverages', 'Sauces and other acidic foods' ],
    slug: 'sodium-benzoate'
  },
  {
    category: 'organic',
    name: 'Guar Gum',
    customers: 'Food and industrial manufacturers',
    industries: [ 'Food' ],
    description: 'A plant-derived gum that thickens water-based formulations. Its hydration behaviour and viscosity depend on the grade.',
    applications: [ 'Sauces and dressings', 'Industrial thickening' ],
    slug: 'guar-gum'
  },
  {
    category: 'organic',
    name: 'Potassium Sorbate',
    hs: '291619',
    industries: [ 'Food' ],
    customers: 'Food and beverage manufacturers',
    description: 'The potassium salt of sorbic acid. It is used in selected food and beverage formulations to help limit yeast and mould growth.',
    applications: [ 'Beverages', 'Sauces and dressings', 'Bakery and dairy formulations' ],
    slug: 'potassium-sorbate'
  },
  {
    category: 'organic',
    name: 'Sorbitol Powder',
    hs: '290544',
    description: 'A powdered sugar alcohol used for sweetness, texture and moisture retention. The powder form is convenient for dry blends.',
    applications: [ 'Confectionery mixes', 'Dry ingredient blends', 'Oral-care formulations' ],
    slug: 'sorbitol-powder',
    industries: [ 'Food', 'Toothpaste' ]
  },
  {
    category: 'organic',
    name: 'Sodium Formate',
    hs: '29151200',
    description: 'The sodium salt of formic acid, used as an input in leather processing and selected industrial formulations.',
    applications: [ 'Leather processing', 'Industrial formulation' ],
    slug: 'sodium-formate',
    industries: [ 'Industrial' ]
  },
  {
    category: 'organic',
    name: 'Starch',
    hs: '1108',
    family: 'starch',
    description: 'A plant-derived carbohydrate used as a binder, thickener or sizing agent. Botanical source and grade help determine its performance.',
    applications: [ 'Food formulation', 'Paper and textile sizing' ],
    slug: 'starch',
    industries: [ 'Food', 'Textile', 'Paper' ]
  },
  {
    category: 'organic',
    name: 'Modified Starch',
    hs: '3505',
    family: 'starch',
    customers: 'Food, paper and adhesive manufacturers',
    industries: [ 'Food', 'Detergent', 'Textile' ],
    description: 'Starch adapted to deliver a particular texture, binding effect or processing behaviour. The modification and raw material should be matched to the application.',
    applications: [ 'Food thickening and stabilisation', 'Paper sizing', 'Industrial adhesives' ],
    slug: 'modified-starch'
  },
  {
    category: 'organic',
    name: 'Polyvinyl Alcohol (PVA)',
    hs: '390530',
    description: 'A film-forming polymer used in water-based adhesives and sizing formulations. Viscosity and degree of hydrolysis distinguish grades.',
    applications: [ 'Adhesives', 'Textile sizing', 'Film-forming formulations' ],
    slug: 'polyvinyl-alcohol-pva',
    industries: [ 'Textile', 'Industrial' ]
  },
  {
    category: 'organic',
    name: 'Polyvinyl Acetate',
    hs: '3905',
    description: 'A binder polymer used in adhesive and coating formulations. Specify the required product form and solids content when enquiring.',
    applications: [ 'Wood and paper adhesives', 'Coating binders' ],
    slug: 'polyvinyl-acetate',
    industries: [ 'Paint', 'Industrial' ]
  },
  {
    category: 'organic',
    name: 'Calcium Stearate',
    hs: '291570',
    description: 'A fatty acid salt used as a lubricant and release aid. Particle size and grade can affect how readily it disperses in a formulation.',
    applications: [ 'Plastic compounding', 'Rubber processing', 'Release formulations' ],
    slug: 'calcium-stearate',
    industries: [ 'Plastic', 'Rubber' ]
  },
  {
    category: 'organic',
    name: 'Magnesium Stearate',
    hs: '291570',
    description: 'A fatty acid salt used as a dry lubricant. Grades differ by particle characteristics and intended application.',
    applications: [ 'Tablet and capsule manufacture', 'Dry powder processing' ],
    slug: 'magnesium-stearate',
    industries: [ 'Pharma', 'Industrial' ]
  },
  {
    category: 'organic',
    name: 'Zinc Stearate',
    hs: '291570',
    description: 'A zinc salt of stearic acid used to reduce friction and improve release in manufacturing processes.',
    applications: [ 'Plastic and rubber moulding', 'Coating formulations' ],
    slug: 'zinc-stearate',
    industries: [ 'Plastic', 'Rubber' ]
  },
  {
    category: 'organic',
    name: 'Acrylic Polymer Powder',
    hs: '3906',
    description: 'A powdered acrylic polymer for dry formulations. Select a grade for the required binder performance and compatibility with the mixture.',
    applications: [ 'Dry-mix formulations', 'Binder systems' ],
    slug: 'acrylic-polymer-powder',
    industries: [ 'Construction' ]
  },
  {
    category: 'inorganic',
    name: 'Ammonium Paratungstate',
    alias: 'APT',
    keywords: 'Ammonium Para Tungstate',
    customers: 'Tungsten processors',
    industries: [ 'Chemical' ],
    family: 'tungstates',
    description: 'A crystalline intermediate in the tungsten supply chain. Buyers specify the tungsten content and impurity limits for their downstream process.',
    applications: [ 'Tungsten oxide production', 'Tungsten powder and carbide manufacturing' ],
    slug: 'ammonium-paratungstate'
  },
  {
    category: 'inorganic',
    name: 'Ammonium Persulphate',
    alias: 'APS',
    keywords: 'Ammonium Per Sulphate Ammonium Persulfate',
    customers: 'Polymer and electronics manufacturers',
    industries: [ 'Chemical', 'Paint', 'Plastic' ],
    description: 'A persulphate salt used as an initiator in polymer manufacture and as an oxidising reagent in selected industrial processes.',
    applications: [ 'Polymer production', 'Electronics surface processing' ],
    slug: 'ammonium-persulphate'
  },
  {
    category: 'specialty',
    name: 'Ammonium Bisulphite',
    alias: 'Ammonium Hydrogen Sulphite',
    keywords: 'Ammonium Bisulfite ABS',
    customers: 'Water treatment and oilfield operators',
    industries: [ 'Water Treatment', 'Oil & Gas' ],
    family: 'ammonium-bisulphites',
    description: 'A liquid reducing agent used to remove dissolved oxygen from industrial process water. Compare grades by active concentration and the needs of the system.',
    applications: [ 'Industrial water treatment', 'Oilfield water circuits', 'Photographic chemical processing' ],
    slug: 'ammonium-bisulphite'
  },
  {
    category: 'specialty',
    name: 'Ammonium Bisulphite (Catalysed)',
    grade: 'Catalysed solution',
    keywords: 'Ammonium Bisulphite Catalyzed Ammonium Bisulfite ABS catalyzed',
    customers: 'Oilfield and industrial water treatment operators',
    industries: [ 'Water Treatment', 'Oil & Gas' ],
    family: 'ammonium-bisulphites',
    description: 'An ammonium bisulphite formulation with a catalyst to accelerate oxygen removal. Request the active concentration and catalyst specification for the selected grade.',
    applications: [ 'Oilfield injection water treatment', 'Industrial oxygen-scavenging systems' ],
    slug: 'ammonium-bisulphite-catalysed'
  },
  {
    category: 'specialty',
    name: 'Ammonium Bisulphite (Winterised)',
    grade: 'Winterised solution',
    keywords: 'Ammonium Bisulphite Winterized Ammonium Bisulfite ABS winterized',
    customers: 'Cold-climate oilfield operators',
    industries: [ 'Water Treatment', 'Oil & Gas' ],
    family: 'ammonium-bisulphites',
    description: 'An oxygen-scavenger formulation intended for cold-weather service. Specify the expected temperature range when requesting grade and performance data.',
    applications: [ 'Cold-climate oilfield water treatment', 'Outdoor industrial water circuits' ],
    slug: 'ammonium-bisulphite-winterised'
  },
  {
    category: 'organic',
    name: 'Acetyl Chloride',
    customers: 'Fine-chemical manufacturers',
    industries: [ 'Chemical', 'Pharma' ],
    family: 'acyl-chlorides',
    description: 'An acyl chloride used as an acetylating reagent in professional chemical manufacturing. Procurement requirements commonly include assay and impurity limits.',
    applications: [ 'Fine-chemical manufacturing', 'Pharmaceutical intermediate production' ],
    slug: 'acetyl-chloride'
  },
  {
    category: 'inorganic',
    name: 'Ammonium Molybdate',
    customers: 'Catalyst and specialty-chemical manufacturers',
    industries: [ 'Chemical', 'Agriculture' ],
    family: 'molybdates',
    description: 'A source of molybdenum for catalysts and other industrial products. Confirm the exact salt and hydration state against your material specification.',
    applications: [ 'Catalyst manufacture', 'Molybdenum compound production', 'Micronutrient formulation' ],
    slug: 'ammonium-molybdate'
  },
  {
    category: 'inorganic',
    name: 'Ammonium Thiosulphate',
    keywords: 'Ammonium Thio Sulphate Ammonium Thiosulfate ATS',
    customers: 'Fertilizer and photographic chemical manufacturers',
    industries: [ 'Agriculture', 'Chemical' ],
    family: 'thiosulphates',
    description: 'A thiosulphate solution with uses in liquid nutrient formulations and photographic fixing chemistry. Confirm concentration and impurity requirements for the intended process.',
    applications: [ 'Liquid fertilizer blending', 'Photographic fixer formulations' ],
    slug: 'ammonium-thiosulphate'
  },
  {
    category: 'inorganic',
    name: 'Calcium Chloride',
    customers: 'Industrial chemical and construction buyers',
    industries: [ 'Construction', 'Oil & Gas' ],
    description: 'A water-soluble calcium salt used in applications that rely on moisture uptake, freeze-point depression or soluble calcium. Available forms should be confirmed against your specification.',
    applications: [ 'Dust suppression', 'Industrial brines', 'Construction admixtures' ],
    slug: 'calcium-chloride'
  },
  {
    category: 'organic',
    name: 'Chloroacetyl Chloride',
    customers: 'Specialty-chemical manufacturers',
    industries: [ 'Chemical', 'Pharma' ],
    family: 'acyl-chlorides',
    description: 'A chlorinated acyl chloride used as an intermediate in commercial fine-chemical production. Ask for the assay and impurity profile for the grade under review.',
    applications: [ 'Fine-chemical production', 'Pharmaceutical intermediate manufacturing' ],
    slug: 'chloroacetyl-chloride'
  },
  {
    category: 'inorganic',
    name: 'Cobalt Sulphate',
    keywords: 'Cobalt Sulfate',
    customers: 'Metal finishing and chemical manufacturers',
    industries: [ 'Chemical' ],
    description: 'A soluble cobalt salt used as a source of cobalt ions in industrial formulations. Specify the hydration state and metal assay when enquiring.',
    applications: [ 'Metal finishing', 'Cobalt compound production' ],
    slug: 'cobalt-sulphate'
  },
  {
    category: 'specialty',
    name: 'Corrosion Inhibitor',
    customers: 'Industrial water and oilfield operators',
    industries: [ 'Water Treatment', 'Oil & Gas' ],
    family: 'oxygen-control',
    description: 'A treatment chemical for corrosion-control programmes. Product selection depends on the system materials, water chemistry and operating conditions.',
    applications: [ 'Industrial water circuits', 'Oilfield water systems' ],
    slug: 'corrosion-inhibitor'
  },
  {
    category: 'organic',
    name: 'DL Tartaric Acid',
    keywords: 'DL-Tartaric Acid Racemic Tartaric Acid',
    customers: 'Ingredient and specialty-chemical buyers',
    industries: [ 'Food', 'Chemical' ],
    description: 'The racemic form of tartaric acid, used where a formulation calls for the DL grade. Confirm the required end-use specification when sourcing.',
    applications: [ 'Acidity control', 'Specialty-chemical formulation' ],
    slug: 'dl-tartaric-acid'
  },
  {
    category: 'specialty',
    name: 'Enhanced Triazine-Based H₂S Scavenger',
    keywords: 'Enhanced Triazine Based H2S Scavenger Hydrogen Sulfide Hydrogen Sulphide',
    customers: 'Oil and gas operators',
    industries: [ 'Oil & Gas' ],
    family: 'h2s-scavengers',
    description: 'An enhanced triazine formulation for hydrogen sulphide control in oil and gas streams. Request grade-specific performance data for the stream being treated.',
    applications: [ 'Oil and gas processing', 'Produced-fluid treatment' ],
    slug: 'enhanced-triazine-based-h2s-scavenger'
  },
  {
    category: 'inorganic',
    name: 'Ferric Chloride Anhydrous',
    grade: 'Anhydrous',
    customers: 'Water treatment and metal processing buyers',
    industries: [ 'Water Treatment', 'Chemical' ],
    description: 'A solid iron(III) chloride grade. It can be sourced for water treatment, etching and other industrial processes that specify an anhydrous starting material.',
    applications: [ 'Water and wastewater treatment', 'Metal etching', 'Chemical processing' ],
    slug: 'ferric-chloride-anhydrous'
  },
  {
    category: 'organic',
    name: 'Guanidine Carbonate',
    customers: 'Specialty chemical and textile manufacturers',
    industries: [ 'Chemical', 'Detergent', 'Textile' ],
    description: 'An alkaline guanidine salt for specialty formulations. Buyers commonly specify assay and impurity limits for the process in which it will be used.',
    applications: [ 'Technical textile formulations', 'Specialty chemical manufacturing' ],
    slug: 'guanidine-carbonate'
  },
  {
    category: 'organic',
    name: 'Guanidine Nitrate',
    customers: 'Specialty chemical manufacturers',
    industries: [ 'Chemical' ],
    description: 'A specialty guanidine salt listed for industrial enquiries. Provide the intended application, grade and destination for a supply review.',
    slug: 'guanidine-nitrate'
  },
  {
    category: 'organic',
    name: 'Monochloroacetic Acid',
    alias: 'MCA',
    keywords: 'Mono Chloro Acetic Acid',
    customers: 'Specialty-chemical and cellulose derivative manufacturers',
    industries: [ 'Chemical' ],
    family: 'chloroacetic-acids',
    description: 'A chlorinated organic acid used as an intermediate in specialty manufacturing. The required assay and by-product limits depend on the downstream process.',
    applications: [ 'Cellulose derivative manufacturing', 'Specialty-chemical intermediates' ],
    slug: 'monochloroacetic-acid'
  },
  {
    category: 'organic',
    name: 'Monoethanolamine',
    alias: 'MEA',
    customers: 'Gas treatment and chemical formulators',
    industries: [ 'Chemical', 'Oil & Gas', 'Detergent', 'Textile' ],
    description: 'An alkanolamine used for acid gas treatment, pH adjustment and as a raw material in chemical formulations.',
    applications: [ 'Industrial gas treatment', 'Cleaning product formulation', 'Chemical intermediate production' ],
    slug: 'monoethanolamine'
  },
  {
    category: 'specialty',
    name: 'Oxygen Scavenger',
    customers: 'Industrial water treatment operators',
    industries: [ 'Water Treatment', 'Oil & Gas' ],
    family: 'oxygen-control',
    description: 'A treatment chemical used to lower dissolved oxygen in water systems. Ask for the chemistry and active content suited to the system under review.',
    applications: [ 'Industrial water circuits', 'Oilfield water treatment' ],
    slug: 'oxygen-scavenger'
  },
  {
    category: 'inorganic',
    name: 'Phosphoric Acid',
    customers: 'Fertilizer and chemical manufacturers',
    industries: [ 'Agriculture', 'Chemical' ],
    family: 'phosphates',
    description: 'An inorganic acid used as a source of phosphate and to control acidity. Concentration and grade are essential purchase specifications.',
    applications: [ 'Phosphate fertilizer production', 'Metal surface treatment', 'Industrial pH adjustment' ],
    slug: 'phosphoric-acid'
  },
  {
    category: 'inorganic',
    name: 'Precipitated Silica',
    keywords: 'Precipitate Silica',
    customers: 'Rubber and coatings manufacturers',
    industries: [ 'Paint', 'Plastic' ],
    description: 'A synthetic amorphous silica used as a functional filler. Grades differ in surface area, particle properties and the effect they have on the formulation.',
    applications: [ 'Reinforcement in rubber compounds', 'Coating and industrial formulations' ],
    slug: 'precipitated-silica'
  },
  {
    category: 'organic',
    name: 'Potassium Metabisulphite (Food Grade)',
    alias: 'Potassium Pyrosulphite',
    keywords: 'Potassium Meta Bisulphite Potassium Metabisulfite',
    customers: 'Beverage and ingredient manufacturers',
    industries: [ 'Food', 'Chemical' ],
    family: 'metabisulphites',
    description: 'A sulphite source used where a formulation calls for the potassium salt. Grade and use documentation are especially important in beverage applications.',
    applications: [ 'Wine and beverage processing', 'Industrial reducing formulations' ],
    slug: 'potassium-metabisulphite',
    grade: 'Food grade'
  },
  {
    category: 'inorganic',
    name: 'Potassium Hydroxide Pellets',
    grade: 'Pellets',
    alias: 'Caustic Potash',
    keywords: 'KOH',
    customers: 'Soap and chemical manufacturers',
    industries: [ 'Detergent', 'Textile', 'Chemical' ],
    description: 'A solid alkali supplied in pellet form for formulations that require potassium hydroxide. Confirm assay and packaging requirements when enquiring.',
    applications: [ 'Soap manufacture', 'Potassium salt production', 'Industrial pH adjustment' ],
    slug: 'potassium-hydroxide-pellets'
  },
  {
    category: 'inorganic',
    name: 'Potassium Thiosulphate',
    alias: 'KTS',
    keywords: 'Potassium Thio Sulphate Potassium Thiosulfate',
    customers: 'Liquid fertilizer manufacturers',
    industries: [ 'Agriculture' ],
    family: 'thiosulphates',
    description: 'A liquid fertilizer ingredient that supplies both potassium and sulphur. Specify the nutrient analysis required for the blend.',
    applications: [ 'Liquid fertilizer blending', 'Agricultural nutrient formulations' ],
    slug: 'potassium-thiosulphate'
  },
  {
    category: 'organic',
    name: 'Resorcinol',
    alias: '1,3-Benzenediol',
    customers: 'Rubber and resin manufacturers',
    industries: [ 'Chemical', 'Paint', 'Plastic' ],
    description: 'An aromatic intermediate used in adhesive and resin systems. Assay and impurity limits help determine suitability for a formulation.',
    applications: [ 'Rubber bonding systems', 'Specialty resins and adhesives' ],
    slug: 'resorcinol'
  },
  {
    category: 'organic',
    name: 'Sodium Acid Pyrophosphate',
    alias: 'SAPP',
    customers: 'Bakery ingredient manufacturers',
    industries: [ 'Food' ],
    family: 'phosphates',
    description: 'An acidic phosphate used in selected leavening systems. The reaction-rate grade is a useful specification for bakery applications.',
    applications: [ 'Baking powder and premixes', 'Food ingredient formulation' ],
    slug: 'sodium-acid-pyrophosphate'
  },
  {
    category: 'organic',
    name: 'Sodium Metabisulphite (Food Grade)',
    grade: 'Food grade',
    keywords: 'Sodium Meta Bisulphite Food Grade Sodium Metabisulfite SMBS',
    customers: 'Food and beverage ingredient buyers',
    industries: [ 'Food' ],
    family: 'metabisulphites',
    description: 'The food-grade listing for this sulphite ingredient, used in suitable formulations for its reducing and antioxidant properties. Request grade documentation for the destination market and intended use.',
    applications: [ 'Food ingredient formulation', 'Beverage processing' ],
    slug: 'sodium-metabisulphite-food-grade'
  },
  {
    category: 'organic',
    name: 'Sodium Dodecylbenzene Sulfonate Powder',
    grade: 'Powder',
    keywords: 'Sodium Dodecyl Benzene Sulfonate Powder Sulphonate SDBS',
    customers: 'Powder detergent manufacturers',
    industries: [ 'Detergent', 'Textile' ],
    family: 'sdbs',
    description: 'An anionic surfactant in a dry format for powdered formulations. Ask for the active matter content and powder characteristics required for blending.',
    applications: [ 'Powder detergents', 'Industrial cleaning blends' ],
    slug: 'sodium-dodecylbenzene-sulfonate-powder'
  },
  {
    category: 'organic',
    name: 'Sodium Dodecylbenzene Sulfonate Solution',
    grade: 'Solution',
    keywords: 'Sodium Dodecyl Benzene Sulfonate Solution Sulphonate SDBS',
    customers: 'Liquid detergent formulators',
    industries: [ 'Detergent', 'Textile' ],
    family: 'sdbs',
    description: 'An anionic surfactant supplied in liquid form for wetting, emulsifying and cleaning formulations. Confirm concentration and compatibility with the rest of the blend.',
    applications: [ 'Liquid detergents', 'Industrial cleaners', 'Emulsifying formulations' ],
    slug: 'sodium-dodecylbenzene-sulfonate-solution'
  },
  {
    category: 'inorganic',
    name: 'Sodium Monofluorophosphate',
    alias: 'SMFP',
    keywords: 'MFP',
    customers: 'Oral care manufacturers',
    industries: [ 'Chemical' ],
    description: 'An inorganic phosphate salt used as a fluoride source in oral-care product manufacturing. Request the specification for the intended formulation and market.',
    applications: [ 'Toothpaste formulation', 'Oral-care ingredient manufacturing' ],
    slug: 'sodium-monofluorophosphate'
  },
  {
    category: 'inorganic',
    name: 'Sodium Metasilicate Pentahydrate',
    grade: 'Pentahydrate (5H₂O)',
    keywords: 'Sodium Metasilicate 5H2O Sodium Meta Silicate 5H2O',
    customers: 'Detergent and cleaning product manufacturers',
    industries: [ 'Detergent', 'Textile' ],
    family: 'metasilicates',
    description: 'The five-water hydrate of sodium metasilicate, used as an alkaline builder. Its water content matters when comparing it with the anhydrous and nonahydrate forms.',
    applications: [ 'Powder detergent blends', 'Industrial cleaning', 'Metal surface preparation' ],
    slug: 'sodium-metasilicate-pentahydrate'
  },
  {
    category: 'inorganic',
    name: 'Sodium Metasilicate Nonahydrate',
    grade: 'Nonahydrate (9H₂O)',
    keywords: 'Sodium Metasilicate 9H2O Sodium Meta Silicate 9H2O',
    customers: 'Industrial cleaner formulators',
    industries: [ 'Detergent', 'Textile' ],
    family: 'metasilicates',
    description: 'The nine-water hydrate of sodium metasilicate, used as a source of alkalinity in cleaning formulations. Confirm the hydrate before comparing material on a weight basis.',
    applications: [ 'Alkaline cleaners', 'Detergent formulations' ],
    slug: 'sodium-metasilicate-nonahydrate'
  },
  {
    category: 'inorganic',
    name: 'Sodium Metasilicate Anhydrous',
    grade: 'Anhydrous',
    keywords: 'Sodium Meta Silicate Anhydrous',
    customers: 'Dry detergent and industrial cleaning formulators',
    industries: [ 'Detergent', 'Textile' ],
    family: 'metasilicates',
    description: 'Sodium metasilicate without water of crystallisation. It is used in dry formulations that specify the anhydrous grade for alkalinity and silicate content.',
    applications: [ 'Dry detergent blends', 'Industrial degreasers' ],
    slug: 'sodium-metasilicate-anhydrous'
  },
  {
    name: 'Sodium Bisulphite (Food Grade)',
    grade: 'Food grade',
    family: 'sodium-bisulphites',
    category: 'inorganic',
    industries: [ 'Food' ],
    description: 'The food grade of sodium bisulphite. Include your intended application and destination when requesting grade documentation.'
  },
  {
    category: 'inorganic',
    name: 'Sodium Bisulphite (Technical Grade)',
    grade: 'Technical grade',
    keywords: 'Sodium BI Sulphite Sodium Bisulfite NaHSO3',
    customers: 'Water treatment and textile processors',
    industries: [ 'Water Treatment', 'Detergent', 'Textile' ],
    family: 'sodium-bisulphites',
    description: 'A solid reducing agent used in processes that need to neutralise residual chlorine or other oxidants. Specify the solid grade when comparing against solution quotations.',
    applications: [ 'Industrial dechlorination', 'Textile processing', 'Photographic chemicals' ],
    slug: 'sodium-bisulphite'
  },
  {
    category: 'inorganic',
    name: 'Sodium Bisulphite Solution',
    grade: 'Solution',
    keywords: 'Sodium BI Sulphite Solution Sodium Bisulfite Solution NaHSO3',
    customers: 'Water and wastewater treatment operators',
    industries: [ 'Water Treatment', 'Detergent', 'Textile' ],
    family: 'sodium-bisulphites',
    description: 'An aqueous reducing agent used for dechlorination and other process-water treatments. Confirm active concentration and the grade required by the treatment system.',
    applications: [ 'Water and wastewater dechlorination', 'Textile processing', 'Industrial process water' ],
    slug: 'sodium-bisulphite-solution'
  },
  {
    category: 'inorganic',
    name: 'Sodium Orthosilicate',
    alias: 'Tetrasodium Silicate',
    keywords: 'Sodium Ortho Silicate SOS',
    customers: 'Industrial cleaning and metal treatment formulators',
    industries: [ 'Detergent', 'Textile', 'Chemical' ],
    family: 'silicate-powders',
    description: 'A strongly alkaline silicate used in cleaning and metal-processing formulations. It is a distinct chemical from sodium metasilicate.',
    applications: [ 'Industrial degreasing', 'Detergent formulation', 'Metal surface preparation' ],
    slug: 'sodium-orthosilicate'
  },
  {
    category: 'inorganic',
    name: 'Sodium Tungstate',
    alias: 'Disodium Tungstate',
    keywords: 'Sodium Tungstage',
    customers: 'Specialty chemical and catalyst manufacturers',
    industries: [ 'Chemical' ],
    family: 'tungstates',
    description: 'A soluble sodium salt used as a source of tungsten. Confirm hydration state and impurity limits for your intended material specification.',
    applications: [ 'Catalyst manufacture', 'Tungsten compound production' ],
    slug: 'sodium-tungstate'
  },
  {
    name: 'Sodium Sulphite (Food Grade)',
    grade: 'Food grade',
    family: 'sodium-sulphites',
    category: 'inorganic',
    industries: [ 'Food' ],
    description: 'The food grade of sodium sulphite. Include your intended application and destination when requesting grade documentation.'
  },
  {
    category: 'inorganic',
    name: 'Sodium Sulphite (Technical Grade)',
    keywords: 'Sodium Sulfite',
    customers: 'Water treatment and pulp processors',
    industries: [ 'Water Treatment', 'Chemical' ],
    family: 'sodium-sulphites',
    description: 'An inorganic reducing salt with applications in oxygen control and industrial processing. Specify the required assay and physical form.',
    applications: [ 'Industrial water treatment', 'Pulp and paper processing', 'Photographic formulations' ],
    slug: 'sodium-sulphite',
    grade: 'Technical grade'
  },
  {
    category: 'inorganic',
    name: 'Sodium Silicate Powder (Neutral)',
    grade: 'Neutral powder',
    keywords: 'Sodium Silicate Powder Neutral',
    customers: 'Construction and foundry product manufacturers',
    industries: [ 'Construction', 'Foundry' ],
    family: 'silicate-powders',
    description: 'A powdered sodium silicate grade identified by its silica-to-alkali ratio. Ask for the ratio and solubility data for the binder or dry mix under review.',
    applications: [ 'Dry construction mixes', 'Foundry binder formulations', 'Silica material production' ],
    slug: 'sodium-silicate-powder-neutral'
  },
  {
    category: 'inorganic',
    name: 'Sodium Nitrite',
    customers: 'Metal treatment and industrial chemical manufacturers',
    industries: [ 'Chemical' ],
    description: 'An inorganic nitrite salt used in selected industrial processing and corrosion-control formulations. Specify the grade and end-use requirements when enquiring.',
    applications: [ 'Industrial corrosion-control formulations', 'Metal treatment' ],
    slug: 'sodium-nitrite'
  },
  {
    category: 'inorganic',
    name: 'Sodium Silicate Powder (Alkaline)',
    grade: 'Alkaline powder',
    keywords: 'Sodium Silicate Powder Alkaline Sodium Silicate Powder Alkline',
    customers: 'Detergent and industrial formulating teams',
    industries: [ 'Detergent', 'Textile', 'Construction' ],
    family: 'silicate-powders',
    description: 'A powdered sodium silicate grade for formulations that call for a higher alkali proportion. The silica-to-alkali ratio helps identify the right grade.',
    applications: [ 'Detergent powders', 'Alkaline cleaning formulations', 'Dry binder systems' ],
    slug: 'sodium-silicate-powder-alkaline'
  },
  {
    category: 'inorganic',
    name: 'Sodium Molybdate',
    customers: 'Corrosion-control and micronutrient formulators',
    industries: [ 'Water Treatment', 'Agriculture' ],
    family: 'molybdates',
    description: 'A soluble molybdenum source used in industrial formulations and micronutrient blends. Confirm the hydrate and molybdenum content for the purchasing specification.',
    applications: [ 'Corrosion-control formulations', 'Agricultural micronutrient blends' ],
    slug: 'sodium-molybdate'
  },
  {
    category: 'inorganic',
    name: 'Sodium Metabisulphite (Technical Grade)',
    alias: 'SMBS',
    keywords: 'Sodium Meta BI Sulphite Sodium Meta Bisulphite Sodium Metabisulfite',
    customers: 'Water treatment and chemical processors',
    industries: [ 'Water Treatment', 'Detergent', 'Textile' ],
    family: 'metabisulphites',
    description: 'A dry sulphite source used as a reducing agent in industrial processing. The industrial and food-grade listings support different end-use documentation requirements.',
    applications: [ 'Water treatment and dechlorination', 'Pulp and textile processing', 'Industrial reduction' ],
    slug: 'sodium-metabisulphite',
    grade: 'Technical grade'
  },
  {
    category: 'inorganic',
    name: 'Sodium Hexametaphosphate',
    alias: 'SHMP',
    keywords: 'Sodium Hexa Meta Phosphate',
    customers: 'Water treatment and mineral processing formulators',
    industries: [ 'Water Treatment', 'Ceramic', 'Glass' ],
    family: 'phosphates',
    description: 'A condensed phosphate used to bind hardness ions and disperse solids. Ask for the grade suited to the water or slurry being treated.',
    applications: [ 'Industrial water treatment', 'Ceramic slip and mineral slurry dispersion' ],
    slug: 'sodium-hexametaphosphate'
  },
  {
    category: 'organic',
    name: 'Sodium Citrate Monohydrate',
    grade: 'Monohydrate',
    customers: 'Ingredient and specialty-chemical buyers',
    industries: [ 'Food', 'Chemical' ],
    family: 'sodium-citrate',
    description: 'A citrate salt specified in its monohydrate form for applications that require this hydrate. Include the exact sodium citrate species and application requirements in the enquiry.',
    applications: [ 'Buffer formulations', 'Specialty ingredient blends' ],
    slug: 'sodium-citrate-monohydrate'
  },
  {
    category: 'organic',
    name: 'Trichloroacetyl Chloride',
    keywords: 'Trichloro Acetyle Chloride',
    customers: 'Specialty chemical manufacturers',
    industries: [ 'Chemical' ],
    family: 'acyl-chlorides',
    description: 'A chlorinated acyl chloride used as an intermediate in professional chemical manufacturing. Confirm assay, impurity limits and the required supplier documentation.',
    applications: [ 'Fine-chemical manufacturing', 'Specialty intermediate production' ],
    slug: 'trichloroacetyl-chloride'
  },
  {
    category: 'specialty',
    name: 'Triazine based H2S Scavenger',
    keywords: 'Triazine Based H2S Scavenger Hydrogen Sulfide Hydrogen Sulphide',
    customers: 'Oil and gas operators',
    industries: [ 'Oil & Gas' ],
    family: 'h2s-scavengers',
    description: 'A triazine formulation used to reduce hydrogen sulphide in oil and gas processing streams. Product selection depends on the composition and operating conditions of the stream.',
    applications: [ 'Oil and gas processing', 'Produced-fluid treatment' ],
    slug: 'triazine-based-h2s-scavenger',
    cas: '4719-04-4'
  },
  {
    category: 'inorganic',
    name: 'Trisodium Phosphate',
    alias: 'TSP',
    keywords: 'Tri Sodium Phosphate Tri Sodium Phoshphate',
    customers: 'Industrial cleaners and water treatment formulators',
    industries: [ 'Detergent', 'Textile', 'Water Treatment' ],
    family: 'phosphates',
    description: 'An alkaline phosphate used as a builder and pH-adjusting ingredient. Specify the hydrate and physical form in your purchasing request.',
    applications: [ 'Industrial cleaning', 'Water treatment formulations', 'Surface preparation' ],
    slug: 'trisodium-phosphate'
  },
  {
    category: 'organic',
    name: 'Trichloroacetic Acid',
    alias: 'TCA',
    keywords: 'Tri Chloro Acetic Acid',
    customers: 'Laboratory and specialty chemical buyers',
    industries: [ 'Chemical' ],
    family: 'chloroacetic-acids',
    description: 'A chlorinated organic acid used as a reagent in laboratory and specialty manufacturing settings. Specify the assay and grade for the intended end use.',
    applications: [ 'Analytical laboratory work', 'Specialty-chemical manufacturing' ],
    slug: 'trichloroacetic-acid'
  },
  {
    category: 'organic',
    name: 'Trichloroethylene',
    alias: 'TCE',
    keywords: 'Trichloroethene',
    customers: 'Industrial chemical buyers',
    industries: [ 'Chemical' ],
    description: 'A chlorinated industrial solvent. Enquiries should specify the intended use and destination so grade, documentation and supply eligibility can be reviewed.',
    applications: [ 'Industrial solvent applications, subject to review' ],
    slug: 'trichloroethylene'
  },
  {
    category: 'inorganic',
    name: 'Urea Phosphate',
    customers: 'Fertilizer manufacturers',
    industries: [ 'Agriculture' ],
    family: 'phosphates',
    description: 'A water-soluble fertilizer ingredient that supplies nitrogen and phosphorus and contributes acidity to the formulation.',
    applications: [ 'Water-soluble fertilizer blends', 'Fertigation nutrient formulations' ],
    slug: 'urea-phosphate'
  }
];

function slugify(value) {
  return value.toLowerCase().replaceAll('₂', '2').replace(/[^a-z0-9]+/g, '-').replace(/-$/, '');
}

function productHref(product) {
  return '/products/' + (product.slug || slugify(product.name)) + '/';
}

const industries = [...new Set(products.flatMap(p => p.industries))].sort();
products.sort((a, b) => a.name.localeCompare(b.name, 'en'));

if (typeof module !== 'undefined') module.exports = { products, categories, families, industries, slugify, productHref };

function catalogCsv(items) {
  const rows = [['Product','Category','HS code','DG screening (preliminary)','Packing','Target industry','Grade','CAS number'],
    ...items.map(p => [p.name, categories.find(c=>c.id===p.category).name, p.hs, p.dg, p.packing, p.industries.join(' / '), p.grade, p.cas])];
  return '\uFEFF' + rows.map(row => row.map(value => '"' + (value || '').replaceAll('"','""') + '"').join(',')).join('\r\n');
}
if (typeof module !== 'undefined') module.exports.catalogCsv = catalogCsv;
