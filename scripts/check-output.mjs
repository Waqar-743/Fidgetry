import assert from 'node:assert/strict'
import { existsSync, readFileSync, readdirSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import path from 'node:path'
import { catalogFrom } from './catalog.mjs'

const root = fileURLToPath(new URL('../', import.meta.url))
const read = name => readFileSync(path.join(root, name), 'utf8')
const manifest = JSON.parse(read('projects/manifest.json'))
const { projects } = JSON.parse(read('dist/collection.json'))
const slugs = projects.map(p => p.slug)
const workspaces = readdirSync(path.join(root, 'projects')).filter(name =>
  existsSync(path.join(root, 'projects', name, 'package.json')))
assert.deepEqual([...slugs].sort(), workspaces.sort(), 'Workspace and gallery slugs differ')
assert.throws(() => catalogFrom({ ...manifest, projects: [manifest.projects[0], manifest.projects[0]] }), /duplicate/)
assert.throws(() => catalogFrom({ ...manifest, projects: [{ ...manifest.projects[0], collection: 'nowhere' }] }), /Unknown collection/)
assert.throws(() => catalogFrom({ projects: [{ slug: '../bad' }] }), /Invalid/)
assert.throws(() => catalogFrom({ ...manifest, projects: [] }), /Empty collection/)
const firstCollection = manifest.collections[0]
assert.throws(() => catalogFrom({ ...manifest, collections: [...manifest.collections, firstCollection] }), /Duplicate collection id/)
assert.throws(() => catalogFrom({ ...manifest, collections: [{ ...firstCollection, id: 'cars&sort=az' }] }), /Invalid collection id/)
const home = read('dist/index.html')
const gallery = read('dist/templates.html')
assert.doesNotMatch(home + gallery, /{{\w+}}/)
for (const { id } of manifest.collections) {
  assert.ok(projects.some(p => p.collection === id), 'Empty collection ' + id)
  assert.ok(home.includes('templates.html?collection=' + id), 'Missing homepage link for ' + id)
}
assert.equal((home.match(/class="fx-card"/g) || []).length, manifest.homepage.featured.length)
const base = process.env.SITE_BASE || '/'
const host = base === '/Fidgetry/' ? 'https://waqar-743.github.io' : 'https://slow-play-xi.vercel.app'
const urls = [...read('dist/sitemap.xml').matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1])
assert.deepEqual(urls, ['', 'templates.html', ...slugs.map(slug => 'projects/' + slug + '/')].map(route => host + base + route))
assert.ok(read('dist/robots.txt').includes('Sitemap: ' + host + base + 'sitemap.xml'))
for (const { slug, destinationUrl, thumbnail } of projects) {
  assert.equal(destinationUrl, 'projects/' + slug + '/')
  assert.ok(gallery.includes('href="' + destinationUrl + '"'), 'Missing fallback link for ' + slug)
  const posters = ['', '-480', '-768'].map(suffix => 'assets/previews/' + slug + suffix + '.webp')
  for (const asset of [destinationUrl + 'index.html', thumbnail, ...posters]) {
    assert.ok(existsSync(path.join(root, 'dist', asset)), 'Missing output ' + asset)
  }
}
console.log('Verified ' + projects.length + ' project routes and ' + urls.length + ' sitemap entries for ' + base)
