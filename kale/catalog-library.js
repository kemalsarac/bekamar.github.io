(() => {
  const library = document.querySelector('.kale-library');
  if (!library) return;
  const viewport = library.querySelector('.kale-library__viewport');
  const track = library.querySelector('.kale-library__track');
  const cards = [...track.children];
  const [previous, next] = library.querySelectorAll('[data-library-step]');
  const progress = library.querySelector('[data-library-progress]');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let drag;
  let suppressClick = false;

  function update() {
    const end = Math.max(0, viewport.scrollWidth - viewport.clientWidth);
    previous.disabled = viewport.scrollLeft <= 1;
    next.disabled = viewport.scrollLeft >= end - 1;
    progress.hidden = end <= 1;
    if (end > 1) progress.value = Math.min(1, (viewport.scrollLeft + viewport.clientWidth) / viewport.scrollWidth);
  }

  function step(direction) {
    if (!cards.length) return;
    const start = cards[0].offsetLeft;
    const position = viewport.scrollLeft;
    const target = direction > 0
      ? cards.find(card => card.offsetLeft - start > position + 2)
      : cards.findLast(card => card.offsetLeft - start < position - 2);
    viewport.scrollTo({
      left: target ? target.offsetLeft - start : direction > 0 ? viewport.scrollWidth : 0,
      behavior: reducedMotion.matches ? 'instant' : 'smooth',
    });
  }

  previous.addEventListener('click', () => step(-1));
  next.addEventListener('click', () => step(1));
  viewport.addEventListener('scroll', update, { passive: true });
  viewport.addEventListener('keydown', event => {
    if (event.target !== viewport || !['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
    event.preventDefault();
    step(event.key === 'ArrowRight' ? 1 : -1);
  });

  viewport.addEventListener('dragstart', event => event.preventDefault());
  viewport.addEventListener('pointerdown', event => {
    suppressClick = false;
    if (event.pointerType !== 'mouse' || event.button !== 0 || (previous.disabled && next.disabled)) return;
    drag = { id: event.pointerId, x: event.clientX, scroll: viewport.scrollLeft };
  });
  viewport.addEventListener('pointermove', event => {
    if (!drag || drag.id !== event.pointerId || !(event.buttons & 1)) return;
    const delta = event.clientX - drag.x;
    if (!suppressClick && Math.abs(delta) < 6) return;
    if (!suppressClick) {
      suppressClick = true;
      viewport.classList.add('is-dragging');
      viewport.setPointerCapture(event.pointerId);
    }
    viewport.scrollLeft = drag.scroll - delta;
  });
  function stopDrag(event) {
    if (drag?.id !== event.pointerId) return;
    drag = undefined;
    viewport.classList.remove('is-dragging');
  }
  window.addEventListener('pointerup', stopDrag);
  window.addEventListener('pointercancel', stopDrag);
  viewport.addEventListener('click', event => {
    if (!suppressClick || !event.detail) return;
    event.preventDefault();
    suppressClick = false;
  }, true);

  library.querySelector('[data-library-controls]').hidden = false;
  new ResizeObserver(update).observe(viewport);
  update();
})();
