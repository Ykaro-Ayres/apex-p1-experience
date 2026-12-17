import { mkdir, readFile, copyFile, readdir, writeFile } from 'node:fs/promises'
import { basename, join } from 'node:path'
import { loadEnv } from 'vite'
const environment = loadEnv('production', process.cwd(), 'VITE_')
await mkdir('dist/info', { recursive: true })
for (const file of [
  'ASSET_LICENSES.md',
  'TECHNICAL_SOURCES.md',
  'docs/PHOTOGRAPHS.md',
  'docs/ENGINE.md',
  'docs/VEHICLE.md',
  'docs/PERFORMANCE.md',
  'LICENSE',
]) {
  await copyFile(file, 'dist/info/' + basename(file))
}

const lock = JSON.parse(await readFile('package-lock.json', 'utf8'))
let notices = 'APEX · Runtime dependencies / Dependências de execução\n\n'
for (const [folder, item] of Object.entries(lock.packages)) {
  // The Meshopt decoder ships inside the Three.js add-ons. Its matching licence is
  // also present in the build-time encoder package.
  if (
    !folder ||
    (item.dev && folder !== 'node_modules/meshoptimizer') ||
    item.optional ||
    folder.includes('/@types/')
  )
    continue
  const name = folder.split('node_modules/').pop()
  const files = await readdir(folder)
  const file = files.find((f) => /^(licen[cs]e|copying)(\.(md|txt))?$/i.test(f))
  notices +=
    '\n' +
    name +
    ' ' +
    item.version +
    ' · ' +
    item.license +
    '\nhttps://www.npmjs.com/package/' +
    name +
    '/v/' +
    item.version +
    '\n'
  if (file) notices += (await readFile(join(folder, file), 'utf8')) + '\n'
}
await writeFile('dist/info/THIRD_PARTY.txt', notices)
const origin = environment.VITE_SITE_URL
let robots = 'User-agent: *\nAllow: /\n'
if (origin) {
  const url = new URL(origin.endsWith('/') ? origin : origin + '/')
  if (
    !['https:', 'http:'].includes(url.protocol) ||
    url.search ||
    url.hash ||
    url.username ||
    url.password
  )
    throw Error('Set VITE_SITE_URL to the final public base URL.')
  const html = await readFile('dist/index.html', 'utf8')
  await writeFile(
    'dist/index.html',
    html
      .replaceAll('content="./images/share.jpg"', 'content="' + url + 'images/share.jpg"')
      .replace(
        '</head>',
        '<link rel="canonical" href="' +
          url +
          '"><meta property="og:url" content="' +
          url +
          '"></head>',
      ),
  )
  await writeFile(
    'dist/sitemap.xml',
    '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>' +
      url.href.replaceAll('&', '&amp;') +
      '</loc></url></urlset>\n',
  )
  robots += 'Sitemap: ' + url + 'sitemap.xml\n'
}
await writeFile('dist/robots.txt', robots)
