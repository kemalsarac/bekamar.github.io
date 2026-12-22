const isLocal = ['localhost', '127.0.0.1'].includes(
  window.location.hostname
);

const isContactDemo = window.location.origin === 'https://kemalsarac.github.io';

window.BEKAMAR_CONTACT_CONFIG = Object.freeze({
  enabled: isLocal || isContactDemo,
  demo: isContactDemo,
  apiUrl: isLocal
    ? 'http://127.0.0.1:8787/api/v1/contact'
    : isContactDemo
      ? 'https://bekamar-contact-demo.kemalsarac20.workers.dev/api/v1/contact'
      : 'https://bekamar-contact-api.kemalsarac20.workers.dev/api/v1/contact',
  siteKey: isLocal
    ? '1x00000000000000000000AA'
    : '0x4AAAAAAG6099C79ltrbHF5',
});
