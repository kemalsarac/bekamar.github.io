(() => {
  const dialog = document.getElementById('florimRequestDialog');
  if (!dialog) return;
  const brand = document.body.dataset.catalogBrand || 'Florim';
  const form = dialog.querySelector('[data-contact-form]');
  const closeButton = dialog.querySelector('.florim-request-dialog__close');
  const requestTypes = [...form.querySelectorAll('[name="requestType"]')];
  let lastTrigger = null;

  document.querySelectorAll('[data-request-type]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      const selectedType = trigger.dataset.requestType;
      requestTypes.forEach((field) => { field.checked = field.value === selectedType; });
      const message = form.elements.namedItem('message');
      if (!message.readOnly) message.value = selectedType === 'Katalog talebi'
        ? `${brand} koleksiyon katalo\u011fu talep ediyorum.`
        : selectedType === 'Numune talebi'
          ? `${brand} \u00fcr\u00fcn numunesi talep ediyorum. \u0130lgilendi\u011fim koleksiyon / \u00fcr\u00fcn: `
          : `${brand} koleksiyon katalo\u011fu ve \u00fcr\u00fcn numunesi talep ediyorum.`;
      dialog.showModal();
      const first = form.elements.namedItem('firstName');
      (first.disabled ? closeButton : first).focus();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (lastTrigger?.isConnected) lastTrigger.focus();
  });
})();
