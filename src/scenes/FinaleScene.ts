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
  // A garland of familiar faces. Each friend answers a tap with a different bow.
  const cord=s.root.addChildAt(new Graphics(),s.root.getChildIndex(deer))
  cord.moveTo(0,185).bezierCurveTo(303,306,599,155,985,328)
    .stroke({width:13,color:'#6b421f'}).stroke({width:6,color:'#ffca58'})
  const guests=['monkey','elephant','peacock','owl'].map((id,i)=>{
    const key='greet'+id[0].toUpperCase()+id.slice(1)
    const [x,y,w]=s.box(key)
    const frame=s.root.addChild(new Graphics().circle(0,0,w*.49).fill('#fff1c1')
      .stroke({color:'#714022',width:9}).circle(0,0,w*.45)
      .stroke({color:['#eb805b','#50bdd7','#45aa75','#9372c4'][i],width:8}))
    frame.position.set(x,y)
    const face=frame.addChild(s.puppet(id,0,0,w*.86,false))
    const greet=()=>{
      gsap.fromTo(face,{angle:i%2?-17:17,y:-18-i*5},{angle:0,y:0,overwrite:true,duration:.65,ease:'bounce.out'})
    }
    s.hit(key,()=>{greet();s.fx(['boing','tap','good','chime'][i])})
    return greet
  })
  const hearts=Array.from({length:11},(_,i)=>{
    const heart=s.root.addChild(new Graphics())
    heart.moveTo(0,18).bezierCurveTo(-8,8,-36,-10,-19,-23)
      .quadraticCurveTo(-6,-28,0,-16).quadraticCurveTo(6,-28,19,-23)
      .bezierCurveTo(36,-10,8,8,0,18).fill(i%2?'#f95f69':'#ffa943')
      .stroke({width:3,color:'#fff5dd'})
    heart.alpha=0
    return heart
  })
  const cuddle=gsap.timeline({paused:true})
  cuddle.to(mother,{angle:-11,y:ty+20,duration:.48,yoyo:true,repeat:1,ease:'sine.inOut'},0)
    .to(child,{x:hx+35,y:hy-21,angle:15,duration:.48,yoyo:true,repeat:1,ease:'sine.inOut'},0)
  hearts.forEach((heart,i)=>{
    const delay=i*.1
    cuddle.fromTo(heart,{alpha:0,x:hx-32,y:hy-129},{alpha:1,duration:.2},delay)
      .to(heart,{x:hx-220+41*i,y:hy-409-i%3*47,angle:i%2?25:-20,duration:1.55,ease:'sine.out'},delay+.2)
      .to(heart,{alpha:0,duration:.55},delay+1.2)
  })
  const hug=gsap.timeline()
  // Amma calls from behind the trees. Munni perks up before she sees her.
  hug.to(child,{angle:-14,y:by-44,duration:.24,repeat:1,yoyo:true})
    .from(mother,{alpha:0,x:tx+390,duration:1.28,ease:'power2.out'},.47)
    .to(child,{x:hx-115,y:hy-172,angle:-11,duration:.58,ease:'power2.out'},1.42)
    .to(child,{x:hx,y:hy,angle:9,duration:.53,ease:'power2.in'})
    .to(mother,{angle:-7,duration:.42,ease:'sine.inOut'},2.13)
    .to(deer,{angle:6,duration:.48,ease:'sine.inOut'},1.95)
    .call(()=>cuddle.restart())
  guests.forEach((greet,i)=>hug.call(greet,[],2.7+i*.24))
  s.root.once('destroyed',()=>{hug.kill();cuddle.kill()})
  let leaving=false
  s.hit('together',()=>{
    if(leaving||hug.isActive()||cuddle.isActive())return
    cuddle.restart()
    s.fx('good')
  })
  s.hit('bow',()=>{
    if(leaving||hug.isActive())return
    gsap.fromTo(deer,{angle:-10,y:dy-43},{angle:6,y:dy,duration:.59,ease:'bounce.out',overwrite:true})
    guests.forEach((greet,i)=>s.after(i*.18,greet))
  })
  s.say('call',()=>{
    s.fx('good')
    s.say('thanks',()=>{
      s.say('farewell')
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
