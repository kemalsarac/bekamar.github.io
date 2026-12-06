(() => {
  const footer = document.querySelector('[data-shared-footer]');
  if (!footer) return;

  const root = new URL('../', document.currentScript.src);
  const links = [
    ['Ana Sayfa', 'index.html'],
    ['Kurumsal', 'sirketimiz/'],
    ['Doğal Taşlar', 'dogal-taslar/'],
    ['Markalarımız', 'kompoze-urunler/'],
    ['Blog', 'blog/'],
    ['Medya', 'kataloglar/'],
    ['İletişim', 'bize-ulasin/'],
  ];

  footer.innerHTML = `
    <a class="shared-footer__brand" href="${new URL('index.html', root)}" aria-label="Bekamar ana sayfa">
      <img src="${new URL('assets/optimized/site/bekamarlogo-transparent-800.webp', root)}" alt="Bekamar" width="1983" height="793" loading="lazy" decoding="async">
    </a>
    <nav class="shared-footer__nav" aria-label="Alt menü">
      ${links.map(([label, path]) => `<a href="${new URL(path, root)}">${label}</a>`).join('')}
    </nav>
    <small class="shared-footer__copyright">© <span class="bekamar-highlight">BEKAMAR</span></small>
  `;
})();
