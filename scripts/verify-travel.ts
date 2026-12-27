/** Focused supplement to the full offline story. Run after npm run build. */
import assert from 'node:assert/strict'
import { mkdirSync, readFileSync } from 'node:fs'
import { chromium } from 'playwright'
import { preview } from 'vite'
import tracks from '../src/data/travel.json'

const read=(name:string):Record<string,number[]>=>JSON.parse(readFileSync('src/data/scenes/'+name+'.json','utf8'))
const signs=read('map')
const ids=['river','courtyard','pond','glade','orchard','stream','hollow','canopy']
for(const id of ids)for(const prefix of ['trip-','back-']){
  const key=(prefix+id) as keyof typeof tracks
  const track=tracks[key]
  assert.equal(track.cues.length,2)
  if(prefix==='trip-'){
    assert(track.cues[0].start>=8.5)
    assert.deepEqual(track.cues.map(c=>c.speaker),['baby','deer'])
  }
  assert(readFileSync('dist/assets/audio/music/'+key+'.mp3').length>10000)
  let cursor=0
  for(const cue of track.cues){
    assert(cue.text && cue.start>=cursor && cue.end>cue.start && cue.end<=track.duration)
    cursor=cue.end
  }
}
const server=await preview({preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH})
try{
  const addr=server.httpServer.address()
  assert(addr&&typeof addr!=='string')
  const page=await browser.newPage({viewport:{width:1024,height:768},isMobile:true,hasTouch:true})
  const errors:string[]=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
  page.setDefaultTimeout(60000)
  const wait=async(key:string,value:string)=>{
    await page.waitForFunction(([k,v])=>document.body.dataset[k]===v,[key,value])
  }
  const tap=async([x,y]:number[])=>page.touchscreen.tap(x*1024/1920,96+y*1024/1920)
  const saved={version:2,state:{completedGames:['river'],clues:['swishing_tail'],playerName:'Maya'}}
  await page.addInitScript(data=>localStorage.setItem('champaka-v1',JSON.stringify(data)),saved)
  await page.goto('http://127.0.0.1:'+addr.port+'/?canvas')
  await wait('scene','title')
  for(const id of ['enter','start','next']){
    await tap(read('title')[id]); await page.waitForTimeout(360)
  }
  mkdirSync('qa-screenshots',{recursive:true})
  for(const id of ids){
    await wait('scene','map')
    await tap(signs[id])
    await wait('journey','trip-'+id)
    await page.waitForTimeout(500)
    assert.equal(await page.evaluate(()=>document.body.dataset.speaker),'')
    if(id==='river'){
      await page.setViewportSize({width:768,height:1024})
      await page.locator('#rotate').waitFor({state:'visible'})
      await page.waitForTimeout(900)
      await page.setViewportSize({width:1024,height:768})
      await page.locator('#rotate').waitFor({state:'hidden'})
    }
    if(id==='courtyard'){
      await tap(read('ui').mute)
      await tap(read('ui').mute)
    }
    await wait('speaker','baby')
    await page.waitForTimeout(id==='stream'?2200:960)
    await page.screenshot({path:'qa-screenshots/walk-'+id+'.png'})
    if(id!=='stream')await tap(read('journey').skip)
    await wait('scene',id)
    await wait('music','book-'+(ids.indexOf(id)+1))
    await wait('musicMode','play')
    await tap(read('ui').home)
    await wait('journey','back-'+id)
    assert.equal(await page.evaluate(()=>document.body.dataset.speaker),'')
    if(id!=='pond')await tap(read('journey').skip)
    await wait('scene','map')
    assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem('champaka-v1')!).state),saved.state)
    console.log(id,'arrival and early return passed')
  }
  assert.deepEqual(errors,[])
}finally{
  await browser.close()
  await server.close()
}
