import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { chromium, type Browser } from 'playwright'
import { preview } from 'vite'

const scenes = ['title', 'map', 'river', 'glade', 'hollow', 'finale'] as const
type Scene = typeof scenes[number]
type Boxes = Record<string, [number,number,number,number]>
const layouts = Object.fromEntries(scenes.map(scene => [
  scene, JSON.parse(readFileSync('src/data/scenes/' + scene + '.json', 'utf8'))
])) as Record<Scene, Boxes>
const directory = 'qa-screenshots'
const desktop = { width:1280, height:720 }
const ipad = { width:1024, height:768 }
const errors: string[] = []
mkdirSync(directory, { recursive: true })

async function verify(browser: Browser, url: string, touch: boolean, debug: boolean) {
  const viewport = touch ? ipad : desktop
  const name = (touch ? 'ipad' : 'desktop') + (debug ? '-debug' : '')
  const context = await browser.newContext({ viewport, hasTouch:touch, isMobile:touch, deviceScaleFactor:1 })
  const page = await context.newPage()
  page.setDefaultTimeout(70_000)
  page.on('pageerror', error => errors.push(name + ': ' + error.stack))
  page.on('console', message => {
    if (message.type() === 'error') errors.push(name + ': ' + message.text())
  })

  const canvas = page.locator('canvas').first()
  async function scene(id: Scene) {
    await page.waitForFunction(expected => document.body.dataset.scene === expected, id)
    await canvas.waitFor({ state:'visible' })
    await page.waitForTimeout(620)
    const rect = await canvas.boundingBox()
    assert(rect)
    assert(Math.abs(rect.width / rect.height - 16/9) < 0.01, 'Stage must scale uniformly')
    assert(rect.x >= -1 && rect.y >= -1 && rect.x + rect.width <= viewport.width + 1 &&
      rect.y + rect.height <= viewport.height + 1, 'Clipped stage in ' + name + ' ' + id)
    assert(Math.abs(rect.width - viewport.width) < 2, 'Unexpected stage width')
    console.log(name, id)
  }
  async function shoot(id: string) {
    await page.screenshot({ path: directory + '/' + name + '-' + id + '.png' })
  }
  async function hit(id: Scene, key: string) {
    const box = layouts[id][key]
    assert(box, 'Missing ' + id + '/' + key)
    const [x,y,w,h] = box
    assert(w >= 120 && h >= 120, 'Too small ' + id + '/' + key)
    const rect = await canvas.boundingBox()
    assert(rect)
    const left = rect.x + x * rect.width / 1920
    const top = rect.y + y * rect.height / 1080
    await page.evaluate(() => { delete document.body.dataset.lastHit })
    if (touch) await page.touchscreen.tap(left, top)
    else await page.mouse.click(left, top)
    const actual = await page.evaluate(() => document.body.dataset.lastHit)
    assert.equal(actual, key, id + '/' + key + ' received by ' + actual)
  }
  async function voice(key:string) {
    await page.waitForFunction(expected => document.body.dataset.voice === expected, key)
  }
  async function data() {
    return page.evaluate(() => JSON.parse(localStorage.getItem('champaka-v1')!).state)
  }
  try {
    await page.goto(url + '?' + (debug ? 'debug=true&' : '') + (process.env.QA_CANVAS ? 'canvas' : ''))
    await scene('title')
    if (!debug) {
      // Load all subsequent scenes, voices and music with the network disabled.
      await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active?.state === 'activated')
      await context.setOffline(true)
      await page.reload()
      await scene('title')
      await shoot('cover')
    }
    await hit('title','enter')
    const input = page.locator('input')
    await input.waitFor({ state:'visible' })
    if (debug) {
      for (const id of scenes) {
        if (id !== 'title') {
          const jump = page.getByRole('button',{ name:new RegExp('^'+id+'$', 'i') })
          if (touch) await jump.tap()
          else await jump.click()
          await scene(id)
        }
        await shoot(id)
        const ambient = ['butterfly','frog','flower'].find(key => layouts[id][key])
        assert(ambient)
        await hit(id,ambient)
        await page.waitForTimeout(250)
      }
      return
    }

    await page.setViewportSize({ width:768, height:1024 })
    await page.locator('#rotate').waitFor({ state:'visible' })
    await page.setViewportSize(ipad)
    await page.locator('#rotate').waitFor({ state:'hidden' })
    await input.fill('Asha')
    await input.blur()
    await shoot('title')
    await hit('title','start')
    await page.waitForTimeout(800)
    await hit('title','next')
    await scene('map')
    await shoot('map')
    assert.equal((await data()).playerName, 'Asha')

    await hit('map','river')
    await scene('river')
    await shoot('river')
    await hit('river','berry1')
    await voice('riverHint')
    for (const i of [0,2,4]) await hit('river','berry' + i)
    await voice('river2')
    await hit('river','berry0')
    await voice('threeHint')
    for (const i of [1,3,4]) await hit('river','berry' + i)
    await scene('map')
    assert.deepEqual((await data()).clues,['orange_fur'])
    await shoot('orange')

    await hit('map','glade')
    await scene('glade')
    await shoot('glade')
    await hit('glade','fan0')
    await voice('gladeHint')
    for (const key of ['pot0','fan0']) await hit('glade', key)
    await voice('glade2')
    for (const key of ['pot1','fan2']) await hit('glade', key)
    await voice('dance')
    await page.waitForTimeout(1150)
    await shoot('dance')
    await hit('glade','skip')
    await scene('map')
    assert.deepEqual((await data()).clues,['orange_fur','bold_stripes'])
    await shoot('stripes')

    await hit('map','hollow')
    await scene('hollow')
    await shoot('hollow')
    await hit('hollow','choice2')
    await voice('hollowHint')
    for (const [i,choice] of [1,0,2,1].entries()) {
      if (i) await voice('hollow' + (i+1))
      await hit('hollow','choice'+choice)
      await voice('verse'+(i+1))
    }
    await voice('poem')
    await shoot('poem')
    await scene('finale')
    assert.deepEqual((await data()).clues,['orange_fur','bold_stripes','loud_purr'])
    assert.deepEqual((await data()).completedGames,['river','glade','hollow'])
    await voice('farewell')
    await page.waitForTimeout(950)
    await shoot('finale')
    await hit('finale','again')
    await scene('title')
    assert.deepEqual((await data()).clues,[])
    assert.deepEqual((await data()).completedGames,[])
  } catch (error) {
    console.error(await page.evaluate(() => ({...document.body.dataset})).catch(() => 'Page unavailable'),errors)
    await shoot('failure').catch(() => {})
    throw error
  } finally {
    await context.close()
  }
}

async function main() {
  assert(existsSync('dist/index.html'), 'Run npm run build before npm run test:qa')
  const server = await preview({ preview:{ host:'127.0.0.1', port:0, open:false } })
  try {
    const address = server.httpServer.address()
    assert(address && typeof address !== 'string')
    const url = 'http://127.0.0.1:' + address.port + '/'
    const browser = await chromium.launch({
      executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
      args:['--enable-unsafe-swiftshader']
    })
    try {
      await verify(browser,url,false,true)
      await verify(browser,url,true,true)
      await verify(browser,url,true,false)
      assert.deepEqual(errors,[])
      console.log('Both debug tours and the offline touch playthrough passed.')
    } finally {
      await browser.close()
    }
  } finally {
    await server.close()
  }
}
main().catch(error => { console.error(error); process.exitCode=1 })
