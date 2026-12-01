(() => {
  document.querySelectorAll('[data-pdf-preview]').forEach(trigger => {
    trigger.addEventListener('click', event => {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      const preview = document.createElement('iframe');
      preview.title = trigger.dataset.pdfTitle;
      preview.src = trigger.href;
      trigger.replaceWith(preview);
      preview.focus();
    });
  });

  const dialog = document.querySelector('.award-lightbox');
  if (!dialog) return;
  const image = dialog.querySelector('img');
  const closeButton = dialog.querySelector('.award-lightbox__close');
  let lastTrigger = null;

  document.querySelectorAll('[data-lightbox-src]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      lastTrigger = trigger;
      image.src = trigger.dataset.lightboxSrc;
      image.alt = trigger.dataset.lightboxAlt || '';
      dialog.showModal();
      closeButton.focus();
    });
  });

  closeButton.addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => {
    if (event.target === dialog) dialog.close();
  });
  dialog.addEventListener('close', () => {
    image.removeAttribute('src');
    if (lastTrigger?.isConnected) lastTrigger.focus();
  });
})();
