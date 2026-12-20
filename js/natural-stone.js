(() => {
  const dialog = document.getElementById('stone-product-dialog');
  const grid = document.querySelector('.stone-grid');
  const products = grid?.querySelectorAll('[data-stone-product]');
  const count = document.querySelector('.stone-collection__count');
  if (count && products) {
    count.textContent = `${products.length} ürün`;
    count.hidden = false;
  }

  const initialLimit = 12;
  if (products?.length > initialLimit) {
    const extraProducts = Array.from(products).slice(initialLimit);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'stone-collection__toggle';
    grid.id = 'stone-product-grid';
    toggle.setAttribute('aria-controls', grid.id);
    grid.after(toggle);

    function setExpanded(expanded) {
      extraProducts.forEach(card => { card.hidden = !expanded; });
      toggle.textContent = expanded ? 'Daha az göster' : 'Daha fazla göster';
      toggle.setAttribute('aria-expanded', String(expanded));
    }

    function revealLinkedProduct() {
      const hash = location.hash.slice(1);
      const product = extraProducts.find(card => card.id === hash || card.hash.slice(1) === hash);
      if (!product?.hidden) return;
      setExpanded(true);
      document.getElementById(hash)?.scrollIntoView();
    }

    setExpanded(false);
    revealLinkedProduct();
    window.addEventListener('hashchange', revealLinkedProduct);
    toggle.addEventListener('click', () => {
      const expanded = toggle.getAttribute('aria-expanded') === 'false';
      setExpanded(expanded);
      if (expanded) extraProducts[0].focus();
      else toggle.scrollIntoView({ block: 'nearest' });
    });
  }
  // Prepare the original links too, including details opened via a fragment.
  document.querySelectorAll('.stone-product-detail').forEach(source => {
    const request = source.querySelector('a.stone-action:not(.stone-detail-back)');
    if (!request) return;
    const target = new URL(request.href);
    target.search = new URLSearchParams({ productId: target.searchParams.get('konu') + ':' + source.id });
    target.hash = 'contact-form';
    request.href = target.href;
  });
  if (!grid || !dialog?.showModal) return;

  const content = dialog.querySelector('.stone-dialog__content');
  let opener;

  products.forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
  });

  function renderDetail(link) {
    const source = document.getElementById(link.hash.slice(1));
    const detail = source.cloneNode(true);
    detail.removeAttribute('id');
    const heading = detail.querySelector('h3');
    heading.id = 'stone-dialog-title';
    heading.tabIndex = -1;

    const eyebrow = document.createElement('p');
    eyebrow.className = 'stone-dialog__eyebrow';
    eyebrow.textContent = `${detail.querySelector('dd').textContent} / Ürün detayı`;
    heading.before(eyebrow);

    const back = document.createElement('button');
    back.type = 'button';
    back.className = 'stone-action';
    back.textContent = '← Koleksiyona dön';
    back.addEventListener('click', () => dialog.close());
    const actions = document.createElement('div');
    actions.className = 'stone-dialog__actions';
    const request = detail.querySelector('a.stone-action');
    request.textContent = 'Bekamar’dan bilgi alın ↗';
    detail.querySelector('.stone-detail-back').replaceWith(actions);
    actions.append(back, request);

    const image = detail.querySelector('img');
    image.loading = 'eager';
    const isLandscape = Number(image.getAttribute('width')) > Number(image.getAttribute('height'));
    const zoom = document.createElement('button');
    zoom.type = 'button';
    zoom.className = 'stone-dialog__image';
    zoom.classList.toggle('stone-dialog__image--rotate', isLandscape);
    zoom.setAttribute('aria-label', `${heading.textContent} görselini büyüt`);
    zoom.addEventListener('click', () => {
      const viewer = document.createElement('dialog');
      viewer.className = 'stone-dialog stone-image-viewer';
      viewer.setAttribute('aria-label', image.alt);
      viewer.innerHTML = '<form method="dialog"><button type="submit" aria-label="Görseli kapat" autofocus>×</button></form>';
      const portrait = document.createElement('div');
      portrait.className = 'stone-dialog__image';
      portrait.classList.toggle('stone-dialog__image--rotate', isLandscape);
      portrait.append(image.cloneNode());
      viewer.append(portrait);
      document.body.append(viewer);
      viewer.addEventListener('close', () => viewer.remove(), { once: true });
      viewer.showModal();
    });
    image.replaceWith(zoom);
    zoom.append(image);

    content.replaceChildren(detail);

    const related = Array.from(products).filter(card => card !== link).slice(0, 4);
    if (related.length) {
      const nav = document.createElement('nav');
      nav.className = 'stone-dialog__related';
      nav.setAttribute('aria-label', 'Koleksiyondan diğer yüzeyler');
      const title = document.createElement('h4');
      title.textContent = 'Koleksiyondan diğer yüzeyler';
      nav.append(title);
      related.forEach(card => {
        const relatedLink = document.createElement('a');
        relatedLink.href = card.hash;
        relatedLink.textContent = card.querySelector('.stone-card__meta > span').textContent;
        relatedLink.addEventListener('click', event => {
          if (!isPlainClick(event)) return;
          event.preventDefault();
          renderDetail(card).focus();
        });
        nav.append(relatedLink);
      });
      content.append(nav);
    }
    return heading;
  }

  const isPlainClick = event => event.button === 0 && !event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey;

  grid.addEventListener('click', event => {
    const link = event.target.closest('[data-stone-product]');
    if (!link || !isPlainClick(event) || !document.getElementById(link.hash.slice(1))) return;
    event.preventDefault();
    opener = link;
    renderDetail(link);
    dialog.showModal();
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const { left, top, right, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  });

  dialog.addEventListener('close', () => {
    content.replaceChildren();
    opener?.focus({ preventScroll: true });
  });
})();
