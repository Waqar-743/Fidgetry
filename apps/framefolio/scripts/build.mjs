import { writeCatalog } from '../../../scripts/catalog.mjs'
import { build } from 'esbuild'
import { spawnSync } from 'node:child_process'
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(fileURLToPath(new URL('../', import.meta.url)))
const output = path.join(root, 'dist')
const base = process.env.SITE_BASE || '/'
if (!/^\/(?:[A-Za-z0-9_-]+\/)*$/.test(base)) throw new Error('SITE_BASE must be / or a path such as /Fidgetry/')
if (path.dirname(output) !== root || path.basename(output) !== 'dist') throw new Error('Unexpected build output path')
rmSync(output, { recursive: true, force: true })
cpSync(path.join(root, 'site'), output, { recursive: true })

const manifest = JSON.parse(readFileSync(path.join(root, '../../projects/manifest.json'), 'utf8'))
writeCatalog(output, manifest)

await build({
  absWorkingDir: root,
  entryPoints: ['src/footer.tsx'],
  bundle: true,
  format: 'iife',
  target: ['es2020'],
  outfile: path.join(output, 'murmuration-footer.js'),
  minify: true,
  jsx: 'automatic',
  define: { 'process.env.NODE_ENV': '"production"' },
  legalComments: 'eof',
})

// Resolve the package through Node so hoisted workspace dependencies work too.
const require = createRequire(import.meta.url)
const cliPackagePath = require.resolve('@tailwindcss/cli/package.json')
const cliPackage = JSON.parse(readFileSync(cliPackagePath, 'utf8'))
const cliEntry = typeof cliPackage.bin === 'string' ? cliPackage.bin : cliPackage.bin.tailwindcss
const cli = path.resolve(path.dirname(cliPackagePath), cliEntry)
const result = spawnSync(process.execPath, [cli, '-i', 'src/styles/tailwind.css', '-o', 'dist/tailwind-utilities.css', '--minify'], { cwd: root, stdio: 'inherit' })
if (result.error) throw result.error
if (result.status !== 0) process.exit(result.status || 1)

// Keep authored archival files intact; host-specific metadata belongs to their original Site.
const originalHost = 'framefolio-atelier-1106.waqaruwaqar778.chatgpt.site'
const indexPath = path.join(output, 'index.html')
writeFileSync(indexPath, readFileSync(indexPath, 'utf8').replace(/<link\b[^>]*rel=["']canonical["'][^>]*>|<meta\b[^>]*property=["']og:image["'][^>]*>/gi, tag => tag.includes(originalHost) ? '' : tag))
const origin = base === '/Fidgetry/' ? 'https://waqar-743.github.io' : 'https://slow-play-xi.vercel.app'
const publicURL = new URL(base, origin)
const routes = ['', 'templates.html', ...manifest.projects.map(({ slug }) => 'projects/' + slug + '/')]
const entries = routes.map(route => '  <url><loc>' + new URL(route, publicURL).href + '</loc></url>')
writeFileSync(path.join(output, 'robots.txt'), 'User-agent: *\nAllow: /\n\nSitemap: ' + publicURL + 'sitemap.xml\n')
writeFileSync(path.join(output, 'sitemap.xml'), [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...entries, '</urlset>', '',
].join('\n'))

console.log('Built the Fidgetry homepage, interactive project collection, footer, and sample previews.')
