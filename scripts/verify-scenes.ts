import assert from 'node:assert/strict'
import { existsSync, mkdirSync, readFileSync } from 'node:fs'
import { chromium, type Browser } from 'playwright'
import { preview } from 'vite'

const scenes = ['title', 'map', 'river', 'courtyard', 'pond', 'glade', 'orchard', 'stream', 'hollow', 'canopy', 'finale'] as const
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
  page.setDefaultTimeout(95_000)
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
    if(debug && touch)await page.addInitScript(()=>localStorage.setItem('champaka-v1',JSON.stringify({version:0,state:{playerName:'Tara',completedGames:['river','glade','hollow'],clues:['orange_fur','bold_stripes','loud_purr']}})))
    await page.goto(url + '?' + (debug ? 'debug=true&' : '') + (process.env.QA_CANVAS ? 'canvas' : ''))
    await scene('title')
    if(debug&&touch)assert.deepEqual((await data()).clues,['swishing_tail','padded_paws','pink_nose'])
    if (!debug) {
      // Load all subsequent scenes, voices and music with the network disabled.
      await page.waitForFunction(async () => (await navigator.serviceWorker.ready).active?.state === 'activated')
      await context.setOffline(true)
      await page.reload()
      await scene('title')
      await shoot('cover')
    }
    if (!debug) await page.evaluate(() => {
      const played:string[]=[]
      new MutationObserver(()=>{
        const trip=document.body.dataset.journey
        if(trip && played.at(-1)!==trip)played.push(trip)
        document.body.dataset.travelLog=JSON.stringify(played)
      }).observe(document.body,{attributes:true,attributeFilter:['data-journey']})
    })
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
        if (id==='river') {
          const row:number[]=await page.evaluate(()=>JSON.parse(document.body.dataset.bunches!))
          assert.deepEqual([...row].sort(),[1,2,2,2,3])
          assert.equal(row.join('')==='21232'||row.join('')==='23212',!touch)
          for(const key of ['monkeyPlay','monkeyPlay','crocPlay','countAlong']) await hit(id,key)
          await page.waitForTimeout(1050)
          await hit(id,'crocPlay')
          await page.waitForTimeout(680)
          await shoot('river-friends')
          const progress = await page.evaluate(()=>JSON.parse(localStorage.getItem('champaka-v1') ?? 'null')?.state.completedGames ?? [])
          assert.deepEqual(progress,touch?['river','glade','hollow']:[])
        }
        await shoot(id)
        const ambient = ['butterfly','frog','flower','wheel','mango','log','tail'].find(key => layouts[id][key])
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
    const difficulty=()=>page.evaluate(()=>localStorage.getItem('forest-level-v1'))
    for(const key of ['hard','easy','medium']){
      await hit('title',key)
      await voice(key)
      assert.equal(await difficulty(),key)
    }
    await input.fill('Asha')
    await input.blur()
    await shoot('title')
    await hit('title','start')
    await page.waitForTimeout(800)
    await hit('title','next')
    await scene('map')
    for(const key of ['hard','easy','medium']){
      await hit('map','difficulty')
      await voice(key)
      assert.equal(await difficulty(),key)
    }
    await shoot('map')
    assert.equal((await data()).playerName, 'Asha')

    async function completeTrail(id:'river'|'glade',prefix:string,steps:number){
      for(let i=0;i<steps;i++){
        await page.waitForFunction(p=>document.body.dataset.target?.startsWith(p),prefix)
        const target=await page.evaluate(()=>document.body.dataset.target!)
        if(!i){
          await shoot(prefix)
          const wrong=Object.keys(layouts[id]).find(k=>k!==target && k.startsWith(id==='river'?'sequence4_':'pattern') && /[0-2]$/.test(k) && !k.includes('Easy'))!
          await hit(id,wrong)
          await voice(prefix+'Hint')
        }
        await hit(id,target)
      }
    }
    async function ready() {
      await page.waitForFunction(()=>document.body.dataset.ready==='yes')
    }
    async function memory(id:'pond'|'canopy') {
      await hit('map',id)
      await scene(id)
      await shoot(id)
      for(let round=1;round<=3;round++){
        await page.waitForFunction(r=>document.body.dataset.round===String(r),round)
        await ready()
        const items:string[]=await page.evaluate(()=>JSON.parse(document.body.dataset.pairs!))
        assert.equal(items.length,[6,8,12][round-1])
        const values=new Set(items)
        assert.equal(values.size,items.length/2)
        if(round===1){
          await hit(id,'r1card0')
          await hit(id,'r1card'+items.findIndex(v=>v!==items[0]))
          await ready()
        }
        for(const value of values){
          await ready()
          const indices=items.flatMap((v,i)=>v===value?[i]:[])
          assert.equal(indices.length,2)
          for(const i of indices)await hit(id,'r'+round+'card'+i)
        }
      }
    }
    async function alphabet(id:'orchard'|'stream'){
      await hit('map',id)
      await scene(id)
      await shoot(id)
      for(let round=1;round<=3;round++){
        for(let j=0;j<(id==='orchard'?4:3);j++){
          await page.waitForFunction(prefix=>document.body.dataset.target?.startsWith(prefix),id==='orchard'?'stone':'elephant')
          const target=await page.evaluate(()=>document.body.dataset.target!)
          if(j===0 && round===3)await shoot(id+'-advanced')
          await hit(id,target)
        }
        if(id==='orchard'){
          await page.waitForFunction(()=>document.body.dataset.target==='singSkip')
          assert.equal(await page.evaluate(()=>document.body.dataset.music),'alphabet')
          if(round===1){
            await voice('letterB')
            await shoot('sing')
            await page.evaluate(()=>{
              const body=document.body
              const observer=new MutationObserver(changes=>{
                if(changes.some(c=>c.oldValue===body.dataset.alphabet)){
                  body.dataset.replayedLetter=body.dataset.alphabet
                  observer.disconnect()
                }
              })
              observer.observe(body,{attributes:true,attributeOldValue:true,attributeFilter:['data-alphabet']})
            })
            await hit('orchard','note')
            await page.waitForFunction(()=>!!document.body.dataset.replayedLetter)
          }
          await hit(id,'singSkip')
          await page.waitForFunction(()=>document.body.dataset.music==='book-5')
        }
      }
      await scene('map')
    }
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
    await completeTrail('river','sequence',4)
    await scene('map')
    assert.deepEqual((await data()).clues,['swishing_tail'])
    await shoot('tail')
    await hit('map','thought')
    await voice('clueRiver')

    await hit('map','courtyard')
    await scene('courtyard')
    await shoot('courtyard')
    for(const n of [3,4,6]){
      await page.waitForFunction(expected=>JSON.parse(document.body.dataset.sort||'[]').length===expected,n)
      const order:number[]=await page.evaluate(()=>JSON.parse(document.body.dataset.sort!))
      for(const [item,bin] of order.entries()){
        await ready()
        await hit('courtyard','c'+n+'item'+item)
        if(n===3&&item===0)await hit('courtyard','c3bin'+((bin+1)%3))
        await hit('courtyard','c'+n+'bin'+bin)
      }
    }
    await scene('map')
    await memory('pond')
    await scene('map')
    await hit('map','glade')
    await scene('glade')
    await shoot('glade')
    await hit('glade','fan0')
    await voice('gladeHint')
    for (const key of ['pot0','fan0']) await hit('glade', key)
    await voice('glade2')
    for (const key of ['pot1','fan2']) await hit('glade', key)
    await completeTrail('glade','pattern',2)
    await voice('dance')
    await page.waitForFunction(()=>document.body.dataset.music==='festival')
    await page.waitForFunction(() => document.body.dataset.verse === '0')
    await hit('glade','rhythm')
    assert.equal(await page.evaluate(() => document.body.dataset.echo),'clap')
    await shoot('dance')
    await hit('glade','skip')
    await page.waitForFunction(()=>document.body.dataset.music==='book-4'&&document.body.dataset.musicMode==='clue')
    await scene('map')
    assert.deepEqual((await data()).clues,['swishing_tail','orange_fur','bold_stripes','padded_paws'])
    await shoot('stripes')

    await alphabet('orchard')
    await alphabet('stream')
    await hit('map','hollow')
    await scene('hollow')
    await shoot('hollow')
    await hit('hollow','choice2')
    await voice('choicebee')
    await voice('hollowHint')
    for (const [i,choice] of [1,0,2,1].entries()) {
      if (i) await voice('hollow' + (i+1))
      await hit('hollow','choice'+choice)
      await voice('choice'+['bun','bee','shell','jar'][i])
      await voice('verse'+(i+1))
    }
    await voice('poem')
    await shoot('poem')
    await scene('map')
    await shoot('seven')
    await memory('canopy')
    await scene('finale')
    assert.deepEqual((await data()).clues,['swishing_tail','orange_fur','bold_stripes','padded_paws','round_ears','ticklish_whiskers','pink_nose','strong_legs_purr'])
    assert.deepEqual((await data()).completedGames,['river','courtyard','pond','glade','orchard','stream','hollow','canopy'])
    const trips=await page.evaluate(()=>JSON.parse(document.body.dataset.travelLog!))
    assert.deepEqual(trips,['river','courtyard','pond','glade','orchard','stream','hollow','canopy']
      .flatMap(id=>['trip-'+id,'back-'+id]))
    await voice('farewell')
    await page.waitForTimeout(950)
    await shoot('finale')
    await hit('finale','orchestra')
    await page.waitForTimeout(700)
    for (const part of ['drum','mallet','shake','bell','tempo']) {
      await hit('finale',part)
      await page.waitForTimeout(300)
    }
    await shoot('orchestra')
    await hit('finale','clear')
    await hit('finale','return')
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
