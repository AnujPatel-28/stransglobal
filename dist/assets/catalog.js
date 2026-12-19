'use strict';

const industries = [
  { id: 'food', name: 'Food & Ingredients', icon: 'M12 22V8M12 8C7 5 12 1 12 1S17 5 12 8ZM12 14Q5 14 5 7Q12 7 12 14ZM12 14Q19 14 19 7Q12 7 12 14ZM12 21Q5 21 5 14Q12 14 12 21ZM12 21Q19 21 19 14Q12 14 12 21Z' },
  { id: 'detergents', name: 'Detergents & Textiles', icon: 'M2 8L5 4L9 3Q12 9 15 3L19 4L22 8L18 11L17 10V21H7V10L6 11Z' },
  { id: 'coatings', name: 'Paints & Plastics', icon: 'M3 3H18V10H3ZM18 6H22V13H11V16M9 16H13V22H9Z' },
  { id: 'construction', name: 'Construction', icon: 'M2 21H22M4 21V5L14 2V21M14 9H20V21M8 8H10M8 12H10M8 16H10' },
  { id: 'agriculture', name: 'Agriculture & Fertilizers', icon: 'M3 22L16 9M7 18C0 8 11 6 21 3C20 14 16 22 7 18Z' },
  { id: 'foundry', name: 'Foundry & Drilling', icon: 'M2 21H22V9L15 13V9L9 13L8 3H5L4 13H2ZM6 17H8M12 17H14M18 17H19' },
  { id: 'ceramics', name: 'Ceramics & Glass', icon: 'M7 2H17L15 6C15 10 21 11 20 16L17 22H7L4 16C3 11 9 10 9 6ZM9 6H15M5 12H19M4 16H20' },
  { id: 'pharma', name: 'Pharmaceuticals', icon: 'M5 11L12 4A5.66 5.66 0 0 1 20 12L12 20A5.66 5.66 0 0 1 4 12ZM8 8L16 16' },
];

const products = [
  { category: 'salts', name: 'Sodium Sulphate', grade: 'Sodium Sulphate Anhydrous', customers: 'Detergent manufacturers', industries: ['detergents'], hs: '28331100', keywords: 'Sodium Sulfate' },
  { category: 'salts', name: 'Sodium Bicarbonate', customers: 'Food and chemical distributors', industries: ['food'], hs: '28363000' },
  { category: 'minerals', name: 'Calcium Carbonate', customers: 'Paint and plastic manufacturers', industries: ['coatings'] },
  { category: 'additives', name: 'Citric Acid', customers: 'Food ingredient distributors', industries: ['food'] },
  { category: 'salts', name: 'Sodium Gluconate', customers: 'Construction chemical manufacturers', industries: ['construction'] },
  { category: 'starches', name: 'CMC', alias: 'Carboxymethyl Cellulose', customers: 'Detergent and textile industries', industries: ['detergents'] },
  { category: 'salts', name: 'Sodium Tripolyphosphate (STPP)', customers: 'Detergent manufacturers', industries: ['detergents'], hs: '28353100' },
  { category: 'salts', name: 'Magnesium Sulphate', customers: 'Fertilizer manufacturers', industries: ['agriculture'], keywords: 'Magnesium Sulfate' },
  { category: 'minerals', name: 'Talc Powder', customers: 'Plastic and paint industries', industries: ['coatings'] },
  { category: 'minerals', name: 'Bentonite', customers: 'Foundry and drilling industries', industries: ['foundry'] },
  { category: 'minerals', name: 'Kaolin Clay', customers: 'Ceramic manufacturers', industries: ['ceramics'] },
  { category: 'additives', name: 'Sodium Citrate', customers: 'Food and pharmaceutical industries', industries: ['food', 'pharma'] },
  { category: 'salts', name: 'Sodium Carbonate (Soda Ash)', customers: 'Glass manufacturers', industries: ['ceramics'], hs: '28362000' },
  { category: 'additives', name: 'Sodium Benzoate', customers: 'Food manufacturers', industries: ['food'] },
  { category: 'starches', name: 'Guar Gum', customers: 'Food and industrial manufacturers', industries: ['food'] },
  { category: 'additives', name: 'Potassium Sorbate', hs: '291619' },
  { category: 'additives', name: 'Sorbitol Powder', hs: '290544' },
  { category: 'starches', name: 'Xanthan Gum', hs: '391390' },
  { category: 'salts', name: 'Sodium Formate', hs: '29151200' },
  { category: 'starches', name: 'Sodium Alginate', hs: '391310' },
  { category: 'starches', name: 'Starch', hs: '1108' },
  { category: 'starches', name: 'Modified Starch', hs: '3505' },
  { category: 'polymers', name: 'Polyvinyl Alcohol (PVA)', hs: '390530' },
  { category: 'polymers', name: 'Polyvinyl Acetate', hs: '3905' },
  { category: 'stearates', name: 'Calcium Stearate', hs: '291570' },
  { category: 'stearates', name: 'Magnesium Stearate', hs: '291570' },
  { category: 'stearates', name: 'Zinc Stearate', hs: '291570' },
  { category: 'polymers', name: 'Acrylic Polymer Powder', hs: '3906' },
];

const byId = (id) => document.getElementById(id);
const catalogSearch = byId('catalog-search');
const heroSearch = byId('hero-search');
const industryFilter = byId('industry-filter');
const codeFilter = byId('code-filter');
const productRows = byId('product-rows');
const catalogTitle = byId('catalog-title');
const productDialog = byId('product-dialog');
const enquiryDialog = byId('enquiry-dialog');
const enquiryForm = byId('enquiry-form');
const enquiryProduct = byId('enquiry-product');
const enquiryStatus = byId('enquiry-status');
const enquiryOutput = byId('enquiry-output');
const enquiryEmail = byId('enquiry-email');
const configuredSalesEmail = enquiryForm.dataset.salesEmail?.trim() || '';
const salesEmail = /^[\w.+-]+@[\w-]+(?:\.[\w-]+)+$/.test(configuredSalesEmail) ? configuredSalesEmail : '';
const documentNames = {
  TDS: 'Technical Data Sheet (TDS)',
  SDS: 'Safety Data Sheet (SDS)',
};
const pageSize = 8;
let page = 1;
let results = [];
let selectedProduct;
const pricing = enquiryForm.elements.pricing;
const documentChecks = [...enquiryForm.querySelectorAll('input[name="documents"]')];
function updateRequestType() {
  const anyDocs = documentChecks.some(input => input.checked);
  pricing.setCustomValidity(pricing.checked || anyDocs ? '' : 'Select a quote or at least one data sheet.');
  byId('enquiry-title').textContent = pricing.checked ? 'Prepare a quote request' : 'Request data sheets';
  byId('order-details').hidden = !pricing.checked;
}

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function jumpToCatalog() {
  catalogTitle.tabIndex = -1;
  catalogTitle.focus({ preventScroll: true });
  byId('products').scrollIntoView();
}

const categories = [
  { id: 'salts', name: 'Chemical salts' },
  { id: 'minerals', name: 'Minerals & clays' },
  { id: 'additives', name: 'Food additives' },
  { id: 'starches', name: 'Gums & starches' },
  { id: 'polymers', name: 'Polymers' },
  { id: 'stearates', name: 'Stearates' },
];

const categoryFilter = byId('category-filter');
const categoryName = product => categories.find(c => c.id === product.category).name;
const allIndustries = product => industries.filter(item => product.industries?.includes(item.id)).map(item => item.name);

function browse(category = '', industry = '', query = '') {
  categoryFilter.value = category;
  industryFilter.value = industry;
  codeFilter.checked = false;
  catalogSearch.value = heroSearch.value = query;
  applyFilters();
  jumpToCatalog();
}

function renderChoices(items, type, filter) {
  const dropdown = byId(type === 'industry' ? 'ind-nav' : 'cat-nav');
  for (const item of items) {
    filter.append(new Option(item.name, item.id));
    const go = () => type === 'industry' ? browse('', item.id) : browse(item.id);
    const link = node('button', '', item.name);
    link.addEventListener('click', go);
    dropdown.append(link);

    const choice = node('button', type);
    choice.dataset[type] = item.id;
    if (type === 'industry') {
      const icon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      icon.setAttribute('viewBox', '0 0 24 24');
      icon.setAttribute('aria-hidden', 'true');
      const path = document.createElementNS(icon.namespaceURI, 'path');
      path.setAttribute('d', item.icon);
      icon.append(path);
      choice.append(icon);
    } else {
      const image = new Image();
      image.src = 'assets/' + item.id + '.webp';
      image.alt = '';
      const frame = node('span', 'photo');
      frame.append(image);
      choice.append(frame);
    }
    choice.append(node('span', '', item.name));
    choice.addEventListener('click', go);
    byId(type + '-grid').append(choice);
  }
  const all = node('a', 'text-button', 'View all ' + (type === 'industry' ? 'industries' : 'categories'));
  all.href = type === 'industry' ? '#industries' : '#categories';
  dropdown.append(all);
}

function matches(product, terms) {
  const searchable = normalizeSearch([product.name, product.alias, product.grade, product.customers,
    product.hs, product.keywords, categoryName(product), ...allIndustries(product)].join(' '));
  return terms.every(term => searchable.includes(term));
}

function normalizeSearch(text) {
  return text.toLowerCase().replace(/(?<=\d)[.,-](?=\d)/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
}

function applyFilters() {
  const terms = normalizeSearch(catalogSearch.value).split(' ').filter(Boolean);
  const industry = industryFilter.value;
  results = products.filter((product) => {
    if (industry === 'unlisted' ? product.industries?.length : industry && !product.industries?.includes(industry)) return false;
    if (codeFilter.checked && !product.hs) return false;
    if (categoryFilter.value && product.category !== categoryFilter.value) return false;
    return matches(product, terms);
  });
  byId('reset-filters').hidden = !(catalogSearch.value || industry || codeFilter.checked || categoryFilter.value);
  page = 1;
  renderResults();
}

function buildRow(product) {
  const row = node('tr');
  const productCell = node('td');
  const button = node('button', 'product-link', product.name);
  button.type = 'button';
  button.addEventListener('click', () => openProduct(product));
  productCell.append(button);
  if (product.grade || product.alias) productCell.append(node('span', 'product-alias', product.grade || product.alias));
  row.append(productCell, node('td', '', product.customers || '—'), node('td', 'hs-code', product.hs || '—'));
  return row;
}

function renderResults() {
  const start = (page - 1) * pageSize;
  const end = Math.min(start + pageSize, results.length);
  const pages = Math.ceil(results.length / pageSize);
  productRows.replaceChildren(...results.slice(start, end).map(buildRow));
  byId('result-count').textContent = results.length
    ? `Showing ${start + 1}–${end} of ${results.length} ${results.length === 1 ? 'product' : 'products'}`
    : '0 products';
  byId('table-wrap').hidden = !results.length;
  byId('empty-state').hidden = !!results.length;
  byId('download-catalog').disabled = !results.length;
  byId('pagination').hidden = pages < 2;
  byId('page-number').textContent = `Page ${page} of ${pages}`;
  byId('previous-page').disabled = page === 1;
  byId('next-page').disabled = page >= pages;
}

function changePage(direction) {
  page += direction;
  renderResults();
  const primary = byId(direction > 0 ? 'next-page' : 'previous-page');
  const other = byId(direction > 0 ? 'previous-page' : 'next-page');
  if (primary.disabled) other.focus({ preventScroll: true });
  byId('result-count').scrollIntoView({ block: 'start' });
}

function openProduct(product) {
  selectedProduct = product;
  byId('product-title').textContent = product.name;
  const fields = [
    ['Category', categoryName(product)],
    ['Grade', product.grade || 'Confirm grade with sales'],
    ['Full name', product.alias],
    ['Industry / customers', product.customers],
    [product.grade ? 'HS code for this grade' : 'HS code', product.hs],
    ['Specifications', 'Request a technical data sheet'],
    ['Packaging', 'Confirm pack sizes with sales'],
  ];
  const details = fields.filter(([, value]) => value).map(([label, value]) => {
    const item = node('div');
    item.append(node('dt', '', label), node('dd', '', value));
    return item;
  });
  byId('product-meta').replaceChildren(...details);
  productDialog.showModal();
}

function openEnquiry(product, requestDocuments = false) {
  enquiryForm.reset();
  pricing.checked = !requestDocuments;
  enquiryProduct.setCustomValidity('');
  enquiryProduct.value = product?.grade || product?.name || '';
  if (requestDocuments) {
    for (const checkbox of enquiryForm.querySelectorAll('input[name="documents"]')) {
      checkbox.checked = Object.hasOwn(documentNames, checkbox.value);
    }
  }
  enquiryStatus.hidden = true;
  enquiryOutput.hidden = true;
  enquiryOutput.value = '';
  updateRequestType();
  enquiryDialog.showModal();
  enquiryProduct.focus();
}

function downloadFile(contents, type, filename) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const anchor = node('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function downloadCatalog(items) {
  const records = [
    ['Product', 'Grade', 'Alternative name', 'Industry / customers', 'HS code'],
    ...items.map((product) => [product.name, product.grade, product.alias, product.customers, product.hs]),
  ];
  const csv = records.map((record) => record.map((value) => `"${(value || '').replaceAll('"', '""')}"`).join(',')).join('\r\n');
  downloadFile(`\uFEFF${csv}\r\n`, 'text/csv;charset=utf-8', 'strans-global-catalog.csv');
}

async function prepareEnquiry(event) {
  event.preventDefault();
  const formData = new FormData(enquiryForm);
  const product = formData.get('product').trim();
  if (!product) {
    enquiryProduct.setCustomValidity('Enter a product name.');
    enquiryProduct.reportValidity();
    return;
  }
  const quantity = formData.get('quantity').trim();
  const destination = formData.get('destination').trim();
  const notes = formData.get('notes').trim();
  const packaging = formData.get('packaging')?.trim();
  const replyEmail = formData.get('replyEmail')?.trim();
  const documents = Object.keys(documentNames)
    .filter((name) => formData.getAll('documents').includes(name))
    .map((name) => documentNames[name]);
  const request = !pricing.checked && documents.length
    ? `Please provide the requested documents for ${product}.`
    : `Please provide a quotation for ${product}.`;
  const message = [
    'Hello Strans Global,',
    '',
    request,
    pricing.checked && quantity && `Quantity: ${quantity}`,
    pricing.checked && destination && `Destination: ${destination}`,
    packaging && `Packaging requirements: ${packaging}`,
    notes && `Grade, specifications or other requirements: ${notes}`,
    documents.length > 0 && `Requested documents: ${documents.join(', ')}`,
    replyEmail && `Reply email: ${replyEmail}`,
    '',
    'Thank you.',
  ].filter((line) => typeof line === 'string').join('\n');
  enquiryOutput.value = message;
  enquiryOutput.hidden = false;
  if (event.submitter?.value === 'download') {
    downloadFile(message, 'text/plain;charset=utf-8', 'strans-global-enquiry.txt');
    enquiryStatus.textContent = 'Enquiry downloaded.';
  } else if (event.submitter?.value === 'email' && salesEmail) {
    const subject = !pricing.checked && documents.length ? 'Technical document request' : 'Quotation enquiry';
    enquiryStatus.textContent = 'Draft ready. Review and send it from your email app.';
    window.location.href = `mailto:${salesEmail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message.replaceAll('\n', '\r\n'))}`;
  } else {
    try {
      await navigator.clipboard.writeText(message);
      enquiryStatus.textContent = 'Enquiry copied to the clipboard.';
    } catch {
      enquiryOutput.focus();
      enquiryOutput.select();
      enquiryStatus.textContent = 'The enquiry is selected and ready to copy.';
    }
  }
  if (enquiryOutput.value === message) enquiryStatus.hidden = false;
}

renderChoices(categories, 'category', categoryFilter);
renderChoices(industries, 'industry', industryFilter);
const missingIndustries = products.filter(product => !product.industries?.length).length;
if (missingIndustries) {
  industryFilter.append(new Option('Industry not listed (' + missingIndustries + ')', 'unlisted'));
}
applyFilters();
byId('year').textContent = new Date().getFullYear();
for (const product of products) {
  byId('product-options').append(node('option', '', product.grade || product.name));
}

catalogSearch.addEventListener('input', () => {
  heroSearch.value = catalogSearch.value;
  applyFilters();
});
industryFilter.addEventListener('change', applyFilters);
codeFilter.addEventListener('change', applyFilters);
byId('reset-filters').addEventListener('click', () => {
  categoryFilter.value = '';
  catalogSearch.value = '';
  heroSearch.value = '';
  industryFilter.value = '';
  codeFilter.checked = false;
  applyFilters();
  catalogSearch.focus();
});
byId('previous-page').addEventListener('click', () => changePage(-1));
byId('next-page').addEventListener('click', () => changePage(1));
byId('download-catalog').addEventListener('click', () => downloadCatalog(results));

const menuToggle = document.querySelector('.menu-toggle');
const navigation = byId('main-nav');
const drops = document.querySelectorAll('.drop > button');
const suggestions = byId('suggestions');
const searchForm = byId('quick-search');
const compactSearch = matchMedia('(max-width: 32rem), (min-width: 55rem) and (max-width: 65rem)');
const fullPrompt = heroSearch.placeholder;
function setSearchPrompt() {
  heroSearch.placeholder = compactSearch.matches ? 'Search products or HS code' : fullPrompt;
}
compactSearch.addEventListener('change', setSearchPrompt);
setSearchPrompt();

function closeDrops() {
  for (const button of drops) {
    button.setAttribute('aria-expanded', 'false');
    byId(button.getAttribute('aria-controls')).hidden = true;
  }
}
function setMenu(open) {
  closeDrops();
  navigation.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}
menuToggle.addEventListener('click', () => setMenu(!navigation.classList.contains('is-open')));
for (const button of drops) {
  button.addEventListener('click', () => {
    const opening = button.getAttribute('aria-expanded') !== 'true';
    closeDrops();
    if (opening) {
      button.setAttribute('aria-expanded', 'true');
      byId(button.getAttribute('aria-controls')).hidden = false;
    }
  });
}
navigation.addEventListener('click', event => {
  if (!event.target.closest('.drop > button')) setMenu(false);
});
for (const link of document.querySelectorAll('[data-all]')) {
  link.addEventListener('click', () => browse());
}
for (const event of ['click', 'focusin']) {
  document.addEventListener(event, e => {
    if (!searchForm.contains(e.target)) suggestions.hidden = true;
    if (!navigation.contains(e.target) && !menuToggle.contains(e.target)) setMenu(false);
  });
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  const active = navigation.querySelector('[aria-expanded="true"]');
  if (!suggestions.hidden) {
    e.preventDefault();
    heroSearch.focus();
    suggestions.hidden = true;
  } else if (active) {
    closeDrops();
    active.focus();
  } else if (navigation.classList.contains('is-open')) {
    setMenu(false);
    menuToggle.focus();
  }
});

function suggest() {
  const query = normalizeSearch(heroSearch.value);
  suggestions.hidden = !query;
  suggestions.replaceChildren();
  if (!query) return;
  const found = products.filter(p => matches(p, query.split(' ')));
  for (const product of found.slice(0, 5)) {
    const result = node('button', '', product.name);
    result.type = 'button';
    result.append(node('small', '', product.hs || categoryName(product)));
    result.addEventListener('click', () => {
      heroSearch.focus();
      suggestions.hidden = true;
      openProduct(product);
    });
    suggestions.append(result);
  }
  if (found.length) {
    const view = node('button', 'text-button', 'View ' + found.length + (found.length === 1 ? ' result' : ' results'));
    suggestions.append(view);
  } else {
    suggestions.append(node('p', '', 'No matches. Try a product name or HS code.'));
  }
}
heroSearch.addEventListener('input', suggest);
heroSearch.addEventListener('click', suggest);
searchForm.addEventListener('keydown', e => {
  if (!['ArrowDown','ArrowUp'].includes(e.key)) return;
  if (suggestions.hidden && e.target === heroSearch) suggest();
  if (suggestions.hidden) return;
  const list = [heroSearch, ...suggestions.querySelectorAll('button')];
  const index = list.indexOf(e.target);
  if (index < 0) return;
  e.preventDefault();
  list[(index + (e.key === 'ArrowDown' ? 1 : -1) + list.length) % list.length].focus();
});
searchForm.addEventListener('submit', e => {
  e.preventDefault();
  suggestions.hidden = true;
  browse('', '', heroSearch.value);
});
categoryFilter.addEventListener('change', applyFilters);
byId('download-all').addEventListener('click', () => downloadCatalog(products));

const slides = [...document.querySelectorAll('.slide')];
const markers = [...document.querySelectorAll('.markers button')];
let currentSlide = 0;
function showSlide(index) {
  currentSlide = (index + slides.length) % slides.length;
  slides.forEach((slide, i) => {
    slide.hidden = i !== currentSlide;
    markers[i].setAttribute('aria-pressed', String(i === currentSlide));
  });
  byId('slide-status').textContent = slides[currentSlide].querySelector('h1,h2').innerText;
}
markers.forEach((item, index) => item.addEventListener('click', () => showSlide(index)));
document.querySelector('.prev').addEventListener('click', () => showSlide(currentSlide - 1));
document.querySelector('.next').addEventListener('click', () => showSlide(currentSlide + 1));

for (const trigger of document.querySelectorAll('[data-enquiry]')) {
  trigger.addEventListener('click', () => openEnquiry());
}
byId('product-enquiry').addEventListener('click', () => {
  productDialog.close();
  openEnquiry(selectedProduct);
});
byId('product-document-enquiry')?.addEventListener('click', () => {
  productDialog.close();
  openEnquiry(selectedProduct, true);
});
if (enquiryEmail) enquiryEmail.hidden = !salesEmail;
enquiryProduct.addEventListener('input', () => enquiryProduct.setCustomValidity(''));
enquiryForm.addEventListener('submit', prepareEnquiry);
enquiryForm.addEventListener('input', () => {
  updateRequestType();
  enquiryOutput.hidden = enquiryStatus.hidden = true;
  enquiryOutput.value = '';
});
