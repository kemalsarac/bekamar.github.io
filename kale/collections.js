(() => {
  const list = document.querySelector('.florim-type-switch__tabs');
  const tabs = [...list.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
  const search = document.getElementById('kaleSearch');
  const count = document.getElementById('kaleCount');
  const pagination = document.getElementById('kalePagination');
  const loadMore = pagination.querySelector('[data-load-more]');
  const showLess = pagination.querySelector('[data-show-less]');
  const pageStatus = document.getElementById('tonePageStatus');
  const pageSize = 12;
  let active = 0;
  let visibleLimit = pageSize;

  function filter() {
    const query = search.value.trim().toLocaleLowerCase('tr');
    const panel = panels[active];
    const cards = [...panel.querySelectorAll('.tone-product-card')];
    let matches = 0;
    for (const card of cards) {
      const text = card.textContent + ' ' + (card.dataset.search || '');
      const matchesQuery = text.toLocaleLowerCase('tr').includes(query);
      if (matchesQuery) matches += 1;
      card.hidden = !matchesQuery || matches > visibleLimit;
    }
    count.textContent = `${matches} ${panel.dataset.resultUnit || 'yüzey'}`;
    pagination.hidden = matches <= pageSize;
    loadMore.hidden = visibleLimit >= matches;
    showLess.hidden = visibleLimit <= pageSize;
    pageStatus.textContent = `${Math.min(visibleLimit, matches)} / ${matches} ürün gösteriliyor`;
  }

  function select(index) {
    active = index;
    list.dataset.activeTab = tabs[index].dataset.layout;
    tabs.forEach((tab, position) => {
      const selected = position === index;
      tab.classList.toggle('is-active', selected);
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[position].hidden = !selected;
    });
    search.value = '';
    visibleLimit = pageSize;
    filter();
  }

  function selectFromHash() {
    const index = panels.findIndex(panel => '#' + panel.id === location.hash);
    if (index >= 0) {
      select(index);
      panels[index].scrollIntoView();
    }
  }

  tabs.forEach((tab, index) => tab.addEventListener('click', () => select(index)));
  list.addEventListener('keydown', event => {
    const offsets = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
    let next;
    if (event.key in offsets) {
      next = (active + offsets[event.key] + tabs.length) % tabs.length;
    } else if (event.key === 'Home' || event.key === 'End') {
      next = event.key === 'Home' ? 0 : tabs.length - 1;
    } else {
      return;
    }
    event.preventDefault();
    select(next);
    tabs[next].focus();
  });

  search.addEventListener('input', () => {
    visibleLimit = pageSize;
    filter();
  });
  loadMore.addEventListener('click', () => {
    visibleLimit += pageSize;
    filter();
    if (loadMore.hidden) showLess.focus();
  });
  showLess.addEventListener('click', () => {
    visibleLimit -= pageSize;
    filter();
    if (showLess.hidden) loadMore.focus();
  });
  window.addEventListener('hashchange', selectFromHash);
  document.querySelectorAll('a[href^="#"]').forEach(link => {
    const index = panels.findIndex(panel => '#' + panel.id === link.hash);
    if (index >= 0) link.addEventListener('click', () => select(index));
  });
  document.getElementById('kaleSearchToolbar').hidden = false;
  select(0);
  selectFromHash();
})();
