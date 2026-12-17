import { existsSync } from 'node:fs'
import { test as base, expect, type Page } from '@playwright/test'

const model = existsSync('public/local/p1.glb') ? 'glb' : 'study'
const gallery = existsSync('public/local/cabin.jpg') && existsSync('public/local/cluster.webp')
const test = base.extend<{ checked: Page }>({
  checked: async ({ page }, runCase) => {
    const errors: string[] = []
    page.on('pageerror', (err) => errors.push(err.message))
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text().slice(0, 350))
    })
    page.on('response', (res) => {
      if (res.status() >= 400) errors.push(res.status() + ' ' + res.url())
    })
    await page.goto('./')
    await runCase(page)
    expect(errors).toEqual([])
  },
})
async function chapter(page: Page, id: string) {
  await page.locator('header .menu-toggle').click()
  await page.locator('#menu a[href="#' + id + '"]').click()
  await expect(page.locator('#menu')).toBeHidden()
  const section = page.locator('#' + id)
  await expect(section.locator('h2')).toBeInViewport()
  await expect
    .poll(() => section.evaluate((el) => Math.abs(el.getBoundingClientRect().top)))
    .toBeLessThan(3)
  return section
}

test('ignition, ambient loop, pause and sound preference', async ({ checked: page }) => {
  const video = page.locator('video')
  await expect(page).toHaveTitle(/APEX/)
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(video).toHaveJSProperty('paused', true)
  await page.locator('.starter').click()
  await expect
    .poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime))
    .toBeGreaterThan(0.3)
  await expect(video).toHaveJSProperty('muted', false)
  await expect(video).toHaveJSProperty('videoWidth', 1920)
  await expect(video).toHaveJSProperty('videoHeight', 1080)
  await page.getByTestId('sound').click()
  await expect(video).toHaveJSProperty('muted', true)
  // Seek only within the source to exercise the transition without a long wait.
  await video.evaluate((v: HTMLVideoElement) => {
    v.currentTime = 9.8
  })
  await expect
    .poll(() =>
      video.evaluate(
        (v: HTMLVideoElement) => v.currentTime >= 7.87 && v.currentTime < 9.6 && !v.paused,
      ),
    )
    .toBe(true)
  await page.getByRole('button', { name: 'Pause', exact: true }).first().click()
  await expect(video).toHaveJSProperty('paused', true)
  await page.getByRole('button', { name: 'Replay ignition' }).click()
  await expect(video).toHaveJSProperty('paused', false)
  await page.reload()
  await expect(page.locator('.quiet-entry')).toContainText('Enter with sound')
  await page.locator('.starter').click()
  await expect(video).toHaveJSProperty('muted', true)
})
test('silent entry, reduced motion, language persistence, chapters and timeline', async ({
  checked: page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.locator('header button[lang="pt-BR"]').click()
  await page.reload()
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await page.getByText('Entrar sem áudio').click()
  await expect(page.locator('video')).toHaveJSProperty('muted', true)
  await page.locator('.scroll-cue').click()
  await expect(page.locator('#icon h2')).toBeInViewport()
  await expect(page.locator('video')).toHaveJSProperty('paused', true)
  await chapter(page, 'legacy')
await page.getByRole('button', { name: '2015', exact: true }).click()
  await expect(page.locator('.legacy-story h3')).toContainText('375')
  await page.getByRole('button', { name: 'Créditos e fontes' }).click()
  await expect(page.locator('.credits')).toBeVisible()
  await page.keyboard.press('Escape')
  await page.locator('.return').click()
  await expect(page.locator('.starter')).toBeInViewport()
})
test('real WebGL model, paint and orbit, restoration and airflow', async ({ checked: page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const studio = await chapter(page, 'studio')
  const car = studio.locator('.p1-studio')
  await expect(studio.locator('canvas')).toBeVisible()
  await expect(car).toHaveAttribute('data-renderer', 'webgl')
  await expect(car).toHaveAttribute('data-model', model)
  await studio.getByLabel('Racing Blue').click()
  await expect(car).toHaveAttribute('data-paint', 'Racing Blue')
  await studio.getByRole('button', { name: 'Doors' }).click()
  await expect(car).toHaveAttribute('data-doors', 'true')
  await studio.getByRole('button', { name: 'Rear wing' }).click()
  await expect(car).toHaveAttribute('data-wing', 'true')
  await studio.getByLabel('Next view').click()
  await expect(car).toHaveAttribute('data-view', 'top')
  await studio.getByLabel('Zoom in').click()
  await expect(car).toHaveAttribute('data-view', 'manual')
  await studio.getByLabel('Reset view').click()
  await expect(car).toHaveAttribute('data-view', 'front')
  const air = await chapter(page, 'air')
  await expect(air.locator('canvas')).toBeVisible()
  await expect(air.locator('.p1-studio')).toHaveAttribute('data-model', model)
  await air.getByRole('slider').press('End')
  await expect(air.getByRole('slider')).toHaveValue('350')
  await air.getByRole('button', { name: 'Airflow', exact: true }).click()
  await expect(air.getByRole('button', { name: 'Airflow', exact: true })).toHaveAttribute(
    'aria-pressed',
    'false',
  )
  await air.getByRole('button', { name: 'Diffuser', exact: true }).click()
  await expect(air.locator('.p1-caption')).toBeVisible()
})
test('engine disassembly, search, isolation, reassembly and motion', async ({ checked: page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const engine = await chapter(page, 'heart')
  await expect(engine.locator('canvas')).toBeVisible()
  const slider = engine.getByRole('slider', { name: 'Disassembly' })
  await engine.locator('.eng-explode').click()
  await expect(slider).toHaveValue('100')
  await engine.locator('.eng-list').click()
  await engine.getByLabel('Find a part').fill('piston')
  await engine.locator('.eng-results button').first().click()
  await expect(engine.locator('.eng-inspector h3')).toContainText('Piston')
  await engine.locator('.eng-isolate').click()
  await expect(engine.locator('.eng-isolate')).toHaveText(/Show all/i)
  await engine.getByLabel('Next part').click()
  await engine.getByLabel('Reset view').click()
  await engine.locator('.eng-explode').click()
  await expect(slider).toHaveValue('0')
  await slider.press('ArrowRight')
  await expect(slider).toHaveValue('1')
  await engine.locator('.eng-motion button').click()
  await expect(slider).toHaveValue('0')
  await expect(engine.locator('.eng-motion button')).toHaveAttribute('aria-pressed', 'true')
})
test('hybrid electric mode and performance drive by keyboard', async ({ checked: page }) => {
  const hybrid = await chapter(page, 'hybrid')
  await hybrid.getByRole('radio', { name: /E-mode/ }).click()
  await expect(hybrid.locator('.hyb-metric strong')).toContainText('179')
  await chapter(page, 'performance')
  await expect(page.getByTestId('lab-start')).toBeInViewport({ ratio: 1 })
  await page.getByTestId('lab-start').click()
  await page.getByTestId('lab-throttle').focus()
  await page.keyboard.down('ArrowUp')
  await expect
    .poll(async () => Number(await page.getByTestId('lab-speed').textContent()))
    .toBeGreaterThan(100)
  await page.keyboard.up('ArrowUp')
  await expect(page.getByTestId('lab-0-100')).toHaveText(/\d\.\d/)
  await page.getByTestId('lab-reset').click()
  await expect(page.getByTestId('lab-speed')).toHaveText('0')
})

async function disableWebGL(page: Page) {
  await page.addInitScript(() => {
    const get = HTMLCanvasElement.prototype.getContext
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
      value: function (context: string, ...args: unknown[]) {
        return context.includes('webgl') ? null : Reflect.apply(get, this, [context, ...args])
      },
    })
  })
  await page.reload()
}
test('interior photos in Portuguese, zoom, keyboard and focus restoration without WebGL', async ({
  checked: page,
}) => {
  test.skip(!gallery, 'Private photos absent')
  await disableWebGL(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 375, height: 812 })
  await page.locator('header button[lang="pt-BR"]').click()
  const studio = await chapter(page, 'studio')
  const open = studio.getByRole('button', { name: 'Fotos do interior' })
  await open.click()
  const dialog = page.getByRole('dialog', { name: 'Fotos do interior' })
  const image = dialog.locator('.cabin-photo img')
  await expect(image).toHaveJSProperty('naturalWidth', 1280)
  await expect(image).toHaveJSProperty('naturalHeight', 960)
  await page.keyboard.press('ArrowRight')
  await expect(image).toHaveJSProperty('naturalWidth', 1784)
  await expect(image).toHaveJSProperty('naturalHeight', 1004)
  await dialog.getByRole('button', { name: 'Ampliar foto' }).click()
  await expect(dialog.locator('.enlarged')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(dialog).toBeVisible()
  await expect(dialog.locator('.enlarged')).toHaveCount(0)
  await dialog.getByRole('button', { name: 'Foto anterior' }).click()
  await expect(image).toHaveJSProperty('naturalWidth', 1280)
  await page.keyboard.press('Escape')
  await expect(dialog).toBeHidden()
  await expect(open).toBeFocused()
})

test('damaged GLB activates the 3D study', async ({ checked: page }) => {
  test.skip(model !== 'glb', 'Private model absent')
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.setViewportSize({ width: 390, height: 844 })
  await page.route('**/local/p1.glb', (route) =>
    route.fulfill({ body: 'invalid geometry', contentType: 'model/gltf-binary' }),
  )
  const studio = await chapter(page, 'studio')
  await expect(studio.locator('.p1-studio')).toHaveAttribute('data-model', 'study')
  await expect(studio.locator('canvas')).toBeVisible()
  await studio.getByLabel('Carbon Fiber').click()
  await expect(studio.locator('.p1-studio')).toHaveAttribute('data-paint', 'Carbon Fiber')
})

test('no WebGL preserves interactive diagrams and part exploration', async ({ checked: page }) => {
  await disableWebGL(page)
  await page.emulateMedia({ reducedMotion: 'reduce' })
  const studio = await chapter(page, 'studio')
  await expect(studio.locator('.p1-studio')).toHaveAttribute('data-renderer', 'svg')
  await studio.getByLabel('Arctic White').click()
  await expect(studio.locator('.p1-studio')).toHaveAttribute('data-paint', 'Arctic White')
  const engine = await chapter(page, 'heart')
  await expect(engine.locator('.eng-art svg')).toBeVisible()
  await engine.locator('.eng-explode').click()
  await expect(engine.locator('.eng-range input')).toHaveValue('100')
  await engine.locator('.eng-explode').click()
  await expect(engine.locator('.eng-range input')).toHaveValue('0')
  await engine.locator('.eng-list').click()
  await engine.locator('.eng-results button').first().click()
  await expect(engine.locator('.eng-inspector')).toBeVisible()
})
for (const [width, height] of [
  [320, 568],
  [375, 812],
  [390, 844],
  [768, 1024],
  [1024, 768],
  [1440, 900],
  [1920, 1080],
  [2560, 1440],
]) {
  test('responsive, both locales at ' + width, async ({ checked: page }) => {
    await page.setViewportSize({ width, height })
    await page.emulateMedia({ reducedMotion: 'reduce' })
    await disableWebGL(page)
    await expect(page.locator('.starter')).toBeInViewport()
    const overflow = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth)
    expect(await overflow()).toBe(0)
    await page.locator('.quiet-entry').click()
    for (const id of ['icon', 'studio', 'air', 'heart', 'hybrid', 'performance', 'legacy']) {
      await page.locator('#' + id).evaluate((el) => el.scrollIntoView({ block: 'start' }))
      await expect(page.locator('#' + id + ' h2')).toBeVisible()
      expect(await overflow(), id).toBe(0)
    }
    await page.locator('header button[lang="pt-BR"]').click()
    await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
    expect(await overflow(), 'PT-BR').toBe(0)
  })
}
