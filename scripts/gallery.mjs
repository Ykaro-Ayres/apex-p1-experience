/** Capture real views for the README and social card after building the site. */
import { chromium } from 'playwright'
import { mkdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import { resolve } from 'node:path'

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  args: ['--enable-unsafe-swiftshader'],
})
try {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
    reducedMotion: 'reduce',
  })
  const errors = []
  page.on('pageerror', (e) => {
    errors.push(e.message)
    console.log('Page', e.message)
  })
  page.on('console', (m) => {
    if (m.type() === 'error') {
      errors.push(m.text())
      console.log('Console', m.text().slice(0, 150))
    }
  })
  await mkdir('docs/screens', { recursive: true })
  await page.goto(process.env.TEST_URL || pathToFileURL(resolve('APEX.html')).href)
  await page.waitForSelector('.starter')
  await page.evaluate(() => document.fonts.ready)
  const capture = async (name) => {
    await page.waitForTimeout(450)
    await page.screenshot({ path: 'docs/screens/' + name + '.jpg', quality: 91 })
    console.log(name)
  }
  await capture('ignition')
  await page.setViewportSize({ width: 390, height: 844 })
  await capture('mobile')
  await page.setViewportSize({ width: 1200, height: 730 })
  await page.waitForTimeout(250)
  await page.screenshot({
    path: 'public/images/share.jpg',
    clip: { x: 0, y: 0, width: 1200, height: 630 },
    quality: 93,
  })
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.locator('.quiet-entry').click()
  await page.waitForFunction(() => document.querySelector('video').currentTime > 1.7)
  await capture('film')
  for (const id of ['icon', 'studio', 'air', 'heart', 'hybrid', 'performance', 'legacy']) {
    await page.locator('header .menu-toggle').click()
    await page.locator('#menu a[href="#' + id + '"]').click()
    await page.locator('#' + id + ' h2').waitFor()
    if (['studio', 'air', 'heart', 'hybrid'].includes(id)) {
      await page.locator('#' + id + ' canvas').waitFor()
      await page.waitForTimeout(id === 'hybrid' ? 1300 : 3600)
    }
    await capture(id)
    if (id === 'studio' && (await page.locator('.cabin-launch').count())) {
      await page.locator('.cabin-launch').click()
      await page.locator('.cabin-photo img').evaluate((img) => img.decode())
      await capture('interior')
      await page.keyboard.press('ArrowRight')
      await page.locator('.cabin-photo img').evaluate((img) => img.decode())
      await capture('interior-panel')
      await page.keyboard.press('Escape')
    }
    if (id === 'heart') {
      await page.locator('.eng-explode').click()
      await page.waitForTimeout(1500)
      await capture('exploded')
    }
  }
  if (errors.length) throw Error(errors.join('\n'))
} finally {
  await browser.close()
}
