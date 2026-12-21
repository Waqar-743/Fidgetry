# Fidgetry — primary portfolio website

The primary website evolved from the original Framefolio design on the `framefolio`
branch at commit `a52748010cffeac6131e28fb914cc851cbfe06d5` of
[Waqar-743/Fidgetry](https://github.com/Waqar-743/Fidgetry/tree/a52748010cffeac6131e28fb914cc851cbfe06d5).
The original branch remains unchanged. Its authored `dist/` files live in `site/`,
alongside the React wordmark source, assets, original documentation, and configuration.
`README.original.md`, `package.original.json`, and `package-lock.original.json`
retain the original upstream documentation and dependency manifests.

## Collection

Run commands from the repository root. Use `npm ci`, then `npm run dev`. The homepage is at / and the full gallery is at /templates.html.

The build combines site templates with the root project manifest. Edit project entries in `projects/manifest.json` and the featured card markup in `apps/framefolio/scripts/card.html`. The generated files `collection.json` and `projects.js` live in the build output.

See the [root guide](../../README.md#maintaining-the-collection) for adding workspaces, capturing previews and validating routes.
