(async () => {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;
  const api = window.contactApi;
  const button = form.querySelector('[type=submit]');
  const feedback = form.querySelector('#formFeedback');
  const mount = form.querySelector('[data-contact-turnstile]');
  const dialog = form.closest('dialog');
  const demo = api?.enabled && api.demo;
  const fixed = { email: 'demo@example.invalid', phone: '0000000000', message: 'Bekamar demo test talebi.' };
  if (demo) {
    const notice = document.createElement('p');
    notice.className = 'form-feedback';
    notice.textContent = 'Bu form test amaçlıdır.';
    form.prepend(notice);
    for (const [name, text] of Object.entries(fixed)) {
      const field = form.elements.namedItem(name);
      field.defaultValue = field.value = text;
      field.readOnly = true;
    }
    for (const name of ['company', 'product', 'topic']) {
      const field = form.elements.namedItem(name);
      if (field) field.disabled = true;
    }
  }
  if (!api?.enabled) {
    form.querySelectorAll('input, select, textarea, button').forEach(field => { field.disabled = true; });
    form.prepend(feedback);
    feedback.textContent = 'Önizleme sürümünde form gönderime kapalıdır.';
  }
  const trap = document.createElement('input');
  Object.assign(trap, { hidden: true, disabled: !api?.enabled, name: 'website', autocomplete: 'off', tabIndex: -1 });
  form.append(trap);
  const value = name => form.elements.namedItem(name)?.value.trim() || '';
  const show = (message, state = 'error') => {
    form.dataset.state = feedback.dataset.state = state;
    feedback.textContent = message;
  };
  let product = {};
  let token = '';
  let widget;
  let busy = false;
  let retryAt = 0;
  let previous;
  const sync = () => {
    button.disabled = busy || !token || Date.now() < retryAt;
  };

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (busy || button.disabled || !token || Date.now() < retryAt || trap.value) return;
    const fullName = dialog ? value('firstName') + ' ' + value('lastName') : value('name');
    if (demo && fullName !== 'Eylül Bekamar')
      return show('Test için ad soyad alanına yalnızca Eylül Bekamar yazabilirsiniz.');
    const email = demo ? fixed.email : value('email');
    const phone = demo ? fixed.phone : value('phone').replace(/\D/g, '');
    const note = demo ? fixed.message : value('message');
    const sourcePage = location.origin + location.pathname;
    if (fullName.length < 2 || fullName.length > 100 ||
        (dialog && (value('firstName').length < 2 || value('lastName').length < 2))) {
      return show('Lütfen adınızı ve soyadınızı kontrol edin (toplam 2–100 karakter).');
    }
    if (!demo && (email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !form.elements.email.validity.valid))
      return show('Lütfen geçerli bir e-posta adresi yazın.');
    if (!demo && (!/^\+?[\d ().-]+$/.test(value('phone')) || !/^\d{7,15}$/.test(phone)))
      return show('Telefon numaranız 7–15 rakam içermelidir.');
    if (dialog && !value('requestType')) return show('Lütfen talep türünü seçin.');
    if (!dialog && note.length < 10) return show('Lütfen en az 10 karakterlik bir mesaj yazın.');
    const context = dialog ? [
      document.body.dataset.catalogBrand || 'Florim', value('requestType'),
      value('company') && 'Firma: ' + value('company'),
      value('product') && 'Ürün / koleksiyon: ' + value('product'),
    ] : ['Konu: ' + value('topic')];
    const message = demo ? fixed.message : [note, ...context].filter(Boolean).join('\n');
    if (message.length < 10 || message.length > 2000)
      return show('Ek bilgilerle birlikte mesaj 10–2000 karakter olmalıdır. Lütfen uzunluğu kontrol edin.');
    if (sourcePage.length > 2048) return show('Sayfa adresi çok uzun.');
    const data = { fullName, email, phone, message, sourcePage, ...product, honeypot: '' };
    const fingerprint = JSON.stringify(data);
    if (previous?.fingerprint !== fingerprint) previous = { fingerprint, id: crypto.randomUUID() };
    busy = true;
    sync();
    show('Talebiniz gönderiliyor…', 'loading');
    const fields = [...form.querySelectorAll('input:enabled, textarea:enabled, select:enabled')];
    fields.forEach(field => { field.disabled = true; });
    try {
      const result = await api.send({ ...data, requestId: previous.id, turnstileToken: token });
      if (result.ok) {
        form.reset();
        previous = null;
      }
      show(result.message, result.ok ? 'success' : 'error');
      if (result.seconds) {
        retryAt = Date.now() + result.seconds * 1000;
        setTimeout(sync, result.seconds * 1000 + 50);
      }
    } finally {
      fields.forEach(field => { field.disabled = false; });
      busy = false;
      token = '';
      sync();
      window.turnstile.reset(widget);
    }
  });

  const params = new URLSearchParams(location.search);
  const brandGroup = new Map([['Calisco', 'calisco'], ['Çimstone', 'cimstone']]);
  const group = params.get('konu') || brandGroup.get(params.get('marka'));
  const categories = { granit: 'Granit', mermer: 'Mermer', quartzite: 'Kuvarsit', traverten: 'Traverten',
    onyx: 'Onyx', florim: 'Florim', calisco: 'Calisco', 'calisco-teklif': 'Calisco', cimstone: 'Çimstone' };
  let warning = '';
  if (!dialog && (params.has('productId') || params.has('urun'))) {
    try {
      const catalog = await (await fetch('../js/contact-products.json', {
        signal: AbortSignal.timeout(6000), redirect: 'error',
      })).json();
      const matches = Object.entries(catalog).filter(([id, [name]]) =>
        params.has('productId') ? params.getAll('productId').length === 1 && !params.has('urun') && id === params.get('productId')
          : params.getAll('urun').length === 1 && params.getAll('konu').length === 1 &&
            id.startsWith(group + ':urun-') && name === params.get('urun'));
      if (matches.length !== 1) throw new Error();
      const [name, category, brand] = matches[0][1];
      if (!name || name.length > 150 || !category || category.length > 80) throw new Error();
      product = { productName: name, productCategory: category };
      const summary = document.createElement('div');
      summary.className = 'contact-product';
      const label = document.createElement('strong');
      label.textContent = 'İlgilendiğiniz ürün';
      summary.append(label, [name, category, brand].filter(Boolean).join(' — '));
      form.prepend(summary);
      if (brand) form.elements.topic.value = 'Proje ve fiyat teklifi';
    } catch {
      warning = 'Ürün doğrulanamadı. Genel iletişim formunu kullanabilirsiniz. ';
      show(warning);
    }
  } else if (!demo && !dialog && Object.hasOwn(categories, group)) {
    const quote = group === 'florim' || group === 'calisco-teklif';
    if (quote) form.elements.topic.value = 'Proje ve fiyat teklifi';
    form.elements.message.value = categories[group] + ' koleksiyonu için ' +
      (params.get('talep') === 'numune' ? 'numune ve ürün bilgisi' : quote ? 'fiyat teklifi' : 'bilgi') + ' almak istiyorum.';
  }

  if (!api?.enabled) {
    show(warning + 'Önizleme sürümünde form gönderime kapalıdır.', 'preview');
    return;
  }

  const securityError = 'Güvenlik doğrulamasını yenileyin. Sorun sürerse sayfayı yeniden açın.';
  const invalidate = () => {
    token = '';
    sync();
    if (!busy) show(securityError);
  };
  const script = document.createElement('script');
  script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
  script.onerror = invalidate;
  script.onload = () => {
    try {
      mount.hidden = false;
      widget = window.turnstile.render(mount, {
        sitekey: window.BEKAMAR_CONTACT_CONFIG.siteKey, action: 'contact', size: 'compact',
        callback: response => {
          if (typeof response !== 'string' || !response.trim() || response.length > 2048) return invalidate();
          token = response;
          if (feedback.textContent === securityError) show(warning, 'idle');
          sync();
        },
        'error-callback': invalidate, 'timeout-callback': invalidate,
        'expired-callback': () => { invalidate(); window.turnstile.reset(widget); },
      });
    } catch { invalidate(); }
  };
  const load = () => document.head.append(script);
  if (dialog && !dialog.open) {
    const observer = new MutationObserver(() => {
      if (dialog.open) { observer.disconnect(); load(); }
    });
    observer.observe(dialog, { attributes: true, attributeFilter: ['open'] });
  } else load();
})();
