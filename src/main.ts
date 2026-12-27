import '@fontsource/baloo-2/latin-800.css'
import './style.css'
import {Application} from 'pixi.js'
import {gsap} from 'gsap'
import {audio} from './engine/AudioManager'
import {SceneManager} from './engine/SceneManager'
import {debug} from './engine/HotspotLayer'
async function main(){
 const app=new Application()
 await Promise.all([app.init({width:1920,height:1080,background:'#fdf6e3',resolution:Math.min(1,Math.max(.5,innerWidth*devicePixelRatio/1920)),antialias:false,preference:new URLSearchParams(location.search).has('canvas')?'canvas':'webgl'}),document.fonts.load('800 60px "Baloo 2"')])
 const section=document.querySelector('section')!,frame=document.querySelector('main')!
 section.prepend(app.canvas)
 const manager=new SceneManager(app)
 function resize(){
  const scale=Math.min(frame.clientWidth/1920,frame.clientHeight/1080)
  section.style.width=1920*scale+'px';section.style.height=1080*scale+'px'
  const portrait=innerHeight>innerWidth
  document.getElementById('rotate')!.hidden=!portrait
  if(portrait||document.hidden){audio.pause();gsap.globalTimeline.pause()}
  else {gsap.globalTimeline.resume();audio.resume()}
 }
 new ResizeObserver(resize).observe(frame)
 window.addEventListener('resize',resize)
 document.addEventListener('visibilitychange',resize);resize()
 for(const event of ['contextmenu','gesturestart','gesturechange','dblclick'])document.addEventListener(event,e=>e.preventDefault(),{passive:false})
 if(debug)manager.toolbar()
 await manager.go('title')
 document.querySelector('aside')!.remove()
}
main().catch(e=>{document.querySelector('aside div')!.textContent='Please reload to enter the forest.';console.error(e)})
