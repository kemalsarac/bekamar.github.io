(() => {
  // Native fragment navigation handles focus, deep links and browser history.
  const links = document.querySelectorAll('.applications-nav a');
  function markSection() {
    for (const link of links) {
      if (link.hash === location.hash) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    }
  }
  window.addEventListener('hashchange', markSection);
  markSection();
})();
