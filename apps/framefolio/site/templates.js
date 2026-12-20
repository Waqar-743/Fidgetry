(() => {
  'use strict';
  if (!Array.isArray(window.FRAMEFOLIO_PROJECTS) || !window.FramefolioPreviews) return;
  const projects = window.FRAMEFOLIO_PROJECTS.filter(project => !project.concept);
  const grid = document.querySelector('#project-grid');
  const search = document.querySelector('#search');
  const sort = document.querySelector('#sort');
  const categoryDefinitions = [
    {name:'All work',slug:'all',label:'All'},
    {name:'Hero Sections',slug:'hero-sections',label:'Heroes'},
    {name:'Templates',slug:'templates',label:'Templates'},
    {name:'Websites',slug:'websites',label:'Websites'},
    {name:'3D Experiences',slug:'3d-experiences',label:'3D'}
  ].filter(item => item.name === 'All work' || projects.some(project => project.category === item.name));
  const categories = categoryDefinitions.map(item => item.name);
  const categorySlugs = categoryDefinitions.map(item => item.slug);
  const labels = categoryDefinitions.map(item => item.label);
  const captions = {
    aki: { tags: 'landscape · canvas', text: 'Autumn light, drifting leaves, and a quiet moment.' },
    grotto: { tags: 'water · interactive', text: 'A secluded cave with flowing water and ambient sound.' },
    skardu: { tags: 'mountains · atmosphere', text: 'Rose-tinted peaks, layered scenery, and changing light.' },
    arcade: { tags: 'pixel · motion', text: 'Forest-green pixels and a living, animated backdrop.' },
    'harvest-rail': { tags: 'railway · countryside', text: 'Watch the afternoon local cross a sea of gold.' },
    'cedar-gate': { tags: 'forest · stillness', text: 'Follow the light through an ancient cedar grove.' },
    'driftpass': { tags: 'adventure · alpine', text: 'Find the ridge where the road runs out.' },
    'goldrift': { tags: 'sunrise · wind', text: 'Stand above the clouds as the horizon catches fire.' },
    'windward': { tags: 'coast · breeze', text: 'Wide air, salt light, and nothing else on the schedule.' },
    'cinnabar': { tags: 'dusk · river', text: 'A silver river threads the red basin as dusk settles.' },
    'pine-tide': { tags: 'coast · woodblock', text: 'Green tea, salt wind and a coral sun that takes its time.' },
    'cloudspire': { tags: 'sky city · twilight', text: 'Spires of light above a rolling sea of cloud.' },
    'long-path': { tags: 'ink · mist', text: 'Every bridge is a decision, and the mist is in no hurry.' },
    'ember-ridge': { tags: 'poster · autumn', text: 'Hold the last light from the top of the watchtower.' },
    'snowline': { tags: 'winter · night', text: 'Fresh snow, a humming lamp and the last train running late.' },
    'cascade': { tags: 'waterfall · moonlight', text: 'Ride until the water sings, then stay for the fireflies.' },
    'stillwater': { tags: 'dusk · stillness', text: 'Sit with the evening while the valley turns violet.' },
    'crimson-heights': { tags: 'fort · sunset', text: 'Sandstone walls burning gold above a sea of cloud.' },
    'last-departure': { tags: 'gaslight · rain', text: 'Gaslight on the water and one more crossing before dark.' },
    'between-strokes': { tags: 'poster · rowing', text: 'Rest. Then row. A bold red poster that breathes.' },
    'quiet-force': { tags: 'ink · martial arts', text: 'Still mind, swift hand, and ink flying from the stroke.' },
    'thermal': { tags: 'sky · flight', text: 'Open your wings, stop flapping and let the air lift you.' },
    'threadwood': { tags: 'glow · grove', text: 'Follow the light inside a bioluminescent grove.' },
    'cloud-pasture': { tags: 'summer · valley', text: 'Poplars, an old viaduct and a meadow humming in the heat.' },
    'lime-courtyard': { tags: 'courtyard · morning', text: 'Slow mornings in the shade of an old fig tree.' },
    kharpocho: { tags: '3D · exploration', text: 'Orbit the fort, follow the ridge, or take a free flight.' },
    raah: { tags: 'menswear · fitting room', text: 'A floating garment arc, model transitions, and a glass sidebar.' },
    mehr: { tags: 'fashion · runway', text: 'Six receding looks with a synchronized product sidebar.' },
    offcut: { tags: 'streetwear · 3D rail', text: 'Ten garments on a chrome rail that swing forward in CSS 3D.' },
    'try-the-look': { tags: 'runway · shoppable', text: 'Synchronized look panels, zoomable hotspots, and a styling bag.' },
    tarrow: { tags: 'workwear · lookbook', text: 'Six canvas workwear looks with depth transitions and piece panels.' },
    butterly: { tags: '3D · product tin', text: 'A spinning 3D butter-cookie tin with live customization and turntable controls.' }
  };
  const kindOf = name => ({'Hero Sections':'hero','Templates':'template','3D Experiences':'3d','Websites':'web'}[name] || 'other');
  const header = document.querySelector('.pixel-header');
  window.addEventListener('scroll', () => header?.classList.toggle('is-scrolled', scrollY > 15), { passive: true });
  const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
  let category = 'All work';
  let previewMode = 'still';
  let toastTimer;
  const cards = new Map();

  categories.forEach((name, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'template-filter'; button.dataset.category = name;
    button.setAttribute('aria-label', `Show ${name}`); button.setAttribute('aria-pressed', 'false');
    const count = name === 'All work' ? projects.length : projects.filter(project => project.category === name).length;
    button.innerHTML = `${labels[index]}<span>${String(count).padStart(2, '0')}</span>`;
    document.querySelector('#filters').append(button);
  });

  function setPreviewMode(mode) {
    previewMode = mode;
    document.querySelectorAll('button[data-preview-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.previewMode === mode)));
    document.documentElement.dataset.previewMode = mode;
    window.FramefolioPreviews?.setAutoplay(mode === 'live');
  }

  function readURL() {
    const parameters = new URLSearchParams(location.search);
    category = categories[Math.max(categorySlugs.indexOf(parameters.get('category')), 0)];
    search.value = parameters.get('q') || '';
    sort.value = ['az', 'za'].includes(parameters.get('sort')) ? parameters.get('sort') : 'curated';
  }

  function writeURL(push = false) {
    const url = new URL(location.href);
    category === 'All work' ? url.searchParams.delete('category') : url.searchParams.set('category', categorySlugs[categories.indexOf(category)]);
    search.value.trim() ? url.searchParams.set('q', search.value.trim()) : url.searchParams.delete('q');
    sort.value === 'curated' ? url.searchParams.delete('sort') : url.searchParams.set('sort', sort.value);
    url.hash = '';
    if (url.href !== location.href) history[push ? 'pushState' : 'replaceState']({}, '', url);
  }

  const normalize = value => value.normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const index = new Map(projects.map(project => {
    const names = [project.slug, project.title, ...(project.searchTerms || [])].map(normalize);
    const caption = captions[project.slug];
    const labels = categoryDefinitions.find(item => item.name === project.category);
    const text = normalize([...names, project.category, labels?.label, project.description,
      caption.tags, caption.text, ...project.tools].join(' '));
    return [project, { names, words: text.split(' ') }];
  }));

  function render() {
    const query = normalize(search.value);
    const terms = query.split(' ');
    const eligible = projects.filter(project => category === 'All work' || project.category === category);
    const exact = query ? eligible.filter(project => index.get(project).names.includes(query)) : [];
    const slugQuery = search.value.trim().toLowerCase();
    const slugs = slugQuery.includes('-') ? eligible.filter(project => project.slug.includes(slugQuery)) : [];
    const results = exact.length ? exact : slugs.length ? slugs : eligible.filter(project =>
      terms.every(term => index.get(project).words.some(word => word.startsWith(term)))
    );
    if (sort.value === 'az') results.sort((a, b) => a.title.localeCompare(b.title));
    if (sort.value === 'za') results.sort((a, b) => b.title.localeCompare(a.title));
    document.querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
    document.querySelector('#result-count').textContent = `${String(results.length).padStart(2, '0')} ${results.length === 1 ? 'template' : 'templates'}${query ? ` matching “${search.value.trim()}”` : ''}`;
    document.querySelector('#reset-filters').hidden = category === 'All work' && !search.value && sort.value === 'curated';
    document.querySelector('#empty-state').hidden = results.length !== 0;
    const ordered = results.map(project => {
      if (cards.has(project.slug)) return cards.get(project.slug);
      const article = document.createElement('article');
      const caption = captions[project.slug];
      article.className = 'project-card'; article.id = project.slug; article.dataset.projectSlug = project.slug; article.dataset.testid = 'project-card';
      article.innerHTML = `<div class="live-preview" data-live-preview="${escape(project.destinationUrl)}" data-preview-title="${escape(project.title)}" data-preview-image="assets/previews/${escape(project.slug)}.webp" data-manual-only="${project.type === 'experience'}" data-scene="${project.tools.includes('Living painting')}" data-preview-width="1440" data-preview-height="900" data-preview-open="false"></div><div class="template-caption"><h2>${escape(project.title)}</h2><span class="template-kind" data-kind="${escape(kindOf(project.category))}">${escape(({hero:'Hero',template:'Template','3d':'3D',web:'Website'})[kindOf(project.category)] || project.category)}</span></div><p class="template-tags">${escape(caption.tags)}</p><div class="template-detail"><p>${escape(caption.text)}</p><div class="template-actions"><a class="template-open-link" href="${escape(project.destinationUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escape(project.title)} in a new tab">Open ↗</a><button type="button" data-copy-project="${escape(project.slug)}" aria-label="Copy ${escape(project.title)} project link">Copy link</button></div></div>`;
      cards.set(project.slug, article);
      return article;
    });
    const keep = new Set(ordered);
    for (const card of [...grid.children]) if (!keep.has(card)) card.remove();
    // Moving a mounted iframe would reset its document.
    if (ordered.filter(card => card.isConnected).some((card, i) => grid.children[i] !== card)) {
      window.FramefolioPreviews?.stopForSort();
    }
    ordered.forEach((card, index) => {
      const current = grid.children[index];
      if (card !== current) grid.insertBefore(card, current || null);
    });
    window.FramefolioPreviews?.refresh();
    if (!document.documentElement.dataset.previewMode) setPreviewMode(previewMode);
  }

  // Keep the first result in view when filtering from deep in the grid.
  const toolbar = document.querySelector('.template-toolbar');
  function showResults() {
    render();
    if (toolbar.getBoundingClientRect().top <= 7) {
      window.scrollTo({ top: document.querySelector('.template-intro').getBoundingClientRect().bottom + scrollY, behavior: 'instant' });
    }
  }

  function reset(push = false) { category = 'All work'; search.value = ''; sort.value = 'curated'; writeURL(push); showResults(); }

  document.addEventListener('click', async event => {
    const filter = event.target.closest('[data-category]');
    if (filter) { category = filter.dataset.category; writeURL(true); showResults(); }
    const mode = event.target.closest('button[data-preview-mode]');
    if (mode) setPreviewMode(mode.dataset.previewMode);
    const copy = event.target.closest('[data-copy-project]');
    if (copy) {
      const link = new URL(`templates.html#${copy.dataset.copyProject}`, location.href).href;
      let message;
      try { await navigator.clipboard.writeText(link); message = 'Template link copied.'; }
      catch {
        window.prompt('Copy the link to this template', link);
        return;
      }
      const toast = document.querySelector('#toast'); toast.textContent = message; toast.classList.add('visible'); clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove('visible'), 2600);
    }
  });
  search.addEventListener('input', () => { writeURL(); showResults(); });
  sort.addEventListener('change', () => { writeURL(); showResults(); });
  document.querySelector('#reset-filters').addEventListener('click', () => reset(true));
  document.querySelector('#reset-search').addEventListener('click', () => { reset(true); search.focus(); });
  window.addEventListener('popstate', () => { readURL(); render(); });
  document.addEventListener('keydown', event => {
    if (document.querySelector("#gallery-viewer[open]")) return;
    const editing = document.activeElement.matches('input,textarea,select,[contenteditable="true"]');
    if (event.key === '/' && !editing && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); search.focus(); }
    if (event.key === 'Escape' && document.activeElement === search) { search.value = ''; writeURL(); showResults(); search.blur(); }
  });
  readURL(); render();
  document.querySelector('.catalog-fallback')?.remove();
  if (location.hash) requestAnimationFrame(() => {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    document.getElementById(id)?.scrollIntoView();
  });
})();
