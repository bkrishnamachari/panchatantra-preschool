import {chromium} from 'playwright'
import {preview} from 'vite'
import assert from 'node:assert/strict'
const server=await preview({build:{outDir:process.env.BOOK_DIST||'dist'},preview:{host:'127.0.0.1',port:0}})
const browser=await chromium.launch({executablePath:process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH,args:['--enable-unsafe-swiftshader']})
try {
 const base='http://127.0.0.1:'+server.httpServer.address().port+'/'
 const page=await browser.newPage({hasTouch:true,viewport:{width:960,height:540}})
 const errors=[]
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(65000)
 await page.goto(base+'?canvas')
 await page.waitForFunction(()=>document.body.dataset.scene==='title')
 await page.waitForFunction(async()=> (await navigator.serviceWorker.ready).active?.state==='activated')
 await page.context().setOffline(true)
 await page.touchscreen.tap(442,483)
 await page.waitForURL('**/songbook.html')
 for(let i=0;i<9;i++){
   await page.locator('#play').tap()
   await page.waitForFunction(i=>{
     const a=document.querySelector('audio')
     return a.currentSrc.endsWith('book-'+i+'.mp3') && !a.paused && a.currentTime>.2 && a.duration>23
   },i)
   await page.locator('#play').tap()
   if(i<8)await page.locator('#next').tap()
 }
 console.log('Nine offline instrumental previews passed')
 await page.locator('a.return').tap()
 await page.waitForFunction(()=>document.body.dataset.scene==='title')
 await page.touchscreen.tap(442,398)
 await page.locator('input').waitFor({state:'visible'})
 await page.goto(base+'playtest.html')
 await page.locator('a[target="_blank"]').waitFor()
 await page.context().setOffline(false)
 await page.goto(base+'dashboard.html')
 assert.equal(await page.locator('article').count(),7)
 assert.deepEqual(errors,[])
 console.log('Return to play, checklist and dashboard passed')
}finally{await browser.close();await server.close()}
