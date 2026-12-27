import { makeBand } from './Orchestra'
import { Graphics } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'
import { store, empty } from '../store/gameStore'

export default function FinaleScene(s:Stage) {
  const [dx,dy,dw]=s.box('deer')
  const [tx,ty,tw]=s.box('tiger')
  const [bx,by,bw]=s.box('baby')
  const [hx,hy]=s.box('hug')
  const deer=s.puppet('deer',dx,dy,dw)
  const mother=s.puppet('tiger',tx,ty,tw)
  const child=s.puppet('baby',bx,by,bw)
  const hug=gsap.timeline()
  hug.from(mother,{alpha:0,x:tx+390,duration:1.4,ease:'power2.out'})
    .to(child,{x:hx-115,y:hy-172,angle:-11,duration:0.58,ease:'power2.out'})
    .to(child,{x:hx,y:hy,angle:9,duration:0.53,ease:'power2.in'})
    .to(mother,{angle:-7,duration:0.7,ease:'sine.inOut'},1.89)
    .to(deer,{angle:6,duration:0.75,ease:'sine.inOut'},1.95)
  s.root.once('destroyed',()=>hug.kill())
  s.say('call',()=>{
    s.fx('good')
    for(let i=0;i<11;i++){
      const heart=s.root.addChild(new Graphics())
      heart.moveTo(0,18).bezierCurveTo(-8,8,-36,-10,-19,-23)
        .quadraticCurveTo(-6,-28,0,-16).quadraticCurveTo(6,-28,19,-23)
        .bezierCurveTo(36,-10,8,8,0,18).fill(i%2?'#f95f69':'#ffa943')
        .stroke({width:3,color:'#fff5dd'})
      heart.position.set(hx-32,hy-129)
      heart.alpha=0
      hug.to(heart,{alpha:1,duration:0.3},hug.time()+.15+i*0.22)
        .to(heart,{x:hx-220+34*i,y:hy-459,angle:i%2?25:-20,duration:2.1,ease:'sine.out'},hug.time()+.15+i*0.22)
        .to(heart,{alpha:0,duration:0.6},hug.time()+1.65+i*0.22)
    }
    s.say('thanks',()=>{
      s.say('farewell')
      let leaving=false
      s.button('again','Play Again',()=>{
        if(leaving) return
        leaving=true
        store.setState({...empty,playerName:''})
        s.go('title')
      })
      let openBand: (() => void) | undefined
      s.button('orchestra','Forest Orchestra',()=>{
        if(leaving) return
        openBand ??= makeBand(s)
        openBand()
      })
      s.button('back','Back to Map',()=>{
        if(leaving) return
        leaving=true
        s.go('map')
      })
    })
  })
}
