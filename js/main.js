/* Gerçek fotoğraflar hazır olduğunda: her kaydın `img` alanına dosya yolunu yazın.
   img yoksa taş dokulu yer tutucu gradyan gösterilir. */
const stone = (a, base, vein, end) =>
  `repeating-linear-gradient(${a}deg,transparent 0 38px,${vein} 38px 40px,transparent 40px 97px),linear-gradient(${a + 50}deg,${base},${end})`;
const siteImages = window.BekamarSiteImages;
const bg = o => o.img ? `${siteImages ? siteImages.background(o.img) : `url("${o.img}")`} center/cover` : o.bg;

const stones = [
  { name:'Elazığ Vişne', note:'Derin zemini ve ince damarlarıyla dramatik bir sahne kurar.', img:'assets/images/elazıg_visne.webp', applicationImg:'assets/optimized/media/elazigvisne1-d055058e-1402.webp', bg:stone(70,'#2b2a28','rgba(220,210,190,.35)','#555049') },
  { name:'Panda White', lang:'en', note:'Sıcak tonları ve doğal gözenekli dokusuyla ferah mekanlar yaratır.', img:'assets/images/pandawhite.webp', applicationImg:'assets/optimized/site/new-pandawhite-1448.webp', bg:stone(95,'#d8c7a8','rgba(150,120,80,.4)','#b49c78') },
  { name:'Carrara', note:'Yumuşak geçişleriyle sakin ve zarif yüzeyler sunar.', img:'assets/images/carrarawhite.webp', applicationImg:'assets/optimized/site/new-carrara-1534.webp', bg:stone(120,'#e0d5c3','rgba(130,110,85,.3)','#bfae94') },
  { name:'Avocado', note:'Işığı geçiren yoğun dokusuyla özel projelere değer katar.', img:'assets/images/avakadourun.webp', applicationImg:'assets/optimized/media/avakado1-967fd8ad-1400.webp', bg:stone(50,'#46564b','rgba(210,225,205,.35)','#2c382f') },
  { name:'Bal Onyx', note:'Zamansız zarafetiyle mekanlara benzersiz bir karakter kazandırır.', img:'assets/images/bal-onyx_536_485.jpg', applicationImg:'assets/optimized/site/new-onyx-1448.webp', bg:stone(65,'#d9c9b0','rgba(110,80,50,.55)','#a89478') }
];
const apps = [
  ['Mutfak','linear-gradient(180deg,#5a4d40,#2c2723)'], ['Banyo',stone(100,'#cbbba2','rgba(90,70,50,.4)','#8c7b62')],
  ['İç Mekan','linear-gradient(200deg,#a58a68,#2a231d)'], ['Dış Mekan','linear-gradient(180deg,#d8cdbb,#4d5c66 70%,#1f2a31)']
].map(([t, g]) => ({ t, img:'', bg:g }));
apps[0].img = 'assets/optimized/home-applications/mutfak.webp';
apps[1].img = 'assets/optimized/home-applications/banyo.webp';
apps[2].img = 'assets/optimized/home-applications/ic-mekan1.webp';
apps[3].img = 'assets/optimized/home-applications/dis-mekan.webp';
const art = {
  pjC:{img:'',bg:stone(100,'#d6c9b3','rgba(110,90,65,.4)','#a8967a')},
  story:{img:'assets/images/\u015fubemerkez2.webp',bg:''}
};
const brandLogos = [
  { name:'FLORIM', src:'assets/images/florim-logo.png' },
  { name:'CALISCO', src:'assets/optimized/site/calisco-transparent-800.webp' },
  { name:'ÇİMSTONE', src:'assets/optimized/media/cimstone-logo-b063f144-600.webp' },
  { name:'T-ONE', src:'assets/images/t-one-brand.png' }
];
const branchNames = ['Şube 01 — [ŞEHİR]','Şube 02 — [ŞEHİR]','Şube 03 — [ŞEHİR]'];

const $ = id => document.getElementById(id);
const mod = (i, n) => (i + n) % n;
const el = (tag, props = {}, html = '') => Object.assign(document.createElement(tag), props, html && { innerHTML: html });

/* Collection */
let c = 0;
const thumbsEl = $('thumbs');
stones.forEach((s, i) => {
  const b = el('button', { className:'thumb', ariaLabel:s.name, onclick:() => { c = i; renderCol(); } });
  if (s.lang) b.lang = s.lang;
  thumbsEl.append(b);
});
function renderCol() {
  const s = stones[c];
  const collectionTargets = ['mermer/index.html', 'mermer/index.html', 'mermer/index.html', 'mermer/index.html', 'onyx/index.html'];
  $('collectionCta').href = collectionTargets[c];
  if (collectionReady || stageNear) stage.style.background = bg(s);
  const application = $('colApplication');
  application.hidden = !s.applicationImg;
  if (s.applicationImg) { application.alt = s.name + ' uygulama \u00f6rne\u011fi'; application.loading = 'lazy'; application.src = s.applicationImg; if (siteImages) siteImages.attach(application, s.applicationImg, '', '(max-width:700px) 100vw, 45vw'); }
  const name = $('colName');
  name.lang = s.lang || document.documentElement.lang;
  name.textContent = s.name; $('colNote').textContent = s.note; $('colIdx').textContent = `0${c + 1} / 0${stones.length}`;
  [...thumbsEl.children].forEach((b, i) => b.setAttribute('aria-current', i === c));
  if (matchMedia('(max-width: 860px)').matches && thumbsEl.scrollWidth > thumbsEl.clientWidth) {
    const selected = thumbsEl.children[c];
    thumbsEl.scrollLeft = selected.offsetLeft - thumbsEl.firstElementChild.offsetLeft
      - (thumbsEl.clientWidth - selected.offsetWidth) / 2;
  }
}
$('cPrev').onclick = () => { c = mod(c - 1, stones.length); renderCol(); };
$('cNext').onclick = () => { c = mod(c + 1, stones.length); renderCol(); };

/* Applications */
$('apps').append(...apps.map(a => {
  const t = el('a', { className:'tile', href:'uygulama-alanlari/index.html' }, `<div class="media"></div><div class="tile__cap"><h3 class="serif">${a.t}</h3><small>Keşfet →</small></div>`);
  const media = t.querySelector('.media');
  media.dataset.backgroundImage = a.img || '';
  if (!a.img) media.style.background = a.bg;
  return t;
}));

/* Brands and projects */
$('brands').append(...brandLogos.map(({ name, src }) => {
  const destinations = { FLORIM:'florim/index.html', CALISCO:'calisco/index.html', 'ÇİMSTONE':'cimstone/index.html', 'T-ONE':'kale/' };
  const item = el('a', { className:'brands__logo', href:destinations[name], ariaLabel:`${name} marka detay sayfası` });
  if (src) item.append(el('img', { src:siteImages ? siteImages.path(src) : src, alt:name, width:120, height:48, className:`brands__logo-image brands__logo-image--${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`, loading:'lazy', decoding:'async' }));
  else item.append(el('span', { className:`brands__wordmark brands__wordmark--${name.toLowerCase()}`, textContent:name }));
  return item;
}));
const deferredBackgrounds = [...document.querySelectorAll('.media[data-background-image]')].concat([...document.querySelectorAll('[data-bg]')]);
const backgroundsObserver = new IntersectionObserver(entries => entries.forEach(entry => {
  if (!entry.isIntersecting) return;
  const element = entry.target;
  if (element === collectionTarget) return loadCollection();
  backgroundsObserver.unobserve(element);
  const image = element.dataset.backgroundImage || art[element.dataset.bg]?.img;
  if (image) element.style.background = `${siteImages ? siteImages.background(image) : `url("${image}")`} center/cover`;
  else if (art[element.dataset.bg]) element.style.background = art[element.dataset.bg].bg;
}), {rootMargin:'240px'});
deferredBackgrounds.forEach(element => backgroundsObserver.observe(element));
const skin3Section = $('projeler');
let skin3OpenTimeout = null;
const skin3Observer = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.intersectionRatio >= 0.2) {
      if (!skin3Section.classList.contains('is-open') && skin3OpenTimeout === null) {
        skin3OpenTimeout = window.setTimeout(() => {
          skin3Section.classList.add('is-open');
          skin3OpenTimeout = null;
        }, 550);
      }
    } else {
      window.clearTimeout(skin3OpenTimeout);
      skin3OpenTimeout = null;
      skin3Section.classList.remove('is-open');
    }
  });
}, { threshold: [0, 0.2] });
skin3Observer.observe(skin3Section);
// Keep the first swipe covered. A nearby stage need not load its distant thumbnails.
const stage = $('colBg');
const stageNear = stage.getBoundingClientRect().top <= innerHeight + 600;
const collectionTarget = stageNear ? thumbsEl : stage;
const collectionEvents = ['scroll', 'wheel', 'touchstart', 'keydown', 'focusin'];
let collectionReady = false;
function loadCollection() {
  if (collectionReady) return;
  collectionReady = true;
  collectionEvents.forEach(type => window.removeEventListener(type, loadCollection));
  backgroundsObserver.unobserve(collectionTarget);
  if (!stageNear) stage.style.background = bg(stones[c]);
  stones.forEach((s, i) => {
    thumbsEl.children[i].style.background = s.img && siteImages
      ? `${siteImages.background(s.img, '', true)} center/cover` : bg(s);
  });
}
const connection = navigator.connection;
const pageTiming = performance.getEntriesByType('navigation')[0];
if (scrollY || location.hash || !pageTiming || pageTiming.responseStart - pageTiming.requestStart > 150 ||
    collectionTarget.getBoundingClientRect().top <= innerHeight + 600 ||
    (connection?.effectiveType && connection.effectiveType !== '4g')) {
  loadCollection();
} else {
  backgroundsObserver.observe(collectionTarget);
  collectionEvents.forEach(type => window.addEventListener(type, loadCollection, { passive: true }));
}
renderCol();
