(() => {
  const config = window.BEKAMAR_CONTACT_CONFIG;
  const local = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  const localTest = local && config?.apiUrl === 'http://127.0.0.1:8787/api/v1/contact'
    && config.siteKey === '1x00000000000000000000AA';
  const demo = location.origin === 'https://kemalsarac.github.io' && config?.demo === true &&
    config.apiUrl === 'https://bekamar-contact-demo.kemalsarac20.workers.dev/api/v1/contact';
  const enabled = config?.enabled === true &&
    (localTest || ((local || demo) && /^0x[\w-]{10,}$/.test(config.siteKey)));
  const uncertain = 'Teslim durumu doğrulanamadı. Lütfen bekleyin. Tekrar denerseniz bilgileri değiştirmeden aynı formu kullanın.';

  function interpret(status, result, retryAfter) {
    if ([200, 201].includes(status) && result?.success === true) {
      return { ok: true, message: status === 201 ? 'Talebiniz başarıyla iletildi.' : 'Talebiniz daha önce başarıyla iletildi.' };
    }
    const code = String(result?.error?.code || result?.code || result?.error || '');
    if (status === 429) {
      const until = /^\d+$/.test(retryAfter) ? Date.now() + Number(retryAfter) * 1000 : Date.parse(retryAfter);
      const seconds = Math.max(1, Math.ceil(((until || Date.now() + 60000) - Date.now()) / 1000));
      return { seconds, message: `İstek sınırına ulaşıldı. ${seconds} saniye sonra yeniden deneyin.` };
    }
    let message = {
      400: 'Lütfen form bilgilerinizi kontrol edin.',
      403: 'Güvenlik doğrulanamadı. Lütfen doğrulamayı yenileyin.',
      413: 'Talep çok büyük. Lütfen mesajınızı kısaltın.',
      502: 'Talebiniz iletilemedi. Lütfen daha sonra yeniden deneyin.',
      503: code === 'CONTACT_DISABLED' ? 'Şu anda yeni talep kabul edilmiyor.' : 'Hizmet geçici olarak kullanılamıyor.',
    }[status] || uncertain;
    if (status === 409) {
      if (/UNCERTAIN|UNKNOWN/.test(code)) message = uncertain;
      else if (/PROCESSING|IN_PROGRESS|PENDING/.test(code)) message = 'Talebiniz işleniyor. Lütfen bekleyin.';
      else if (/CONFLICT|MISMATCH/.test(code)) message = 'Talep bilgileri önceki kayıtla uyuşmuyor. Lütfen e-posta ile bize ulaşın.';
    } else if (status >= 500 && message === uncertain) message = 'Sunucu hatası. ' + uncertain;
    return { message };
  }

  async function send(payload) {
    if (!enabled) throw new Error('Disabled');
    try {
      const response = await fetch(config.apiUrl, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
        signal: AbortSignal.timeout(20000), body: JSON.stringify(payload),
      });
      const result = await response.json().catch(() => null);
      return interpret(response.status, result, response.headers.get('Retry-After'));
    } catch {
      return { message: 'Bağlantı sorunu. ' + uncertain };
    }
  }

  window.contactApi = Object.freeze({ enabled, demo, send, interpret });
})();
