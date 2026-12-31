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
  const collections = window.FIDGETRY_COLLECTIONS || [];
  const kindOf = name => ({'Hero Sections':'hero','Templates':'template','3D Experiences':'3d','Websites':'web'}[name] || 'other');
  const header = document.querySelector('.pixel-header');
  window.addEventListener('scroll', () => header?.classList.toggle('is-scrolled', scrollY > 15), { passive: true });
  const escape = value => String(value).replace(/[&<>"']/g, character => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[character]));
  let category = 'All work';
  let collection = '';
  let previewMode = 'still';
  let toastTimer;
  const cards = new Map();
  const headings = new Map();

  categories.forEach((name, index) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'template-filter'; button.dataset.category = name;
    button.setAttribute('aria-pressed', 'false');
    const count = name === 'All work' ? projects.length : projects.filter(project => project.category === name).length;
    button.innerHTML = `${labels[index]}<span>${String(count).padStart(2, '0')}</span>`;
    document.querySelector('#filters').append(button);
  });

  [{ id: '', name: 'Everything' }, ...collections].forEach(({ id, name, count, pages }) => {
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'template-filter'; button.dataset.collection = id;
    button.innerHTML = (pages ? `<img src="assets/previews/${escape(pages[0])}-480.webp" alt="" loading="lazy" width="40" height="26">` : '') + escape(name) + (count ? `<span>${String(count).padStart(2, '0')}</span>` : '');
    document.querySelector('#collections').append(button);
  });

  function collectionHeading({ id, name, text, count }) {
    if (!headings.has(id)) {
      const header = document.createElement('header');
      header.className = 'collection-heading'; header.dataset.heading = id;
      header.innerHTML = `<h2>${escape(name)}</h2><p>${escape(text)}</p><span>${count} pages</span>`;
      headings.set(id, header);
    }
    return headings.get(id);
  }

  function setPreviewMode(mode) {
    previewMode = mode;
    document.querySelectorAll('button[data-preview-mode]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.previewMode === mode)));
    document.documentElement.dataset.previewMode = mode;
    window.FramefolioPreviews?.setAutoplay(mode === 'live');
  }

  function readURL() {
    const parameters = new URLSearchParams(location.search);
    category = categories[Math.max(categorySlugs.indexOf(parameters.get('category')), 0)];
    collection = collections.find(item => item.id === parameters.get('collection'))?.id || '';
    search.value = parameters.get('q') || '';
    sort.value = ['az', 'za'].includes(parameters.get('sort')) ? parameters.get('sort') : 'curated';
  }

  function writeURL(push = false) {
    const url = new URL(location.href);
    category === 'All work' ? url.searchParams.delete('category') : url.searchParams.set('category', categorySlugs[categories.indexOf(category)]);
    collection ? url.searchParams.set('collection', collection) : url.searchParams.delete('collection');
    search.value.trim() ? url.searchParams.set('q', search.value.trim()) : url.searchParams.delete('q');
    sort.value === 'curated' ? url.searchParams.delete('sort') : url.searchParams.set('sort', sort.value);
    url.hash = '';
    if (url.href !== location.href) history[push ? 'pushState' : 'replaceState']({}, '', url);
  }

  const normalize = value => value.normalize('NFKD').toLowerCase()
    .replace(/\p{M}/gu, '').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  const index = new Map(projects.map(project => {
    const names = [project.slug, project.title, ...(project.searchTerms || [])].map(normalize);
    const caption = project.caption;
    const labels = categoryDefinitions.find(item => item.name === project.category);
    const text = normalize([...names, project.category, collections.find(item => item.id === project.collection)?.name || '', labels?.label, project.description,
      caption.tags, caption.text, ...project.tools].join(' '));
    return [project, { names, words: text.split(' ') }];
  }));

  function render() {
    const query = normalize(search.value);
    const terms = query.split(' ');
    const eligible = projects.filter(project => (category === 'All work' || project.category === category) && (!collection || project.collection === collection));
    const exact = query ? eligible.filter(project => index.get(project).names.includes(query)) : [];
    const slugQuery = search.value.trim().toLowerCase();
    const slugs = slugQuery.includes('-') ? eligible.filter(project => project.slug.includes(slugQuery)) : [];
    const results = exact.length ? exact : slugs.length ? slugs : eligible.filter(project =>
      terms.every(term => index.get(project).words.some(word => word.startsWith(term)))
    );
    if (sort.value === 'az') results.sort((a, b) => a.title.localeCompare(b.title));
    if (sort.value === 'za') results.sort((a, b) => b.title.localeCompare(a.title));
    document.querySelectorAll('[data-category]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.category === category)));
    document.querySelectorAll('[data-collection]').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.collection === collection)));
    document.querySelector('#result-count').textContent = `${String(results.length).padStart(2, '0')} ${results.length === 1 ? 'template' : 'templates'}${query ? ` matching “${search.value.trim()}”` : ''}`;
    document.querySelector('#reset-filters').hidden = category === 'All work' && !collection && !search.value && sort.value === 'curated';
    document.querySelector('#empty-state').hidden = results.length !== 0;
    const cardFor = project => {
      if (cards.has(project.slug)) return cards.get(project.slug);
      const article = document.createElement('article');
      const caption = project.caption;
      article.className = 'project-card'; article.id = project.slug; article.dataset.projectSlug = project.slug; article.dataset.testid = 'project-card';
      article.innerHTML = `<div class="live-preview" data-live-preview="${escape(project.destinationUrl)}" data-preview-title="${escape(project.title)}" data-preview-image="assets/previews/${escape(project.slug)}.webp" data-manual-only="${project.type === 'experience'}" data-scene="${project.tools.some(tool => ['Living painting', 'Layered scene', 'Ray tracing'].includes(tool))}" data-preview-width="1440" data-preview-height="900" data-preview-open="false"></div><div class="template-caption"><h2>${escape(project.title)}</h2><span class="template-kind" data-kind="${escape(kindOf(project.category))}">${escape(({hero:'Hero',template:'Template','3d':'3D',web:'Website'})[kindOf(project.category)] || project.category)}</span></div><p class="template-tags">${escape(caption.tags)}</p><div class="template-detail"><p>${escape(caption.text)}</p><div class="template-actions"><a class="template-open-link" href="${escape(project.destinationUrl)}" target="_blank" rel="noopener noreferrer" aria-label="Open ${escape(project.title)} in a new tab">Open ↗</a><button type="button" data-copy-project="${escape(project.slug)}" aria-label="Copy link to ${escape(project.title)}">Copy link</button></div></div>`;
      cards.set(project.slug, article);
      return article;
    };
    // The untouched gallery is split into collections; a picked collection keeps its heading.
    const grouped = !query && category === 'All work' && sort.value === 'curated';
    const ordered = grouped ? collections.flatMap(item => {
      const members = results.filter(project => project.collection === item.id);
      return members.length ? [collectionHeading(item), ...members.map(cardFor)] : [];
    }) : results.map(cardFor);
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

  // On narrow screens the collection row scrolls sideways; keep the chosen one visible.
  function revealCollection() {
    const row = document.querySelector('#collections');
    const chosen = row.querySelector('[aria-pressed=true]');
    if (chosen) row.scrollLeft = chosen.offsetLeft - row.offsetLeft - (row.clientWidth - chosen.offsetWidth) / 2;
  }

  // Keep the first result in view when filtering from deep in the grid.
  const toolbar = document.querySelector('.template-toolbar');
  function showResults() {
    render();
    revealCollection();
    if (toolbar.getBoundingClientRect().top <= 7) {
      window.scrollTo({ top: document.querySelector('.template-intro').getBoundingClientRect().bottom + scrollY, behavior: 'instant' });
    }
  }

  function reset(push = false) { category = 'All work'; collection = ''; search.value = ''; sort.value = 'curated'; writeURL(push); showResults(); }

  document.addEventListener('click', async event => {
    const filter = event.target.closest('[data-category]');
    if (filter) { category = filter.dataset.category; writeURL(true); showResults(); }
    const group = event.target.closest('button[data-collection]');
    if (group) { collection = group.dataset.collection; writeURL(true); showResults(); }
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
  window.addEventListener('popstate', () => { readURL(); render(); revealCollection(); });
  document.addEventListener('keydown', event => {
    if (document.querySelector("#gallery-viewer[open]")) return;
    const editing = document.activeElement.matches('input,textarea,select,[contenteditable="true"]');
    if (event.key === '/' && !editing && !event.ctrlKey && !event.metaKey && !event.altKey) { event.preventDefault(); search.focus(); }
    if (event.key === 'Escape' && document.activeElement === search) { search.value = ''; writeURL(); showResults(); search.blur(); }
  });
  readURL(); render();
  document.querySelector('.catalog-fallback')?.remove();
  revealCollection();
  if (location.hash) requestAnimationFrame(() => {
    let id;
    try { id = decodeURIComponent(location.hash.slice(1)); } catch { return; }
    document.getElementById(id)?.scrollIntoView();
  });
})();
