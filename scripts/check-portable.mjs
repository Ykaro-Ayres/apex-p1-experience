import { chromium } from 'playwright'
import { readFile } from 'node:fs/promises'
import assert from 'node:assert/strict'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 844 },
    hasTouch: true,
    isMobile: true,
    reducedMotion: 'reduce',
    offline: true,
  })
  const failures = []
  page.on('pageerror', (err) => {
    console.log(err.stack?.slice(0, 650))
    failures.push(err.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      console.log(m.text().slice(0, 500))
      failures.push(m.text().slice(0, 150))
    }
  })
  page.on('request', (r) => {
    if (/^https?:/.test(r.url())) failures.push(r.url())
  })
  page.setDefaultTimeout(65000)
  await page.setContent(await readFile(process.argv[2] || 'APEX.html', 'utf8'))
  assert.deepEqual(failures, [])
  await page.locator('.quiet-entry').tap()
  await page.waitForFunction(() => document.querySelector('video').currentTime > 0.7)
  assert.deepEqual(
    await page.locator('video').evaluate((v) => [v.videoWidth, v.videoHeight]),
    [1920, 1080],
  )
  for (const id of ['icon', 'studio', 'legacy']) {
    console.log('Chapter', id)
    assert.deepEqual(failures, [])
    await page.locator('header .menu-toggle').tap()
    await page.locator('#menu a[href="#' + id + '"]').tap()
    await page.locator('#' + id + ' h2').waitFor()
    if (id === 'studio') {
      await page.locator('#studio canvas').waitFor()
      const paths = await page.evaluate(() => Object.keys(window.apexMedia))
      if (paths.includes('local/p1.glb')) {
        await page.locator('#studio [data-model=glb]').waitFor()
        console.log('Loaded embedded GLB')
      }
      await page.locator('#studio').getByLabel('Racing Blue').tap()
      await page.waitForFunction(
        () => document.querySelector('.p1-studio')?.dataset.paint === 'Racing Blue',
      )
      await page.waitForTimeout(2000)
      if (process.env.APEX_MOBILE_CAPTURE)
        await page.screenshot({ path: process.env.APEX_MOBILE_CAPTURE })
      if (paths.includes('local/cabin.jpg')) {
        await page.getByRole('button', { name: 'Interior photos' }).tap()
        const photo = page.locator('.cabin-photo img')
        await page.waitForFunction(
          () => document.querySelector('.cabin-photo img')?.naturalWidth === 1280,
        )
        await page.getByRole('button', { name: 'Next photo' }).tap()
        await page.waitForFunction(
          () => document.querySelector('.cabin-photo img')?.naturalWidth === 1784,
        )
        assert.equal(await photo.evaluate((img) => img.naturalHeight), 1004)
        await page.getByRole('button', { name: 'Close gallery' }).tap()
        console.log('Both interior photos decoded offline')
      }
    }
  }
  await page.getByRole('button', { name: '2015' }).tap()
  await page.waitForFunction(() => document.querySelector('#legacy img').naturalWidth === 2000)
  assert.equal(await page.evaluate(() => document.documentElement.scrollWidth), 390)
  assert.deepEqual(failures, [])
  console.log(
    'PASS · Offline HTML, 390 px, touch, 1080p video, WebGL, paint, timeline, zero network requests',
  )
} finally {
  await browser.close()
}
