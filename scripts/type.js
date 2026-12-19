// Fit the hero and section type after loading the fonts and on resize.

(() => {
  function fitAll() {
    window.refreshTitles?.();
    const h = $('.hero h1');
    let w = Math.max(...all('h1>span').map((a) => a.getBoundingClientRect().width));
    const maxW = innerWidth < 741 ? innerWidth * 0.905 : Math.min(innerWidth * 0.788, 1030);
    if (w > maxW) {
      h.style.setProperty('--fit', (Number(h.style.getPropertyValue('--fit') || '1') * maxW) / w);
    }
    fitTrack();
    updateScenery();
  }
  window.syncHighPass = fitAll;
  window.addEventListener('resize', () => requestAnimationFrame(fitAll));
  document.fonts.ready.then(() => {
    fitAll();
    requestAnimationFrame(fitAll);
  });
})();

(() => {
  const root = document.documentElement,
    h = document.querySelector('.hero h1');
  const first = h.querySelector('.first-line'),
    second = h.querySelector('.second-line');
  const ribbon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  ribbon.setAttribute('class', 'arch');
  ribbon.setAttribute('viewBox', '0 0 660 160');
  ribbon.setAttribute('aria-hidden', 'true');
  ribbon.innerHTML =
    '<defs><path id="letter-arc" d="M-90 122Q330 42 750 122"/></defs><text text-anchor="middle" fill="currentColor"><textPath href="#letter-arc" startOffset="50%">Who follows</textPath></text>';
  first.append(ribbon);
  const settle = () => {
    window.syncHighPass?.();
    window.updateCamera?.();
  };

  document.fonts.ready.then(() => requestAnimationFrame(settle));
})();
