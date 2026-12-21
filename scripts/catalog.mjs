import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = fileURLToPath(new URL('../', import.meta.url))
const categories = { hero: 'Hero Sections', template: 'Templates', experience: '3D Experiences' }
const escape = text => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;')

export function catalogFrom(manifest) {
  const seen = new Set()
  const projects = manifest.projects.map(({ slug, title, description, thumbnail, type, tools, searchTerms, caption }) => {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || seen.has(slug)) throw new Error('Invalid or duplicate slug: ' + slug)
    seen.add(slug)
    if (!Object.hasOwn(categories, type) || ![title, description, thumbnail, caption?.text, caption?.tags].every(v => typeof v === 'string' && v.trim()) ||
        !Array.isArray(tools) || !tools.length) throw new Error('Incomplete gallery entry: ' + slug)
    const pkg = JSON.parse(readFileSync(path.join(root, 'projects', slug, 'package.json'), 'utf8'))
    if (pkg.name !== '@framefolio/' + slug || !pkg.scripts?.build) throw new Error('Invalid workspace: ' + slug)
    for (const suffix of ['', '-480', '-768']) {
      const poster = slug + suffix + '.webp'
      if (!existsSync(path.join(root, 'apps/framefolio/site/assets/previews', poster))) throw new Error('Missing poster: ' + poster)
    }
    return {
      slug, title, category: categories[type], description, thumbnail, type, tools,
      featured: true, concept: false, destinationUrl: 'projects/' + slug + '/', searchTerms, caption,
    }
  })
  return { title: 'Fidgetry', sampleCollection: false, projects }
}

export function writeCatalog(output, manifest) {
  const catalog = catalogFrom(manifest)
  writeFileSync(path.join(output, 'collection.json'), JSON.stringify(catalog, null, 2) + '\n')
  writeFileSync(path.join(output, 'projects.js'), 'window.FRAMEFOLIO_PROJECTS = ' + JSON.stringify(catalog.projects) + ';\n')
  const links = catalog.projects.map(({ title, destinationUrl }) =>
    '<li><a href="' + destinationUrl + '">' + escape(title) + '</a></li>')
  const templates = path.join(output, 'templates.html')
  writeFileSync(templates, readFileSync(templates, 'utf8').replace('<!-- project links -->', () => links.join('\n')))
}
