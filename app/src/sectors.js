import {products, industries, slugify} from '../../dist/assets/catalog-data.js';

// The headline and sourcing note are written for the selection on this route.
// Use the catalog name as the join key, even when the public title is plural.
const profiles = [
 ['Glass','Glass','55d7e8','Fluted glass','Compare quartz powder, lumps and processed white silica sand alongside dense soda ash and feldspar. For quartz enquiries, include the form and iron limit you need.'],
 ['Agriculture','Agriculture','c2db89','Folded leaves','Source sulphates, thiosulphates and phosphates for fertilizer blends. Include the nutrient analysis and physical form your specification calls for.'],
 ['Ceramic','Ceramics','f9cfa1','Thrown porcelain','Choose between ceramic grade kaolin and crude china clay, then compare quartz, feldspar and dolomite for your ceramic body or glaze.'],
 ['Chemical','Chemical manufacturing','80d2de','Laboratory flask','Browse reagents, salts and process chemicals by name or HS code. For a closer grade match, specify assay, form and impurity limits.'],
 ['Coating','Coatings','fda881','Layered finishes','For aluminium hydroxide in coatings, include the particle size distribution and surface treatment you want to compare.'],
 ['Construction','Construction','e3bc96','Cast arches','Find acrylic polymer powder, sodium gluconate and mineral inputs for building materials. Tell us whether the order is for a dry mix, concrete or another application.'],
 ['Detergent','Detergents','94e3ff','Soap bubbles','Compare light and dense soda ash, citric acid and cellulose derivatives for cleaning products. Specify whether you make powders or liquids.'],
 ['Drilling','Drilling','efad76','Helical drill','Looking for crude bentonite for drilling fluids? Share your target test values, delivery location and required quantity in jumbo bags.'],
 ['Feed','Animal feed','dfae65','Pressed pellets','Find ferrous sulphate and sodium bicarbonate for feed enquiries. Include the grade, destination and supporting documents you need.'],
 ['Food','Food','ffd692','Citrus section','Compare citric acid grades, gums, starches and other ingredients by form and pack size. Include the food specification and destination in your enquiry.'],
 ['Foundry','Foundries','ff9158','Cast wheel','Compare processed white and brown silica sands alongside crude and ground bentonite for foundry work. Specify grain size and packing.'],
 ['Industrial','Industrial processes','b6c7ef','Machined fins','Explore binders, polymers and minerals for general manufacturing. Include the process, material grade and quantity when asking for a quote.'],
 ['Oil & Gas','Oil & gas','ce9766','Pipe manifold','Compare oxygen scavengers, corrosion inhibitors and bisulphite grades. Name the service conditions and documentation your team needs to review.'],
 ['Paint','Paint','ff917a','Pigment ribbons','Compare ground and precipitated calcium carbonate with talc, kaolin and barium sulphate. Include the brightness and particle size you need.'],
 ['Paper','Paper','f9e6c5','Fanned paper','Browse fillers and binders for papermaking, from ground calcium carbonate to starch. Tell us the sheet grade and whether the order is for a coating or the furnish.'],
 ['Personal Care','Personal care','f7abd0','Serum dropper','Compare your glycerine specification with the available drum packing. Include the purity requirement and intended personal care application.'],
 ['Pharma','Pharmaceuticals','9ecfed','Capsule shells','Browse excipients and chemical inputs by name, grade or code. Identify the required compendial standard and documentation for supplier review.'],
 ['Plastic','Plastics','f3a6d9','Extruded filament','Compare mineral fillers, stearates and other polymer additives. Include the resin, process and surface treatment in your request.'],
 ['Rubber','Rubber','a3b2dc','Elastomer rings','Find zinc oxide, stearic acid and mineral fillers for rubber compounds. Ask for the grade and particle size listed in your formulation.'],
 ['Textile','Textiles','d5aefa','Woven fibres','Browse starch, sodium alginate and process chemicals for textile production. Mention the fibre, finishing step and viscosity requirements.'],
 ['Tiles','Tiles','90dfcd','Glazed tiles','For ceramic grade kaolin in tile bodies, share your target fired colour and particle size. Compare 25 kg and jumbo packing.'],
 ['Toothpaste','Toothpaste','8be9dc','Striped paste','Compare sorbitol in drums with sorbitol powder for oral care products. Include your preferred form and concentration.'],
 ['Water Treatment','Water treatment','77cbff','Water ripple','Find aluminium sulphate, bisulphites and other treatment chemicals. Include the type of water system and the material specification in your request.']
];

export const sectors=profiles.map(([name,title,tint,art,description])=>{
  const slug=slugify(name);
  const items=products.filter(p=>p.industries.includes(name));
  return {name,title,slug,art,tint,description,items,href:'/industries/'+slug+'/',image:'/assets/processes/'+slug+'.webp',thumb:'/assets/processes/thumb/'+slug+'.webp'};
});
if(industries.length!==sectors.length || industries.some(i=>!sectors.some(s=>s.name===i))) throw Error('Industry profiles and products disagree');
