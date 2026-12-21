(function () {
  const CAPTIONS = [
    'Все виды карабинов, включая гладкоствольное и нарезное оружие.',
    'Множество видов обойм, широкий ассортимент, для спортивной развлекательной стрельбы, так же и для охоты.',
    'Широкий выбор для тюнинга вашего оружия.'
  ];

  const tabs = Array.from(document.querySelectorAll('.products [role="tab"]'));
  const panels = Array.from(document.querySelectorAll('.products [role="tabpanel"]'));
  const indicator = document.getElementById('tabsIndicator');
  const captionEl = document.getElementById('tabCaption');
  const mediaFrame = document.getElementById('mediaFrame');
  const progressWrap = document.getElementById('mediaProgress');
  const progressBar = document.getElementById('mediaProgressBar');

  const state = {
    activeIndex: 0,
    hoverEnabled: true,
    autoplay: false,
    autoplayTimer: null,
    progressTimer: null,
    autoplayStart: 0,
    autoplayDuration: 3400,
    touchStartY: 0,
    touchStartX: 0
  };

  function syncIndicator() {
    const currentTab = tabs[state.activeIndex];
    if (!currentTab || !indicator) return;
    indicator.style.height = `${Math.max(24, currentTab.offsetHeight)}px`;
    indicator.style.transform = `translateY(${currentTab.offsetTop}px)`;
  }

  function setActiveTab(index, options) {
    const opts = options || {};
    const clamped = ((index % tabs.length) + tabs.length) % tabs.length;
    state.activeIndex = clamped;

    tabs.forEach((tab, i) => {
      const isSelected = i === clamped;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((panel, i) => {
      const isCurrent = i === clamped;
      if (isCurrent) {
        panel.hidden = false;
        requestAnimationFrame(() => { if (state.activeIndex === i) panel.classList.add('is-active'); });
      } else {
        panel.classList.remove('is-active');
        window.setTimeout(() => {
          if (!panel.classList.contains('is-active')) {
            panel.hidden = true;
          }
        }, 420);
      }
    });

    if (captionEl) captionEl.textContent = CAPTIONS[clamped] || '';
    syncIndicator();

    if (opts.focusTab) tabs[clamped].focus();
    if (state.autoplay) restartAutoplayProgress();
  }

  function stopAutoplay() {
    window.clearInterval(state.autoplayTimer);
    window.clearInterval(state.progressTimer);
    state.autoplayTimer = null;
    state.progressTimer = null;
    if (progressWrap) progressWrap.classList.remove('is-visible');
    if (progressBar) progressBar.style.width = '0%';
  }

  function restartAutoplayProgress() {
    window.clearInterval(state.autoplayTimer);
    window.clearInterval(state.progressTimer);
    state.autoplayStart = Date.now();
    if (progressWrap) progressWrap.classList.add('is-visible');
    if (progressBar) progressBar.style.width = '0%';

    state.progressTimer = window.setInterval(() => {
      const elapsed = Date.now() - state.autoplayStart;
      const pct = Math.min(100, (elapsed / state.autoplayDuration) * 100);
      if (progressBar) progressBar.style.width = `${pct}%`;
    }, 60);

    state.autoplayTimer = window.setInterval(() => {
      setActiveTab(state.activeIndex + 1);
    }, state.autoplayDuration);
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener('click', () => setActiveTab(index));

    tab.addEventListener('pointerenter', (e) => {
      if (state.hoverEnabled && e.pointerType === 'mouse' && state.activeIndex !== index) {
        setActiveTab(index);
      }
    });

    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') {
        e.preventDefault();
        setActiveTab(index + 1, { focusTab: true });
      } else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') {
        e.preventDefault();
        setActiveTab(index - 1, { focusTab: true });
      } else if (e.key === 'Home') {
        e.preventDefault();
        setActiveTab(0, { focusTab: true });
      } else if (e.key === 'End') {
        e.preventDefault();
        setActiveTab(tabs.length - 1, { focusTab: true });
      }
    });
  });

  if (mediaFrame) {
    mediaFrame.addEventListener('touchstart', (e) => {
      if (!e.touches.length) return;
      state.touchStartX = e.touches[0].clientX;
      state.touchStartY = e.touches[0].clientY;
    }, { passive: true });

    mediaFrame.addEventListener('touchend', (e) => {
      if (!e.changedTouches.length) return;
      const dx = e.changedTouches[0].clientX - state.touchStartX;
      const dy = e.changedTouches[0].clientY - state.touchStartY;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
        setActiveTab(state.activeIndex + (dx < 0 ? 1 : -1));
      }
    }, { passive: true });
  }

  window.addEventListener('resize', syncIndicator);
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(syncIndicator);
  }
  function followLink() {
    if (['#accessories', '#magazines'].includes(location.hash)) {
      setActiveTab(location.hash === '#accessories' ? 2 : 1);
      document.getElementById('products').scrollIntoView();
    }
    if (location.hash === '#catalog') {
      document.getElementById('exploreCatalogBtn').click();
      history.replaceState(null, '', location.href.split('#')[0]);
    }
  }
  document.querySelector('.main-nav a[href="#accessories"]').addEventListener('click', () => {
    if (location.hash === '#accessories') followLink();
  });
  window.addEventListener('hashchange', followLink);
  setActiveTab(0);
  followLink();
})();