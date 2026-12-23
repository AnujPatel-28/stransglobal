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
  };

  const pricing = enquiryForm.elements.pricing;
  const documentChecks = [...enquiryForm.querySelectorAll('input[name="documents"]')];
  function updateRequestType() {
    const anyDocs = documentChecks.some(input => input.checked);
    pricing.setCustomValidity(pricing.checked || anyDocs ? '' : 'Select a quote or at least one data sheet.');
    byId('enquiry-title').textContent = pricing.checked ? 'Prepare a quote request' : 'Request data sheets';
    byId('order-details').hidden = !pricing.checked;
  }

  function openEnquiry(requestDocuments) {
    enquiryForm.reset();
    pricing.checked = !requestDocuments;
    enquiryProduct.setCustomValidity('');
    for (const checkbox of documentChecks) checkbox.checked = requestDocuments;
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

  byId('year').textContent = new Date().getFullYear();

  for (const trigger of document.querySelectorAll('[data-enquiry]')) {
    trigger.addEventListener('click', () => openEnquiry(trigger.dataset.enquiry === 'documents'));
  }
}
