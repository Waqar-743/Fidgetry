import { readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const categories = { hero: 'Hero Sections', template: 'Templates', experience: '3D Experiences' }
const slugPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export function catalogFrom(manifest) {
  const collectionIds = new Set()
  const collections = (manifest.collections ?? []).map(({ id, name, text }) => {
    if (![id, name, text].every(v => typeof v === 'string' && v.trim())) throw new Error('Incomplete collection: ' + id)
    if (!slugPattern.test(id)) throw new Error('Invalid collection id: ' + id)
    if (collectionIds.has(id)) throw new Error('Duplicate collection id: ' + id)
    collectionIds.add(id)
    const pages = manifest.projects.filter(project => project.collection === id).map(project => project.slug)
    return { id, name, text, count: pages.length, pages }
  })
  const seen = new Set()
  const projects = manifest.projects.map(({ slug, title, description, thumbnail, type, collection, tools, searchTerms, caption }) => {
    if (typeof slug !== 'string' || !slugPattern.test(slug) || seen.has(slug)) throw new Error('Invalid or duplicate slug: ' + slug)
    seen.add(slug)
    if (!Object.hasOwn(categories, type) || ![title, description, thumbnail, caption?.text, caption?.tags].every(v => typeof v === 'string' && v.trim()) ||
        !Array.isArray(tools) || !tools.length || !tools.every(value => typeof value === 'string') ||
        (searchTerms !== undefined && (!Array.isArray(searchTerms) || !searchTerms.every(term => typeof term === 'string')))) throw new Error('Incomplete gallery entry: ' + slug)
    if (!collectionIds.has(collection)) throw new Error('Unknown collection for ' + slug + ': ' + collection)
    const pkg = JSON.parse(readFileSync(path.join(root, 'projects', slug, 'package.json'), 'utf8'))
    if (pkg.name !== '@framefolio/' + slug || !pkg.scripts?.build) throw new Error('Invalid workspace: ' + slug)
    return {
      slug, title, category: categories[type], description, thumbnail, type, collection, tools,
      featured: true, concept: false, destinationUrl: 'projects/' + slug + '/', searchTerms, caption,
    }
  })
  for (const { id, pages } of collections) {
    if (!pages.length) throw new Error('Empty collection: ' + id)
  }
  return { title: 'Fidgetry', sampleCollection: false, collections, projects }
}

export function writeCatalog(output, manifest) {
  const catalog = catalogFrom(manifest)
  writeFileSync(path.join(output, 'collection.json'), JSON.stringify(catalog, null, 2) + '\n')
  writeFileSync(path.join(output, 'projects.js'), 'window.FRAMEFOLIO_PROJECTS = ' + JSON.stringify(catalog.projects) + ';\nwindow.FIDGETRY_COLLECTIONS = ' + JSON.stringify(catalog.collections) + ';\n')
  const links = catalog.projects.map(({ title, destinationUrl }) =>
    '<li><a href="' + destinationUrl + '">' + escape(title) + '</a></li>')
  const templates = path.join(output, 'templates.html')
  writeFileSync(templates, readFileSync(templates, 'utf8').replace('<!-- project links -->', () => links.join('\n')))
  const featured = manifest.homepage.featured
  if (new Set(featured).size !== featured.length) throw new Error('Duplicate featured project')
  const twoDigits = n => String(n).padStart(2, '0')
  const template = readFileSync(new URL('../apps/framefolio/scripts/card.html', import.meta.url), 'utf8').trim()
  const cards = featured.map((slug, i) => {
    const project = manifest.projects.find(item => item.slug === slug)
    if (!project?.home) throw new Error('Missing homepage data for ' + slug)
    const values = {
      ...project.home, slug, number: twoDigits(i + 1), kind: project.type === 'experience' ? '3d' : project.type,
      label: { hero: 'Hero', template: 'Template', experience: '3D' }[project.type],
    }
    return template.replace(/{{(\w+)}}/g, (_, key) => escape(values[key]))
  })
  const values = {
    total: catalog.projects.length, collections: catalog.collections.length,
    featured: twoDigits(featured.length),
  }
  const tile = readFileSync(new URL('../apps/framefolio/scripts/category.html', import.meta.url), 'utf8').trim()
  const collectionLinks = catalog.collections.map(({ id, name, count, pages }) => {
    const values = { id, name, count: count + ' pages', cover: pages[0], pages: pages.join(' ') }
    return tile.replace(/{{(\w+)}}/g, (_, key) => escape(values[key]))
  })
  for (const file of ['index.html', 'templates.html']) {
    const target = path.join(output, file)
    const html = readFileSync(target, 'utf8').replace(/{{(\w+)}}/g, (_, key) => {
      if (!Object.hasOwn(values, key)) throw new Error('Unknown catalog token ' + key)
      return values[key]
    })
    writeFileSync(target, html.replace('<!-- featured cards -->', () => cards.join('\n          '))
      .replace('<!-- collection links -->', () => collectionLinks.join('\n            ')))
  }
}
