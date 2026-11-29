if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.addEventListener('pageshow', event => { if (performance.getEntriesByType('navigation')[0]?.type === 'reload') window.scrollTo(0, 0); });
const navRoot = document.getElementById('nav');
const megaMenu = document.getElementById('megaMenu');
if (navRoot && megaMenu) {
  const assetPrefix = document.body.dataset.assetPrefix || '';
  const companyPath = document.body.dataset.companyPath || assetPrefix + 'sirketimiz/index.html';
  const optimizedImage = name => assetPrefix + 'assets/optimized/' + name + '.webp';
  const page = (label, path, photo, imageAlt, description) => ({
    label, href: assetPrefix + path, image: optimizedImage(photo), imageAlt, description
  });
  const company = {
    ...page('Şirketimiz', 'sirketimiz/index.html', 'site/sirketimizimage-clean-800', 'Traverten kemerli mimari mekân',
      'BEKAMAR’ın doğal taş ve mimari yüzey alanındaki çalışmalarını tanıyın.'),
    href: companyPath
  };
  const catalogs = {
    label: 'Kataloglar', href: assetPrefix + 'kataloglar/index.html',
    image: assetPrefix + 'assets/optimized/media/mimari-katalog-7baa0923-400.webp',
    imageAlt: 'BEKAMAR Mimari Katalog kapağı', showFullImage: true,
    description: 'Doğal taş, porselen ve kuvars yüzey kataloglarına göz atın.'
  };
  const menuData = {
    corporate: {
      ...company, label: 'Kurumsal', title: 'BEKAMAR', action: 'Şirketimizi Tanıyın',
      items: [
        company,
        page('Birimlerimiz', 'birimlerimiz/index.html', 'site/subemerkez1-800', 'BEKAMAR depo ve sevkiyat alanı',
          'BEKAMAR’ın birimlerini ve ilgili ekiplerin iletişim bilgilerini inceleyin.'),
        page('Şubelerimiz', 'subelerimiz/index.html', 'site/subemerkez2-800', 'BEKAMAR merkez şubesi ve stok sahası',
          'Şubelerimizin konumlarını ve iletişim bilgilerini bulun.'),
        page('Haberler', 'haberler/index.html', 'site/dogaltaslar-800', 'Doğal taşın damar dokusu',
          'BEKAMAR’dan güncel haberleri ve duyuruları okuyun.')
      ]
    },
    natural: {
      ...page('Doğal Taşlar', 'dogal-taslar/index.html', 'site/dogaltaslar-800', 'Doğal taş plakasının damarları',
        'Renkleri, damar yapıları ve dokularıyla doğal taş koleksiyonlarını keşfedin.'),
      action: 'Koleksiyonu İncele', itemAction: 'Koleksiyonu İncele',
      items: [
        page('Quartzite (Kuvarsit)', 'dogal-taslar/index.html#quartzite', 'natural-stones/quartzite-640', 'Kuvarsit doğal taş uygulaması',
          'Belirgin damarları ve sert yapısıyla öne çıkan kuvarsit yüzeyleri keşfedin.'),
        page('Granit', 'granit/index.html', 'site/granitin-zamansiz-mimarisi-800', 'Granit yüzey uygulaması',
          'Belirgin mineral dokularıyla granit koleksiyonunu inceleyin.'),
        page('Mermer', 'mermer/index.html', 'site/mermer-tezgahta-modern-mutfak-naturmortu-800', 'Mermer mutfak tezgâhı',
          'Doğal damar ve renk çeşitliliğiyle mermer yüzeyleri keşfedin.'),
        page('Onyx', 'onyx/index.html', 'site/iranian-blue-onyx-502-290-502', 'Mavi oniks dokusu',
          'Yarı saydam yapısı ve katmanlı damarlarıyla oniks seçkisini inceleyin.'),
        page('Traverten', 'traverten/index.html', 'site/traverten-duvarli-modern-salon-800', 'Traverten kaplamalı oturma alanı',
          'Gözenekli dokusu ve sıcak tonlarıyla traverten koleksiyonunu keşfedin.')
      ]
    },
    engineered: {
      ...page('Markalarımız', 'kompoze-urunler/index.html', 'site/porselenurunler-800', 'Damar desenli porselen yüzey',
        'Mimari projeler, tezgâhlar ve iç mekânlar için porselen ve kuvars yüzeyleri keşfedin.'),
      action: 'Koleksiyonu İncele', itemAction: 'Koleksiyonu İncele',
      items: [
        {
          label: 'KALE', href: `${assetPrefix}kale/`,
          image: `${assetPrefix}assets/optimized/tone/applications/calacatta-gold-v2-800.webp`,
          imageAlt: 'T-ONE Calacatta Gold porselen mutfak uygulaması',
          children: [
            { label: 'T-ONE', href: `${assetPrefix}kale/#t-one`, image: `${assetPrefix}assets/optimized/tone/applications/calacatta-gold-v2-800.webp`, imageAlt: 'T-ONE Calacatta Gold mutfak adası' },
            { label: 'Kalesinterflex', href: `${assetPrefix}kale/#kalesinterflex`, image: `${assetPrefix}assets/optimized/tone/applications/pietra-nero-800.webp`, imageAlt: 'Koyu taş dokulu porselen uygulaması' },
            { label: 'Kalebodur', href: `${assetPrefix}kale/#kalebodur`, image: `${assetPrefix}assets/optimized/tone/applications/taj-mahal-800.webp`, imageAlt: 'Bej taş tonlarında yüzey uygulaması' }
          ]
        },
        {
          label: 'Florim', href: `${assetPrefix}florim/index.html`,
          image: `${assetPrefix}assets/optimized/florim/menu/florim.webp`,
          imageAlt: 'Florim marka görseli', showFullImage: true,
          children: [
            {
              label: 'Florim Stone', href: `${assetPrefix}florim/index.html#koleksiyon`,
              image: `${assetPrefix}assets/optimized/florim/applications/12mm-baroque-red-florim-025-01.webp`,
              imageAlt: 'Florim Stone Baroque Red uygulaması'
            },
            {
              label: 'Florim Ceramiche', href: `${assetPrefix}florim/index.html?grup=ceramiche#koleksiyon`,
              image: `${assetPrefix}assets/optimized/florim/menu/ceramiche.webp`,
              imageAlt: 'Florim Ceramiche görseli', showFullImage: true
            },
            {
              label: 'Florim Skin', href: `${assetPrefix}florim/index.html?grup=skin#koleksiyon`,
              image: `${assetPrefix}assets/optimized/florim/menu/skin.webp`,
              imageAlt: 'Florim Skin görseli', showFullImage: true
            }
          ]
        },
        {
          label: 'Calisco', href: `${assetPrefix}calisco/index.html`,
          image: `${assetPrefix}assets/optimized/calisco/products/admira-2101-502.webp`,
          imageAlt: 'Calisco kuvars yüzey koleksiyonundan Admira',
          children: [
            {
              label: 'Calisco', href: `${assetPrefix}calisco/index.html`,
              image: `${assetPrefix}assets/optimized/calisco/products/admira-2101-502.webp`,
              imageAlt: 'Calisco kuvars yüzey koleksiyonundan Admira'
            },
            {
              label: 'Calia', href: `${assetPrefix}calisco/index.html#koleksiyon`,
              image: `${assetPrefix}assets/catalog/calisco-catalog-cover.webp`,
              imageAlt: 'Calisco katalog kapağı'
            }
          ]
        },
        {
          label: 'Çimstone', href: `${assetPrefix}cimstone/index.html`,
          image: `${assetPrefix}assets/optimized/cimstone/products/100-hierapolis-502.webp`,
          imageAlt: 'Çimstone kuvars yüzey koleksiyonundan Hierapolis',
          children: [
            {
              label: 'ÇİMSTONE', featureKey: 'Çimstone', href: `${assetPrefix}cimstone/index.html?grup=cimstone#koleksiyon`,
              image: `${assetPrefix}assets/optimized/cimstone/products/100-hierapolis-502.webp`,
              imageAlt: 'Çimstone kuvars yüzey koleksiyonundan Hierapolis'
            },
            {
              label: 'EPIQ', href: `${assetPrefix}cimstone/index.html?grup=epiq#koleksiyon`,
              image: `${assetPrefix}assets/optimized/cimstone/products/2081-calacatta-anka.webp`,
              imageAlt: 'Çimstone EPIQ koleksiyonundan Calacatta Anka'
            }
          ]
        },
        {
          label: 'Özel Seriler', href: `${assetPrefix}florim/ozel-seriler/kerakoll-x-florim/index.html`,
          image: `${assetPrefix}assets/optimized/florim/special-series/sensicolore-feature-800.webp`,
          imageAlt: 'Florim SensiColore seramik yüzeyli banyo'
        }
      ]
    },
    media: {
      ...catalogs, label: 'Medya', title: 'BEKAMAR Medya', action: 'Katalogları İncele',
      items: [
        { ...catalogs, action: 'Katalogları İncele' },
        page('Şube Fotoğrafları', 'sirketimiz/index.html#branchGallery', 'site/subemerkez1-800', 'BEKAMAR şube ve depo alanı',
          'Şubelerimizin stok ve sergileme alanlarını fotoğraflarla keşfedin.'),
        { label: 'Video Galeri', unavailable: true, description: 'Video galerisi yakında erişime açılacak.' }
      ]
    }
  };
  const caliscoTextures = [
    ['optimized/calisco/products/admira-2101-400.webp', 'Admira', 'admira-2101'],
    ['optimized/calisco/products/aymina-3001-400.webp', 'Aymina', 'aymina-3001'],
    ['optimized/calisco/products/caramela-2005-400.webp', 'Caramela', 'caramela-2005']
  ];
  const cimstoneTextures = [
    ['optimized/cimstone/products/100-hierapolis-400.webp', 'Hierapolis', '100-hierapolis'],
    ['optimized/cimstone/products/333-alpin-400.webp', 'Alpin', '333-alpin'],
    ['optimized/cimstone/products/425-piastra-400.webp', 'Piastra', '425-piastra']
  ];
  const stoneTextures = [
    ['optimized/media/751350-marble-calacatta-gold-a-glossy-1024x768-3849657d-768.webp', 'Calacatta Gold', '12mm-marble-calacatta-gold-a-glossy-florim-006'],
    ['optimized/media/791730-baroque-red-1024x768-e23100ce.webp', 'Baroque Red', '12mm-baroque-red-florim-025'],
    ['optimized/media/751290-cement-light-gray-matte-1024x768-1-28f2d1aa-768.webp', 'Cement Light Gray', '12mm-cement-light-gray-matte-florim-001']
  ];
  const brandFeatures = {
    KALE: { description: 'Tezgâh, duvar ve zemin için porselen yüzey ve karo koleksiyonlarını keşfedin.', collection: 'kale/#koleksiyon', technical: 'kale/#koleksiyon', specs: { surface: 'Porselen ve seramik', use: 'Tezgâh, duvar ve zemin' } },
    'T-ONE': { description: 'Mutfak adaları ve çalışma tezgahları için taş dokulu porselen yüzeyler.', technical: 'assets/catalog/2026-T-One-Katalog.pdf', specs: { surface: 'Porselen', use: 'Mutfak tezgâhı ve ada' } },
    Kalesinterflex: { description: 'Mimari projeler için ince porselen plaka koleksiyonları.', technical: 'kale/#kalesinterflex', specs: { surface: 'İnce porselen plaka' } },
    Kalebodur: { description: 'Mekanları tamamlayan seramik ve porselen karo koleksiyonları.', technical: 'kale/#kalebodur', specs: { surface: 'Seramik ve porselen karo' } },
    Florim: { description: 'Farklı kalınlıklarda porselen yüzeyleri ve mimari koleksiyonları keşfedin.', collection: 'florim/index.html#koleksiyon', technical: 'florim/index.html#kataloglar', specs: { surface: 'Porselen' } },
    'Florim Stone': { description: 'Taş, mermer ve beton görünümlerini bir araya getiren 12 mm porselen seçkisi.', technical: 'florim/index.html#florim-catalog-title', textures: stoneTextures, specs: { surface: '12 mm porselen' } },
    'Florim Ceramiche': {
      description: 'Doğal malzemelerden ilham alan 6 mm porselen seramik koleksiyonları.', technical: 'florim/index.html#kataloglar',
      textures: [
        ['optimized/media/779016-stonewood-1024x768-7b569473.webp', 'Stonewood', 'ince-stonewood-florim-041'],
        ['optimized/media/777972-pise-melange-1024x768-d6264b5a.webp', 'Pise Melange', 'ince-pise-melange-florim-043'],
        ['optimized/media/757777-sage-1024x768-be05b3d1.webp', 'Sage', 'ince-sage-florim-045']
      ],
      specs: { surface: '6 mm porselen seramik' }
    },
    'Florim Skin': {
      description: 'Cam elyaf takviyeli 3 mm ince porselen yüzeyler.', technical: 'florim/index.html#florim-skin-catalog-title',
      textures: [
        ['optimized/florim/skin/cement-white-136.webp', 'Cement White', '3mm-cement-white'],
        ['optimized/florim/skin/metal-burnished-136.webp', 'Metal Burnished', '3mm-metal-burnished'],
        ['optimized/florim/skin/dust-brown-136.webp', 'Dust Brown', '3mm-dust-brown']
      ],
      specs: { surface: '3 mm porselen', color: 'Beyaz, metalik ve kahverengi' }
    },
    Calisco: { description: 'Doğal taş görünümlerinden ilham alan kuvars yüzey koleksiyonları.', collection: 'calisco/index.html#koleksiyon', technical: 'assets/catalog/calisco-digital-katalog.pdf', textures: caliscoTextures, specs: { surface: 'Kuvars' } },
    Calia: {
      title: 'Calisco Calia',
      description: 'Kuvarsın karakterini porselen yüzey estetiğiyle buluşturan özel koleksiyon. Modern yaşam alanları için rafine ve özgün bir yüzey deneyimi.',
      image: `${assetPrefix}assets/optimized/tone/applications/taj-mahal-800.webp`, imageAlt: 'Temsili açık taş tonlarında mutfak uygulaması',
      technical: 'assets/catalog/calisco-digital-katalog.pdf'
    },
    Çimstone: { description: 'Mutfak tezgahları ve mimari uygulamalar için kuvars yüzey koleksiyonları.', collection: 'cimstone/index.html#koleksiyon', technical: 'cimstone/index.html#cimstone-catalog-title', textures: cimstoneTextures, specs: { surface: 'Kuvars', use: 'Mutfak tezgâhı' } },
    EPIQ: { title: 'Çimstone EPIQ', description: 'EPIQ ve Çimstone yüzeyleri için koleksiyon arşivine göz atın.', technical: 'cimstone/index.html#cimstone-catalog-title' },
    'Özel Seriler': { description: 'Florim’in tasarım iş birliklerini ve öne çıkan özel koleksiyonlarını keşfedin.' }
  };
  const featureFacts = {
    surface: ['Yüzey', '<path d="M2 8l10-5 10 5-10 5-10-5Zm0 5 10 5 10-5M2 18l10 5 10-5"/>'],
    color: ['Renk', '<path d="M12 2C8 8 5 11 5 15a7 7 0 0 0 14 0c0-4-3-7-7-13Z"/>'],
    use: ['Kullanım Alanı', '<path d="m12 2 9 5v10l-9 5-9-5V7l9-5Zm0 10 9-5m-9 5L3 7m9 5v10"/>']
  };

  const chevron = '<svg class="nav-chevron" width="14" height="14" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 3.5 4.5 4.5L6 12.5"/></svg>';
  const desktop = matchMedia('(min-width: 1101px) and (pointer: fine)');
  const triggers = [...navRoot.querySelectorAll('a[data-menu]')];
  const menuButton = document.getElementById('menuBtn');
  const header = navRoot.closest('.site-header');
  let activeTrigger;
  let activeBranch;
  let activePreview;
  let itemsById;
  let closeTimer;
  let restoringFocus = false;

  function renderFeature(data, item) {
    const feature = { ...item, ...brandFeatures[item.featureKey || item.label] };
    const textures = (feature.textures || []).map(([path, name, slug]) =>
      `<a href="${item.href.split(/[?#]/)[0]}?urun=${encodeURIComponent(slug)}#koleksiyon" title="${name}"><img src="${assetPrefix}assets/${path}" alt="${name} yüzey dokusu" width="120" height="48" decoding="async"></a>`
    ).join('');
    const facts = Object.entries(feature.specs || {}).map(([key, value]) => {
      const [label, icon] = featureFacts[key];
      return `<div class="brand-mega__fact"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.25" aria-hidden="true">${icon}</svg><div><dt>${label}</dt><dd>${value}</dd></div></div>`;
    }).join('');
    const image = feature.image || data.image;
    const href = feature.collection ? assetPrefix + feature.collection : item.href;
    return `<div class="brand-mega__hero${(feature.image ? feature : data).showFullImage ? ' brand-mega__hero--full' : ''}">
      <img class="brand-mega__photo" src="${image}" alt="${feature.imageAlt || data.imageAlt}" decoding="async">
      <div class="brand-mega__copy"><h3>${feature.title || item.label}</h3>
      <p class="brand-mega__description">${feature.description}</p>
      ${href ? `<div class="brand-mega__actions"><a href="${href}">${feature.action || data.itemAction || 'İncele'}</a>
      ${feature.technical ? `<a href="${assetPrefix + feature.technical}">Teknik Detaylar</a>` : ''}</div>` : ''}</div></div>
      <div class="brand-mega__strip">${textures ? `<div class="brand-mega__textures">${textures}</div>` : ''}${facts ? `<dl class="brand-mega__facts">${facts}</dl>` : ''}</div>`;
  }

  function renderDesktopItems(items) {
    const link = (item, id, childrenId) => item.unavailable
      ? `<span class="menu-link--unavailable" data-preview="${id}">${item.label}<small>Yakında</small></span>`
      : `<a href="${item.href}" data-preview="${id}"${childrenId ? ` aria-expanded="false" aria-controls="${childrenId}"` : ''}>${item.label}${childrenId ? chevron : ''}</a>`;
    itemsById = new Map();
    return items.map((item, index) => {
      const id = String(index);
      const childrenId = item.children?.length ? `mega-collections-${id}` : '';
      itemsById.set(id, item);
      const children = childrenId ? item.children.map((child, childIndex) => {
        const childId = `${id}-${childIndex}`;
        itemsById.set(childId, child);
        return `<li>${link(child, childId)}</li>`;
      }).join('') : '';
      return `<li class="brand-mega__row">${link(item, id, childrenId)}
      ${childrenId ? `<ul class="brand-mega__children" id="${childrenId}" aria-label="${item.label} koleksiyonları" hidden>${children}</ul>` : ''}</li>`;
    }).join('');
  }

  function setBranch(branch) {
    if (activeBranch === branch) return;
    if (activeBranch) {
      activeBranch.setAttribute('aria-expanded', 'false');
      activeBranch.nextElementSibling.hidden = true;
    }
    activeBranch = branch;
    if (branch) {
      branch.setAttribute('aria-expanded', 'true');
      branch.nextElementSibling.hidden = false;
    }
    megaMenu.classList.toggle('has-collections', Boolean(branch));
  }

  function selectPreview(link) {
    if (!link || !activeTrigger || activePreview === link) return;
    const parent = link.closest('.brand-mega__children')?.previousElementSibling;
    setBranch(parent || (link.hasAttribute('aria-expanded') ? link : undefined));
    activePreview?.classList.remove('is-previewed');
    activePreview = link;
    link.classList.add('is-previewed');
    megaMenu.querySelector('.brand-mega__feature').innerHTML =
      renderFeature(menuData[activeTrigger.dataset.menu], itemsById.get(link.dataset.preview));
  }

  function openMenu(trigger) {
    clearTimeout(closeTimer);
    if (trigger === activeTrigger) return;
    closeMenu();
    activeTrigger = trigger;
    const data = menuData[trigger.dataset.menu];
    const head = document.createElement('div');
    head.className = 'brand-mega';
    head.innerHTML = `<ul class="brand-mega__list" aria-label="${data.label}">${renderDesktopItems(data.items)}</ul>
      <section class="brand-mega__feature" aria-label="Menü önizlemesi">${renderFeature(data, data)}</section>`;
    trigger.after(megaMenu);
    megaMenu.replaceChildren(head);
    megaMenu.style.setProperty('--mega-top', `${Math.round(header.getBoundingClientRect().bottom)}px`);
    trigger.setAttribute('aria-expanded', 'true');
    megaMenu.inert = false;
    megaMenu.setAttribute('aria-hidden', 'false');
    megaMenu.classList.add('is-open');
  }

  function closeMenu() {
    clearTimeout(closeTimer);
    if (!activeTrigger) return;
    setBranch(undefined);
    activePreview?.classList.remove('is-previewed');
    activePreview = undefined;
    activeTrigger.setAttribute('aria-expanded', 'false');
    activeTrigger = undefined;
    megaMenu.inert = true;
    megaMenu.setAttribute('aria-hidden', 'true');
    megaMenu.classList.remove('is-open');
  }

  function renderMobileItems(items) {
    return items.map(item => {
      if (item.unavailable) return `<li><span class="menu-link--unavailable">${item.label}<small>Yakında</small></span></li>`;
      const link = `<a href="${item.href}">${item.label}</a>`;
      return item.children?.length
        ? `<li><details name="nav-collections"><summary>${item.label}${chevron}</summary>
          <ul><li><a href="${item.href}">${item.label} sayfası</a></li>${renderMobileItems(item.children)}</ul></details></li>`
        : `<li>${link}</li>`;
    }).join('');
  }

  for (const trigger of triggers) {
    const key = trigger.dataset.menu;
    const data = menuData[key];
    const overview = data.items.some(item => item.href === data.href) ? [] : [{ label: data.label + ' ana sayfası', href: data.href }];
    trigger.insertAdjacentHTML('afterend', `<details class="mobile-submenu" name="nav-sections">
      <summary>${data.label}${chevron}</summary>
      <ul class="mobile-submenu__content">${renderMobileItems([...overview, ...data.items])}</ul>
    </details>`);
  }
  navRoot.classList.add('nav--enhanced');
  megaMenu.inert = true;

  function setMobileMenu(open) {
    navRoot.classList.toggle('open', open);
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'Menüyü kapat' : 'Menüyü aç');
    if (!open) navRoot.querySelectorAll('details[open]').forEach(details => { details.open = false; });
  }

  menuButton.addEventListener('click', event => {
    const open = !navRoot.classList.contains('open');
    setMobileMenu(open);
    if (open && event.detail === 0) navRoot.querySelector('a')?.focus();
  });
  navRoot.addEventListener('toggle', event => {
    const section = event.target;
    if (section.matches('.mobile-submenu:not([open])')) {
      section.querySelectorAll('details[open]').forEach(details => { details.open = false; });
    }
  }, true);
  desktop.addEventListener('change', () => {
    closeMenu();
    setMobileMenu(false);
  });
  window.addEventListener('pagehide', () => {
    closeMenu();
    setMobileMenu(false);
  });
  window.addEventListener('scroll', () => {
    if (activeTrigger && !megaMenu.contains(document.activeElement)) closeMenu();
  }, { passive: true });

  navRoot.addEventListener('pointerover', event => {
    if (!desktop.matches || event.pointerType === 'touch') return;
    clearTimeout(closeTimer);
    const trigger = event.target.closest('a[data-menu]');
    if (trigger) openMenu(trigger);
    else if (event.target.closest('#megaMenu')) selectPreview(event.target.closest('[data-preview]'));
    else if (event.target.closest('a')) closeMenu();
  });
  navRoot.addEventListener('pointerleave', event => {
    if (event.pointerType === 'touch') return;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(() => {
      if (!megaMenu.contains(document.activeElement)) closeMenu();
    }, 150);
  });
  navRoot.addEventListener('focusin', event => {
    if (!desktop.matches || restoringFocus) return;
    const trigger = event.target.closest('a[data-menu]');
    if (trigger && trigger.matches(':focus-visible')) openMenu(trigger);
    else if (megaMenu.contains(event.target)) selectPreview(event.target.closest('[data-preview]'));
    else if (!trigger) closeMenu();
  });
  navRoot.addEventListener('focusout', event => {
    if (!navRoot.contains(event.relatedTarget) && (event.target === activeTrigger || megaMenu.contains(event.target))) closeMenu();
  });
  navRoot.addEventListener('keydown', event => {
    if (!desktop.matches) return;
    const trigger = event.target.closest('a[data-menu]');
    if (trigger && event.key === 'ArrowDown') {
      event.preventDefault();
      openMenu(trigger);
      megaMenu.querySelector('.brand-mega__list a')?.focus();
    }
    if (event.key === 'ArrowRight' && event.target === activeBranch) {
      event.preventDefault();
      activeBranch.nextElementSibling.querySelector('a')?.focus();
    }
    if (event.key === 'ArrowLeft' && event.target.closest('.brand-mega__children')) {
      event.preventDefault();
      activeBranch?.focus();
    }
  });
  navRoot.addEventListener('click', event => {
    const link = event.target.closest('a');
    if (!link) return;
    if (!desktop.matches) {
      setMobileMenu(false);
    } else if (event.pointerType === 'touch' && link.matches('a[data-menu]') && link !== activeTrigger) {
      event.preventDefault();
      openMenu(link);
    } else if (event.pointerType === 'touch' && link.matches('[data-preview][aria-expanded="false"]')) {
      event.preventDefault();
      selectPreview(link);
    } else if (link.dataset.menu || megaMenu.contains(link)) {
      closeMenu();
    }
  });
  document.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.defaultPrevented) return;
    if (activeTrigger) {
      event.preventDefault();
      const trigger = activeTrigger;
      restoringFocus = true;
      if (navRoot.contains(document.activeElement)) trigger.focus();
      restoringFocus = false;
      closeMenu();
    } else if (navRoot.classList.contains('open')) {
      event.preventDefault();
      const details = document.activeElement.closest('details[open]');
      if (details) {
        details.open = false;
        details.querySelector('summary').focus();
      } else {
        setMobileMenu(false);
        menuButton.focus();
      }
    }
  });
  document.addEventListener('click', event => {
    if (navRoot.contains(event.target) || menuButton.contains(event.target)) return;
    closeMenu();
    if (navRoot.classList.contains('open')) setMobileMenu(false);
  });
}
