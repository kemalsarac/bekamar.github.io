(() => {
  const form = document.querySelector('[data-contact-form]');
  if (!form) return;

  const feedback = document.getElementById('formFeedback');
  const submitButton = form.querySelector('button[type="submit"]');
  const config = window.BEKAMAR_CONTACT_CONFIG || {};
  const endpoint = typeof config.apiUrl === 'string' ? config.apiUrl.trim() : '';
  const page = location.pathname.split('/').filter(Boolean).filter(part => part !== 'index.html').pop();
  const trap = document.createElement('input');
  trap.name = 'website';
  trap.autocomplete = 'off';
  trap.tabIndex = -1;
  trap.hidden = true;
  form.append(trap);
  const params = new URLSearchParams(window.location.search);
  let productId;
  const topic = form.elements.namedItem('topic');
  const candidate = params.get('productId');
  const enabled = endpoint && !location.hostname.endsWith('.github.io') && location.protocol !== 'file:';
  if (enabled && page === 'bize-ulasin' && [...params].length === 1 && /^[a-z]+:[a-z0-9-]{1,180}$/.test(candidate || '')) {
    submitButton.disabled = true;
    fetch('/api/product.php?id=' + encodeURIComponent(candidate), {
      signal: AbortSignal.timeout?.(6000), redirect: 'error'
    }).then(response => {
      if (!response.ok) throw new Error('Ürün bilgisi alınamadı.');
      return response.json();
    }).then(product => {
      if (product?.id !== candidate) return;
      const summary = document.createElement('div');
      summary.className = 'contact-product';
      const label = document.createElement('strong');
      label.textContent = 'İlgilendiğiniz Ürün';
      summary.append(label, [product.name, product.category, product.brand].filter(Boolean).join(' — '));
      form.prepend(summary);
      productId = product.id;
      if (product.brand && topic.selectedIndex === 0) topic.value = 'Proje ve fiyat teklifi';
    }).catch(() => {
      feedback.textContent = 'Ürün bilgisi alınamadı. Genel iletişim formunu kullanabilirsiniz.';
    }).finally(() => { submitButton.disabled = false; });
  } else if (page === 'bize-ulasin' && !params.has('productId') && !params.has('urun')) {
    const categories = { quartzite: 'Quarzite', granit: 'Granit', mermer: 'Mermer', traverten: 'Traverten', onyx: 'Onyx' };
    const subject = params.get('konu');
    if (Object.hasOwn(categories, subject)) {
      form.elements.message.value = categories[subject] + (params.get('talep') === 'numune'
        ? ' koleksiyonu için numune ve ürün bilgisi almak istiyorum.'
        : ' koleksiyonu hakkında bilgi almak istiyorum.');
    } else if (subject === 'florim') {
      topic.value = 'Proje ve fiyat teklifi';
      form.elements.message.value = 'Florim koleksiyonları için fiyat teklifi almak istiyorum.';
    }
  }
  const setState = (state, message = '') => {
    form.dataset.state = state;
    feedback.dataset.state = state;
    feedback.replaceChildren();
    if (message) feedback.append(document.createTextNode(message));
  };

  const addFallback = () => {
    const link = document.createElement('a');
    link.href = 'mailto:info@bekamar.com';
    link.textContent = 'E-posta taslağı oluştur';
    feedback.append(' ', link);
  };

  if (!enabled) {
    setState('error', 'G\u00fcvenli form g\u00f6nderimi hen\u00fcz etkin de\u011fil. Talebinizi e-posta uygulaman\u0131zda a\u00e7\u0131n: ');
    addFallback();
    form.addEventListener('submit', event => event.preventDefault());
    submitButton.disabled = true;
    return;
  }

  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submitButton.disabled || form.dataset.state === 'loading') return;
    const structured = Boolean(form.elements.namedItem('firstName') && form.elements.namedItem('lastName'));
    const fields = (structured ? ['firstName', 'lastName', 'email', 'phone'] : ['name', 'email', 'topic', 'message', 'phone']).map(name => form.elements.namedItem(name));
    const validPhone = value => /^[+()\d\s.-]{7,40}$/.test(value) && (value.match(/\d/g) || []).length >= 7;
    const requestTypeInputs = [...form.querySelectorAll('[name="requestType"]')];
    const requestTypes = requestTypeInputs.filter(field => field.checked).map(field => field.value);
    if (requestTypeInputs.length && !requestTypes.length) {
      setState('error', 'En az bir talep t\u00fcr\u00fc se\u00e7in.');
      requestTypeInputs[0].focus();
      return;
    }
    const invalid = fields.filter(field => {
      const value = field.value.trim();
      if (!structured && field.name === 'phone' && !value) return false;
      return !value || ((field.name === 'name' || field.name === 'message' || field.name === 'firstName' || field.name === 'lastName') && value.length < 2) || (field.type === 'email' && !field.validity.valid) || (field.type === 'tel' && !validPhone(value));
    });
    form.querySelectorAll('[aria-invalid="true"]').forEach(field => field.removeAttribute('aria-invalid'));
    form.querySelectorAll('.field-error').forEach(error => { error.textContent = ''; });
    if (invalid.length) {
      for (const field of invalid) {
        field.setAttribute('aria-invalid', 'true');
        const error = document.getElementById(`${field.name}-error`);
        if (error) error.textContent = field.type === 'email' ? 'Ge\u00e7erli bir e-posta adresi girin.' : field.type === 'tel' && !validPhone(field.value.trim()) ? 'En az 7 rakam i\u00e7eren ge\u00e7erli bir telefon girin.' : (field.name === 'name' || field.name === 'message' || field.name === 'firstName' || field.name === 'lastName') && field.value.trim().length < 2 ? 'En az iki karakter girin.' : 'Bu alan\u0131 doldurun.';
      }
      setState('error', 'L\u00fctfen i\u015faretli alanlar\u0131 kontrol edin.');
      invalid[0].focus();
      return;
    }

    submitButton.disabled = true;
    setState('loading', 'Mesaj\u0131n\u0131z g\u00f6nderiliyor\u2026');
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        redirect: 'error',
        mode: 'same-origin',
        body: JSON.stringify({ ...Object.fromEntries(new FormData(form)), page, productId }),
      });
      const result = await response.json().catch(() => null);
      if (!response.ok || result?.ok !== true) {
        const messages = {
          duplicate: 'Bu talep yakın zamanda işleme alındı. Lütfen tekrar göndermeyin.',
          invalid: 'Alanları kontrol edin. HTML etiketleri ve açı ayraçları kullanmayın.',
          rate_limited: 'K\u0131sa s\u00fcrede \u00e7ok fazla deneme yap\u0131ld\u0131. Biraz bekleyip yeniden deneyin.',
          temporarily_unavailable: 'Form g\u00f6nderimi ge\u00e7ici olarak kullan\u0131lam\u0131yor.',
          email_unavailable: 'Mesaj\u0131n\u0131z g\u00f6nderilemedi. L\u00fctfen e-posta ile ula\u015f\u0131n.',
        };
        throw new Error(messages[result?.error] || 'Mesaj\u0131n\u0131z g\u00f6nderilemedi. L\u00fctfen yeniden deneyin.');
      }
      setState('success', result.mock
        ? 'Yerel test başarılı. E-posta gönderilmedi.'
        : 'E-posta sunucusu talebinizi kabul etti. Talep numaranız ' + result.id);
      form.reset();
    } catch (error) {
      setState('error', error instanceof TypeError ? 'Sunucuya ula\u015f\u0131lamad\u0131. L\u00fctfen yeniden deneyin veya e-posta ile ula\u015f\u0131n.' : error.message);
      addFallback();
    } finally {
      submitButton.disabled = false;
    }
  });
})();
