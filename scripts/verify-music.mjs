// Run after npm run build. Debug jumps isolate each location from the travel score.
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'

const stops = ['river','courtyard','pond','glade','orchard','stream','hollow','canopy']
const boxes = id => JSON.parse(readFileSync('src/data/scenes/'+id+'.json','utf8'))
const server = await preview({preview:{host:'127.0.0.1',port:0}})
const browser = await chromium.launch({
  executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,
  args:['--enable-unsafe-swiftshader']
})
try {
  const page = await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true})
  page.setDefaultTimeout(65000)
  const errors = []
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})

  // Trace Howler's XHR -> decoded buffer -> real Web Audio start. A precache
  // request alone should never count as hearing the location's music.
  await page.addInitScript(()=>{
    const names = new WeakMap()
    const {open} = XMLHttpRequest.prototype
    XMLHttpRequest.prototype.open = function(...args){
      const key = String(args[1]).match(/\/music\/([^/]+)\.mp3/)?.[1]
      if(key)this.addEventListener('load',()=>names.set(this.response,key),{once:true})
      return open.apply(this,args)
    }
    const decode = BaseAudioContext.prototype.decodeAudioData
    BaseAudioContext.prototype.decodeAudioData = function(bytes,...args){
      const decoded = decode.call(this,bytes,...args)
      const key = names.get(bytes)
      if(key)decoded.then(buffer=>names.set(buffer,key),()=>{})
      return decoded
    }
    const {start} = AudioBufferSourceNode.prototype
    window.scoreStarts = []
    AudioBufferSourceNode.prototype.start = function(...args){
      const key = names.get(this.buffer)
      const result = start.apply(this,args)
      if(key)window.scoreStarts.push(key)
      return result
    }
  })
  const scene = id=>page.waitForFunction(id=>document.body.dataset.scene===id,id)
  const tap = ([x,y])=>page.touchscreen.tap(x*1024/1920,96+y*1024/1920)
  const jump = async id=>{
    await page.getByRole('button',{name:new RegExp('^'+id+'$','i')}).tap()
    await scene(id)
  }
  const music = (key,mode)=>page.waitForFunction(([key,mode])=>{
    const d=document.body.dataset
    return d.music===key && d.musicMode===mode && window.scoreStarts.at(-1)===key
  },[key,mode])

  await page.goto('http://127.0.0.1:'+server.httpServer.address().port+'/?debug=true'+(process.env.QA_CANVAS?'&canvas':''))
  await scene('title')
  await page.waitForFunction(async()=> (await navigator.serviceWorker.ready).active?.state==='activated')
  await page.context().setOffline(true)
  await tap(boxes('title').enter)
  await page.locator('input').waitFor({state:'visible'})
  await jump('map')
  await music('forest','normal')
  for(const id of [...stops].reverse()){
    await jump(id)
    const key='book-'+(stops.indexOf(id)+1)
    await music(key,'play')
    console.log(id,key,'started offline')
  }
  const river=boxes('river')
  for(const n of [2,3]){
    await page.waitForFunction(n=>document.body.dataset.voice==='river'+(n-1),n)
    const counts=await page.evaluate(()=>JSON.parse(document.body.dataset.bunches))
    for(const [i,count] of counts.entries())if(count===n)await tap(river['berry'+i])
  }
  await page.evaluate(()=>{window.scoreStarts.length=0})
  for(let n=1;n<=3;n++){
    await page.waitForFunction(()=>document.body.dataset.target?.startsWith('sequence3_'))
    await tap(river[await page.evaluate(()=>document.body.dataset.target)])
    await page.waitForFunction(n=>document.body.dataset.voice==='name'+n,n)
  }
  await music('book-1','clue')
  await music('back-river','normal')
  await scene('map')
  await music('forest','normal')
  assert.deepEqual(errors,[])
  console.log('River clue, return trip and map music passed')
} finally {
  await browser.close()
  await server.close()
}
