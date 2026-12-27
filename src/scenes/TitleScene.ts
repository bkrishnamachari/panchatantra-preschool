import { Graphics, Text, Container } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'
import { audio } from '../engine/AudioManager'
import { store } from '../store/gameStore'
import { thoughtBubble } from './MapScene'

import { getLevel, setLevel, levels, levelName } from '../store/level'

const cream = '#fff6d8'
const jade = '#124d47'
const amber = '#ffcc5b'

/** Hand-lettered cover with a folded ribbon and layered ink edges. */
function cover(s: Stage) {
  const group = s.root.addChild(new Container())
  const [x,y,w,h] = s.box('ribbon')
  const ribbon = group.addChild(new Graphics())
  ribbon.position.set(x,y)
  for (const side of [-1,1]) {
    const a = side*w/2
    ribbon.poly([a*0.93,-27, a*1.25,-27, a*1.16,23, a*1.25,68, a*0.93,68])
      .fill(jade).stroke({width:6,color:cream,join:'round'})
    ribbon.poly([a*0.93,68,a,h/2,a*0.93,h/2]).fill('#0d3435')
  }
  ribbon.roundRect(-w/2,-h/2,w,h,29).fill(jade).stroke({width:6,color:cream})
  ribbon.roundRect(-w/2+10,-h/2+10,w-20,h-20,22).stroke({width:2,color:amber})
  const name = new Text({text:'Panchatantra Preschool', style:{
    fontFamily:'Baloo 2',fontSize:51,fontWeight:'800', fill:cream
  }})
  name.anchor.set(0.5)
  name.position.set(x,y+1)
  group.addChild(name)
  for (const side of [-1,1]) ribbon.star(side*(w/2-45),0,4,17,6).fill(amber)
  const [cx,cy,width,height] = s.box('title')
  const titles = ['The Forest','of Friends']
  titles.forEach((line,i) => {
    const label = group.addChild(new Text({text:line,style:{
      fontFamily:'Baloo 2',fontWeight:'800',fontSize:191,fill:i ? '#bd4828':jade,
      stroke:{color:cream,width:28,join:'round'}, padding:24,
      dropShadow:{color:'#703316',alpha:0.38,angle:Math.PI/2,distance:12,blur:2},
    }}))
    label.anchor.set(0.5)
    label.scale.set(Math.min(1,width/label.width))
    label.position.set(cx,cy+(i-0.5)*height*0.41)
  })
  const emblem = group.addChild(new Graphics())
  emblem.position.set(cx,cy+height*0.56)
  for (const side of [-1,1]) {
    emblem.moveTo(0,0).quadraticCurveTo(90*side,14,193*side,-18)
      .stroke({color:jade,width:5,cap:'round'})
    for(let k=1;k<=4;k++){
      const sprig = group.addChild(new Graphics())
      sprig.position.set(cx+side*(k*32+18),emblem.y+5-k*k*0.69)
      sprig.angle=side*(k%2?-55:52)
      sprig.ellipse(0,k%2?13:-13,8,20).fill(jade)
    }
  }
  for(let i=0;i<8;i++) emblem.circle(Math.cos(i*Math.PI/4)*19,Math.sin(i*Math.PI/4)*19,10).fill('#dc5c30')
  emblem.circle(0,0,13).fill(amber)
  gsap.from(group, {alpha:0, y:-35, ease:'power2.out', duration:0.7})
  return group
}

function scroll(s: Stage){
  const [x,y,w,h] = s.box('scroll')
  const page = s.root.addChild(new Graphics())
  page.position.set(x,y)
  page.roundRect(-w/2,-h/2+14,w,h,16).fill({color:'#683821',alpha:0.4})
  page.roundRect(-w/2,-h/2,w,h,16).fill('#ffe29d').stroke({width:7,color:'#854321'})
  page.roundRect(-w/2+25,-h/2+15,w-50,h-30,12).stroke({width:3,color:'#d39142'})
  for(const side of [-1,1]) {
    const cx=side*w/2
    page.roundRect(cx-36,-h/2-24,72,h+48,27).fill('#fec865').stroke({color:'#854321',width:7})
      .ellipse(cx,-h/2-5,36,20).fill(cream).stroke({color:'#854321',width:7})
      .ellipse(cx,-h/2-5,18,8).fill('#bc762d')
      .roundRect(cx-19,-h/2+30,9,h-60,5).fill('#ffe799')
  }
  const prompt = s.text('What’s your name?',x,y-77,63,jade)
  const [nx,ny,nw,nh] = s.box('name')
  const glow = s.root.addChild(new Graphics()).roundRect(-nw/2-12,-nh/2-12,nw+24,nh+24,43).fill('#fffebb')
  glow.position.set(nx,ny)
  const pulse = gsap.to(glow,{alpha:0.16, duration:1, repeat:-1, yoyo:true})
  const slot = s.root.addChild(new Graphics()).roundRect(nx-nw/2,ny-nh/2,nw,nh,34)
    .fill(cream).stroke({color:'#c88539',width:5})
  const input = document.querySelector('section input') as HTMLInputElement
  Object.assign(input.style,{left:nx/19.2+'%',top:ny/10.8+'%',width:nw/19.2+'%',height:nh/10.8+'%'})
  input.value=store.getState().playerName
  input.hidden=false
  const hide = () => {
    pulse.kill()
    input.blur()
    input.hidden=true
    page.visible=prompt.visible=slot.visible=glow.visible=false
  }
  return {input,hide}
}

export default function TitleScene(s: Stage) {
  let step:'cover'|'name'|'story'|'leaving'='cover'
  const [x,y,size] = s.box('pandit')
  const pandit = s.puppet('pandit',x,y,size)
  const pair = ['deer','baby'].map(key=>{
    const [px,py,pw]=s.box(key)
    return s.puppet(key,px,py,pw)
  })
  const art=cover(s)
  const book=s.button('songbook','Songbook',()=>{
    if(step==='cover')location.assign('./songbook.html')
  })
  const enter=s.button('enter','Tap to Enter the Forest',()=>{
    if(step!=='cover') return
    step='name'
    audio.unlock()
    s.music('welcome')
    book.visible=enter.visible=art.visible=false
    for(const friend of pair) friend.visible=false
    const {input,hide}=scroll(s)
    const selectors=levels.map((level,i)=>{
      const [x,y,w,h]=s.box(level)
      const group=s.hud.addChild(new Container())
      group.position.set(x,y)
      const card=group.addChild(new Graphics())
      const label=group.addChild(s.text(levelName(level),0,14,52))
      const paint=()=>{
        const chosen=getLevel()===level
        card.clear().roundRect(-w/2,7-h/2,w,h,44).fill('#593522')
          .roundRect(-w/2,-h/2,w,h,44).fill(chosen?jade:cream)
          .stroke({width:chosen?8:5,color:chosen?amber:'#753f28'})
        for(let j=0;j<=i;j++)card.star((j-i/2)*36,-33,5,15).fill(chosen?amber:'#aa5019')
        label.style.fill=chosen?cream:jade
      }
      paint()
      const hit=s.hits.bind(level,s.box(level),()=>{
        if(step!=='name')return
        input.blur()
        setLevel(level)
        selectors.forEach(item=>item.paint())
        s.say(level)
      })
      return {paint,hide:()=>{group.visible=hit.visible=false}}
    })
    s.say('welcome')
    const start=s.button('start','Start Adventure',()=>{
      if(step!=='name') return
      step='story'
      store.setState({playerName:input.value.trim().slice(0,16)})
      selectors.forEach(item=>item.hide())
      hide()
      start.visible=pandit.visible=false
      const [dx,dy,dw]=s.box('guide')
      const [bx,by,bw]=s.box('munni')
      const guide=s.puppet('deer',dx,dy,dw)
      const baby=s.puppet('baby',bx,by,bw)
      gsap.from(guide,{x:dx-230,alpha:0,duration:0.75,ease:'power2.out'})
      gsap.from(baby,{y:by+114,alpha:0,duration:0.7,ease:'back.out',delay:0.5})
      const leave=()=>{
        if(step!=='story') return
        step='leaving'
        s.go('map')
      }
      s.button('next','Explore',leave)
      s.say('intro',()=>s.say('baby',()=>{
        thoughtBubble(s,[],false)
        s.say('guess',leave)
      }))
    })
  })
}
