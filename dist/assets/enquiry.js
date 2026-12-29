'use strict';

function saveDownload(contents, type, filename) {
  const url = URL.createObjectURL(new Blob([contents], { type }));
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  anchor.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

{
  const byId = id => document.getElementById(id);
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
    COA: 'Certificate of Analysis (COA), if available',
  };

  const pricing = enquiryForm.elements.pricing;
  const documentChecks = [...enquiryForm.querySelectorAll('input[name="documents"]')];
  function updateRequestType() {
    const anyDocs = documentChecks.some(input => input.checked);
    pricing.setCustomValidity(pricing.checked || anyDocs ? '' : 'Select a quote or at least one document.');
    byId('enquiry-title').textContent = pricing.checked ? 'Prepare a quote request' : 'Request documents';
    byId('order-details').hidden = !pricing.checked;
  }

  function openEnquiry(requestDocuments, product, selected) {
    if (!enquiryDialog) {
      enquiryProduct.focus();
      return;
    }
    enquiryForm.reset();
    if (product) enquiryProduct.value=product;
    pricing.checked = !requestDocuments;
    enquiryProduct.setCustomValidity('');
    for (const checkbox of documentChecks) {
      checkbox.checked = requestDocuments && (selected ? checkbox.value===selected : checkbox.value!=='COA');
    }
    enquiryStatus.hidden = enquiryOutput.hidden = true;
    enquiryOutput.value = '';
    updateRequestType();
    enquiryDialog.showModal();
    enquiryProduct.focus();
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
      saveDownload(message, 'text/plain;charset=utf-8', 'strans-global-enquiry.txt');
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

  if (enquiryEmail) enquiryEmail.hidden = !salesEmail;
  enquiryProduct.addEventListener('input', () => enquiryProduct.setCustomValidity(''));
  enquiryForm.addEventListener('submit', prepareEnquiry);
  enquiryForm.addEventListener('input', () => {
    updateRequestType();
    enquiryOutput.hidden = enquiryStatus.hidden = true;
    enquiryOutput.value = '';
  });

  if (!enquiryDialog) {
    const params = new URLSearchParams(location.search);
    enquiryProduct.value = params.get('product') || '';
    if(params.get('request')==='documents') {
      pricing.checked=false;
      for(const input of documentChecks) input.checked=true;
      updateRequestType();
    }
  }
  byId('fast')?.addEventListener('submit',event=>{
    event.preventDefault();
    openEnquiry(false, byId('fast-name').value.trim());
  });

  byId('year').textContent = new Date().getFullYear();

  for (const trigger of document.querySelectorAll('[data-enquiry]')) {
    trigger.addEventListener('click', () => {
      openEnquiry(trigger.dataset.enquiry === 'documents', '', trigger.dataset.document);
      if(trigger.dataset.enquiry==='photo'){
        enquiryForm.elements.notes.value='Please include a recent photo of this material and its packaging with your quotation.';
      }
    });
  }
}

const letter = document.getElementById('message');
if (letter) {
  const topic = letter.elements.topic;
  const requested = new URLSearchParams(location.search).get('topic');
  if ([...topic.options].some(option=>option.value===requested)) topic.value=requested;
  const output = letter.querySelector('textarea[readonly]');
  const status = letter.querySelector('output');
  letter.addEventListener('input',()=>{
    status.textContent='';
    output.hidden=true;
  });
  letter.addEventListener('submit',async event=>{
    event.preventDefault();
    const data = new FormData(letter);
    output.value = [
      topic.selectedOptions[0].textContent, '', 'Hello Strans Global,','',
      data.get('body').trim(), '', data.get('sender').trim(),data.get('reply').trim()
    ].join('\n');
    output.hidden=false;
    if(event.submitter?.value==='download'){
      saveDownload(output.value,'text/plain;charset=utf-8','strans-global-message.txt');
      status.textContent='Draft downloaded.';
    } else {
      try {
        await navigator.clipboard.writeText(output.value);
        status.textContent='Draft copied.';
      } catch {
        output.focus();
        output.select();
        status.textContent='Your draft is ready to copy.';
      }
    }
  });
}
