import { readFileSync } from 'node:fs'
import { defineConfig } from '@playwright/test'
import shared from './playwright.config.mjs'

const manifest = JSON.parse(readFileSync(new URL('./projects/manifest.json', import.meta.url), 'utf8'))
const projects = manifest.projects
  .filter(project => project.tools.includes('Living painting'))
  .map(({ slug }) => ({
    name: slug,
    testDir: './projects/' + slug + '/tests',
    testMatch: 'hero.spec.mjs',
    use: { baseURL: new URL('projects/' + slug + '/', shared.use.baseURL).href },
  }))
if (!projects.length) throw new Error('No living painting suites found')

export default defineConfig({ ...shared, projects })
