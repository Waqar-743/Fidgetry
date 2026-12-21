(() => {
  'use strict';

  const states = new Map();
  const detached = new WeakMap();
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const mobileViewport = { width: 390, height: 844 };
  let active = null;
  let selected = null;
  let sequence = 0;
  let scheduled = false;
  let settleTimer;
  let autoplay = false;

  const icons = {
    desktop: '<rect x="3" y="4" width="18" height="13" rx="1.5"/><path d="M8 21h8M12 17v4"/>',
    mobile: '<rect x="7" y="2" width="10" height="20" rx="2"/><path d="M11 18h2"/>',
    play: '<path d="m9 5 11 7-11 7Z"/>',
    stop: '<rect x="6" y="6" width="12" height="12" rx="1"/>',
    restart: '<path d="M3 10a9 9 0 1 1 2 8M3 4v6h6"/>',
    enlarge: '<path d="M8 3H3v5m13-5h5v5M3 16v5h5m13-5v5h-5"/>',
    reduce: '<path d="M3 8h5V3m13 5h-5V3M8 21v-5H3m13 5v-5h5"/>',
    external: '<path d="M14 3h7v7m0-7L10 14M10 3H3v18h18v-7"/>',
  };

  function icon(name) {
    return `<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">${icons[name]}</svg>`;
  }

  function makeButton(className, label, glyph, text) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = className;
    button.setAttribute('aria-label', label);
    button.innerHTML = `${icon(glyph)}<span>${text}</span>`;
    return button;
  }

  function setStatus(state, status, message) {
    state.status = status;
    state.root.dataset.previewState = status;
    state.statusText.textContent = message;
    state.play.setAttribute('aria-label', `${state === active ? 'Stop' : 'Play'} ${state.title} live preview`);
    state.play.setAttribute('aria-pressed', String(state === active));
    state.play.innerHTML = `${icon(state === active ? 'stop' : 'play')}<span>${state === active ? 'Stop' : 'Play'}</span>`;
    state.retry.hidden = status !== 'error';
    state.posterButton.hidden = state === active || status === 'error';
    state.posterMessage.hidden = status !== 'loading' && status !== 'error';
    state.posterMessage.textContent = status === 'loading' ? 'Loading live preview…' : status === 'error' ? 'This preview couldn’t load. Please try again.' : '';
    state.stage.setAttribute('aria-busy', String(status === 'loading'));
  }

  function sizePreview(state) {
    const viewport = state.mode === 'mobile' ? mobileViewport : state.desktop;
    state.stage.style.aspectRatio = `${viewport.width} / ${viewport.height}`;
    if (!state.iframe) return;
    const availableWidth = state.stage.getBoundingClientRect().width;
    if (availableWidth > 0) {
      state.iframe.style.width = `${viewport.width}px`;
      state.iframe.style.height = `${viewport.height}px`;
      state.iframe.style.transform = `scale(${availableWidth / viewport.width})`;
    }
  }

  function stop(state, message) {
    state.generation += 1;
    state.observer?.disconnect();
    state.observer = null;
    clearTimeout(state.timeout);
    state.detachFrameEvents?.();
    state.detachFrameEvents = null;
    if (state.iframe) {
      state.iframe.remove();
      state.iframe = null;
    }
    if (active === state) active = null;
    setStatus(state, 'stopped', message || (state.manuallyStopped ? 'Preview stopped' : 'Live preview ready'));
  }

  function fail(state, generation) {
    if (state.generation !== generation || active !== state) return;
    stop(state);
    state.failed = true;
    if (selected === state) selected = null;
    setStatus(state, 'error', 'Preview unavailable');
    schedule();
  }

  function attachFrameKeys(state, iframe) {
    state.detachFrameEvents?.();
    const childDocument = iframe.contentDocument;
    const keydown = event => {
      if (event.key !== 'Escape' || session?.preview !== state) return;
      // The first Escape belongs to a project's own modal, scenery, or fullscreen mode.
      const projectIsExpanded = [...childDocument.querySelectorAll('dialog[open], [aria-modal="true"], .is-immersive')].some(element => element.getClientRects().length > 0);
      if (event.defaultPrevented || childDocument.fullscreenElement || projectIsExpanded) return;
      setTimeout(() => {
        if (event.defaultPrevented || active !== state || state.iframe !== iframe) return;
        closeViewer();
      }, 0);
    };
    childDocument.addEventListener('keydown', keydown);
    state.detachFrameEvents = () => childDocument.removeEventListener('keydown', keydown);
  }

  function start(state, explicit = false) {
    if (explicit) {
      selected = state;
      state.manuallyStopped = false;
      state.failed = false;
    }
    if (active === state || !state.url || document.hidden) return;
    if (active) stop(active);
    active = state;
    const generation = ++state.generation;
    setStatus(state, 'loading', 'Starting preview…');
    state.timeout = setTimeout(() => fail(state, generation), state.url.endsWith('/kharpocho/') ? 60000 : 25000);

    try {
      const iframe = document.createElement('iframe');
      iframe.className = 'lp-frame';
      iframe.title = `${state.title} — interactive ${state.mode} preview`;
      iframe.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox');
      iframe.setAttribute('allow', 'fullscreen');
      iframe.setAttribute('aria-hidden', 'true');
      iframe.tabIndex = -1;
      iframe.referrerPolicy = 'same-origin';
      iframe.addEventListener('load', () => {
        if (active !== state || generation !== state.generation) return;
        try {
          const doc = iframe.contentDocument;
          if (!doc || iframe.contentWindow.location.href === 'about:blank') return;
          const html = doc.documentElement;
          if (!html.dataset.project || !state.url.endsWith('/' + html.dataset.project + '/')) {
            fail(state, generation);
            return;
          }
          const check = () => {
            if (active !== state || generation !== state.generation) return;
            const hero = doc.querySelector('.hero[data-layout]');
            if (html.dataset.ready === 'error' || hero?.dataset.ready === 'error') {
              fail(state, generation);
              return;
            }
            if (html.dataset.project === 'kharpocho' && html.dataset.ready !== 'true') return;
            if (state.root.dataset.scene === 'true' && hero?.dataset.ready !== 'true') return;
            state.observer?.disconnect();
            state.observer = null;
            clearTimeout(state.timeout);
            attachFrameKeys(state, iframe);
            iframe.removeAttribute('aria-hidden');
            iframe.removeAttribute('tabindex');
            setStatus(state, 'playing', 'Live \u00b7 Scroll and interact');
          };
          state.observer = new MutationObserver(check);
          state.observer.observe(html, { subtree: true, childList: true, attributeFilter: ['data-ready'] });
          check();
        } catch {
          fail(state, generation);
        }
      });
      iframe.addEventListener('error', () => fail(state, generation));
      state.iframe = iframe;
      sizePreview(state);
      iframe.src = state.url;
      state.stage.append(iframe);
    } catch {
      fail(state, generation);
    }
  }

  function chooseActive() {
    scheduled = false;
    clearTimeout(settleTimer);
    if (document.hidden) {
      if (active) stop(active, 'Preview resumes when you return');
      return;
    }
    if (session) {
      if (selected === session.preview && selected && !active) start(selected);
      return;
    }
    if (selected && (!selected.root.isConnected || selected.ratio <= 0)) selected = null;
    if (active && (!active.root.isConnected || active.ratio <= 0)) stop(active);
    if (selected && !selected.manuallyStopped && !selected.failed) {
      start(selected);
      return;
    }
    if (motionPreference.matches || !autoplay) return;
    const candidates = [...states.values()].filter(state => state.root.isConnected && state.ratio >= 0.4 && state.root.dataset.manualOnly !== 'true' && !state.manuallyStopped && !state.failed && state.url);
    candidates.sort((a, b) => b.ratio - a.ratio);
    const candidate = candidates[0];
    // A little hysteresis prevents a boundary between two cards from flickering.
    if (candidate && (!active || candidate === active || candidate.ratio > active.ratio + 0.12)) {
      settleTimer = setTimeout(() => {
        if (autoplay && !selected && !motionPreference.matches && candidate.root.isConnected &&
            candidate.ratio >= 0.4 && !candidate.failed && !candidate.manuallyStopped) start(candidate);
      }, 300);
    }
  }

  function schedule() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(chooseActive);
  }

  const visibilityObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      const state = states.get(entry.target);
      if (state) state.ratio = entry.isIntersecting ? entry.intersectionRatio : 0;
    });
    schedule();
  }, { threshold: [0, 0.01, 0.05, 0.15, 0.25, 0.4, 0.6, 0.8, 1] });

  const resizeObserver = new ResizeObserver(entries => {
    entries.forEach(entry => {
      const state = states.get(entry.target.closest('.live-preview'));
      if (state) sizePreview(state);
    });
  });

  function initialize(root) {
    const title = root.dataset.previewTitle || 'Project';
    const stageId = `live-preview-stage-${++sequence}`;
    const toolbar = document.createElement('div');
    toolbar.className = 'lp-toolbar';
    const viewportControls = document.createElement('div');
    viewportControls.className = 'lp-viewports';
    viewportControls.setAttribute('role', 'group');
    viewportControls.setAttribute('aria-label', `${title} preview viewport`);
    const desktop = makeButton('lp-button lp-viewport', `Show ${title} desktop preview`, 'desktop', 'Desktop');
    const mobile = makeButton('lp-button lp-viewport', `Show ${title} mobile preview`, 'mobile', 'Mobile');
    desktop.setAttribute('aria-pressed', 'true');
    mobile.setAttribute('aria-pressed', 'false');
    viewportControls.append(desktop, mobile);

    const actions = document.createElement('div');
    actions.className = 'lp-actions';
    const restart = makeButton('lp-button lp-icon-button lp-restart', `Restart ${title} live preview`, 'restart', 'Restart');
    const play = makeButton('lp-button lp-play', `Play ${title} live preview`, 'play', 'Play');
    const enlarge = makeButton('lp-button lp-icon-button', `Enlarge ${title} preview`, 'enlarge', 'Enlarge');
    enlarge.setAttribute('aria-pressed', 'false');
    [desktop, mobile, restart, play, enlarge].forEach(button => button.setAttribute('aria-controls', stageId));
    actions.append(restart, play, enlarge);
    toolbar.append(viewportControls, actions);

    const stage = document.createElement('div');
    stage.className = 'lp-stage';
    stage.id = stageId;
    const poster = document.createElement('div');
    poster.className = 'lp-poster';
    if (root.dataset.previewImage) {
      const image = document.createElement('img');
      image.className = 'lp-poster-image';
      image.loading = 'lazy';
      const posterURL = root.dataset.previewImage;
      if (posterURL.startsWith('assets/previews/')) {
        const stem = posterURL.slice(0, -5);
        // Detached search results have no layout width. Keep their poster selection stable.
        image.sizes = '(max-width: 700px) 95vw, calc(50vw - 40px)';
        image.srcset = stem + '-480.webp 480w, ' + stem + '-768.webp 768w, ' + posterURL + ' 1440w';
      }
      image.src = posterURL;
      image.alt = `${title} design preview`;
      image.decoding = 'async';
      image.addEventListener('error', () => image.remove());
      poster.append(image);
    }
    const posterControls = document.createElement('div');
    posterControls.className = 'lp-poster-controls';
    const posterButton = makeButton('lp-start', `Play ${title} live preview`, 'play', 'Play live preview');
    // The toolbar Play button is the keyboard equivalent of tapping the poster.
    posterButton.tabIndex = -1;
    posterButton.setAttribute('aria-hidden', 'true');
    const posterMessage = document.createElement('span');
    posterMessage.className = 'lp-poster-message';
    const retry = makeButton('lp-start lp-retry', `Retry ${title} live preview`, 'restart', 'Try again');
    posterControls.append(posterMessage, posterButton, retry);
    poster.append(posterControls);
    stage.append(poster);

    const foot = document.createElement('div');
    foot.className = 'lp-foot';
    const status = document.createElement('span');
    status.className = 'lp-status';
    status.setAttribute('role', 'status');
    const statusDot = document.createElement('i');
    statusDot.setAttribute('aria-hidden', 'true');
    const statusText = document.createElement('span');
    status.append(statusDot, statusText);
    foot.append(status);
    let url = null;
    try {
      const destination = new URL(root.dataset.livePreview, document.baseURI);
      if (destination.origin === location.origin && ['http:', 'https:'].includes(destination.protocol)) url = destination.href;
    } catch { /* Invalid destinations retain a clear, retryable poster state. */ }
    if (url && root.dataset.previewOpen !== 'false') {
      const link = document.createElement('a');
      link.className = 'lp-open';
      link.href = url;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      link.setAttribute('aria-label', `Open ${title} separately in a new tab`);
      link.innerHTML = `Open separately ${icon('external')}`;
      foot.append(link);
    }
    root.replaceChildren(toolbar, stage, foot);
    const width = Number(root.dataset.previewWidth);
    const height = Number(root.dataset.previewHeight);
    const state = { root, title, url, desktop: { width: Number.isFinite(width) && width > 0 ? width : 1440, height: Number.isFinite(height) && height > 0 ? height : 900 }, mode: 'desktop', ratio: 0, generation: 0, iframe: null, observer: null, timeout: null, detachFrameEvents: null, manuallyStopped: false, failed: !url, stage, statusText, play, posterButton, posterMessage, retry, enlarge };
    states.set(root, state);
    const playExplicitly = () => {
      if (!state.url) { setStatus(state, 'error', 'Preview unavailable'); return; }
      start(state, true);
    };
    play.addEventListener('click', () => {
      if (active === state) {
        state.manuallyStopped = true;
        if (selected === state) selected = null;
        stop(state, 'Preview stopped');
      } else playExplicitly();
    });
    posterButton.addEventListener('click', () => { play.focus({ preventScroll: true }); playExplicitly(); });
    retry.addEventListener('click', playExplicitly);
    restart.addEventListener('click', () => { if (active === state) stop(state); playExplicitly(); });
    const switchViewport = mode => {
      state.mode = mode;
      root.dataset.previewViewport = mode;
      desktop.setAttribute('aria-pressed', String(mode === 'desktop'));
      mobile.setAttribute('aria-pressed', String(mode === 'mobile'));
      if (state.iframe) state.iframe.title = `${title} — interactive ${mode} preview`;
      sizePreview(state);
      if (!state.manuallyStopped) playExplicitly();
    };
    desktop.addEventListener('click', () => switchViewport('desktop'));
    mobile.addEventListener('click', () => switchViewport('mobile'));
    if (viewer && !viewer.contains(root)) {
      enlarge.setAttribute('aria-haspopup', 'dialog');
      enlarge.setAttribute('aria-controls', viewer.id);
      enlarge.removeAttribute('aria-pressed');
      enlarge.addEventListener('click', () => openViewer(state));
    } else enlarge.remove();
    setStatus(state, url ? 'stopped' : 'error', !url ? 'Preview unavailable' : motionPreference.matches ? 'Motion is off · Play to explore' : 'Live preview ready');
    sizePreview(state);
    root.dataset.previewViewport = 'desktop';
    visibilityObserver.observe(root);
    resizeObserver.observe(stage);
  }

  // The dialog owns a single temporary preview, separate from the gallery cards.
  const viewer = document.querySelector('#gallery-viewer');
  let session = null;

  // A normal append reloads an iframe. Use a state-preserving move when supported.
  function transferFrame(from, to) {
    if (from !== active || from?.status !== 'playing' || !to.stage.moveBefore) return false;
    const iframe = from.iframe;
    from.detachFrameEvents?.();
    from.detachFrameEvents = null;
    to.stage.moveBefore(iframe, null);
    from.iframe = null;
    active = selected = to;
    to.iframe = iframe;
    iframe.title = to.title + ' - interactive ' + to.mode + ' preview';
    attachFrameKeys(to, iframe);
    setStatus(from, 'stopped', 'Live preview ready');
    setStatus(to, 'playing', 'Live preview');
    sizePreview(to);
    // CSS scaling can change without changing the inner viewport dimensions.
    iframe.contentWindow.dispatchEvent(new iframe.contentWindow.Event('resize'));
    return true;
  }

  function showProject(index) {
    const { items } = session;
    const item = items[index];
    if (!item) return;
    const mode = session.preview?.mode || session.mode;
    session.index = index;
    viewer.querySelector('h2').textContent = item.title;
    viewer.querySelector('output').textContent = (index + 1) + ' / ' + items.length;
    viewer.querySelector('a').href = item.url;
    const previous = viewer.querySelector('[data-prev]');
    const next = viewer.querySelector('[data-next]');
    previous.disabled = index === 0;
    next.disabled = index === items.length - 1;
    const root = item.root.cloneNode(false);
    root.dataset.previewOpen = 'false';
    root.dataset.manualOnly = 'true';
    viewer.querySelector('.viewer-content').replaceChildren(root);
    refresh();
    const state = states.get(root);
    const frameBox = document.createElement('div');
    frameBox.className = 'viewer-frame';
    state.stage.replaceWith(frameBox);
    frameBox.append(state.stage);
    session.preview = state;
    state.mode = mode;
    root.dataset.previewViewport = mode;
    root.querySelectorAll('.lp-viewport').forEach((button, i) => {
      button.setAttribute('aria-pressed', String(i === (mode === 'mobile' ? 1 : 0)));
    });
    sizePreview(state);
    if (!transferFrame(item, state)) start(state, true);
  }

  function openViewer(origin) {
    const items = [...document.querySelectorAll('#project-grid .live-preview')].map(root => states.get(root));
    const mode = matchMedia('(max-width: 700px)').matches ? 'mobile' : origin.mode;
    session = { items, origin, mode, y: scrollY, resume: active, preview: null };
    clearTimeout(settleTimer);
    selected = null;
    viewer.showModal();
    showProject(items.indexOf(origin));
  }

  function closeViewer() {
    if (!session) return;
    const { origin, resume, y, preview, items, index } = session;
    if (resume && items[index] === resume) transferFrame(preview, resume);
    session = null;
    viewer.close();
    viewer.querySelector('.viewer-content').replaceChildren();
    refresh();
    if (resume?.root.isConnected && active !== resume) start(resume, true);
    origin.enlarge.focus({ preventScroll: true });
    window.scrollTo({ top: y, behavior: 'instant' });
  }

  if (viewer) {
    viewer.querySelector('[data-close]').addEventListener('click', closeViewer);
    viewer.addEventListener('cancel', event => { event.preventDefault(); closeViewer(); });
    viewer.querySelector('[data-prev]').addEventListener('click', () => showProject(session.index - 1));
    viewer.querySelector('[data-next]').addEventListener('click', () => showProject(session.index + 1));
    viewer.addEventListener('keydown', event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
      if (event.key === 'ArrowLeft') showProject(session.index - 1);
      if (event.key === 'ArrowRight') showProject(session.index + 1);
    });
  }

  function refresh() {
    states.forEach((state, root) => {
      if (root.isConnected) return;
      if (active === state) stop(state);
      if (selected === state) selected = null;
      visibilityObserver.unobserve(root);
      resizeObserver.unobserve(state.stage);
      states.delete(root);
      state.ratio = 0;
      detached.set(root, state);
    });
    document.querySelectorAll('.live-preview[data-live-preview]').forEach(root => {
      if (states.has(root)) return;
      const state = detached.get(root);
      if (!state) return initialize(root);
      detached.delete(root);
      states.set(root, state);
      visibilityObserver.observe(root);
      resizeObserver.observe(state.stage);
    });
    schedule();
  }

  document.addEventListener('visibilitychange', () => {
    // A hidden page may suspend animation frames, so unloading cannot wait for one.
    if (document.hidden) {
      if (active) stop(active, 'Preview resumes when you return');
    } else schedule();
  });
  window.addEventListener('pagehide', () => { if (active) stop(active); });
  window.addEventListener('pageshow', schedule);
  motionPreference.addEventListener('change', () => {
    if (motionPreference.matches && active && !session) {
      selected = null;
      stop(active, 'Motion is off · Play to explore');
    }
    schedule();
  });
  function setAutoplay(enabled) {
    autoplay = Boolean(enabled);
    if (!autoplay) {
      selected = null;
      if (active) stop(active, 'Still preview · Play to interact');
    } else schedule();
  }
  window.FramefolioPreviews = { refresh, setAutoplay, stopForSort() { if (active) stop(active); selected = null; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', refresh, { once: true });
  else refresh();
})();
