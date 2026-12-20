(() => {
  const videos = [...document.querySelectorAll('video[data-hero-video]')];
  if (!videos.length) return;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const saveData = navigator.connection?.saveData || /(^|-)2g$/.test(navigator.connection?.effectiveType || '');
  // Leave the hero background visible when motion or data use is limited.
  if (reducedMotion.matches || saveData) return;
  const loadVideo = video => {
    if (video.dataset.loaded) return;
    video.dataset.loaded = 'true';
    const deferredSources = video.querySelectorAll('source[data-src]');
    deferredSources.forEach(source => { source.src = source.dataset.src; });
    video.preload = 'auto';
    // Changing preload already starts a static source. Reload only newly assigned sources.
    if (deferredSources.length) video.load();
    video.play().then(() => {
      video.classList.add('is-playing');
    }).catch(() => {
      // Keep the hero background visible if playback cannot start.
    });
  };
  const observer = 'IntersectionObserver' in window ? new IntersectionObserver(entries => entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    observer.unobserve(entry.target);
    loadVideo(entry.target);
  }), {rootMargin: '120px'}) : null;
  videos.forEach(video => {
    const start = () => {
      if (observer) observer.observe(video);
      else setTimeout(() => loadVideo(video), 120);
    };
    if (video.hasAttribute('data-hero-after-load') && document.readyState !== 'complete') {
      window.addEventListener('load', start, { once: true });
    } else {
      start();
    }
  });
})();
