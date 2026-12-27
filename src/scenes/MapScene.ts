import { Container, Graphics, ColorMatrixFilter } from 'pixi.js'
import { hostFor } from '../engine/Journey'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'
import { store,clueLine } from '../store/gameStore'

import { getLevel, setLevel, levels, levelName } from '../store/level'
const ink='#653b29'
const paper='#fffbee'
const locations=[
  {id:'river',name:'Jamun Riverbank',icon:'berry',accent:'#784393'},
  {id:'courtyard',name:'Potter’s Courtyard',icon:'scarf',accent:'#db6443'},
  {id:'pond',name:'Lotus Pond',icon:'lotusPink',accent:'#297f91'},
  {id:'glade',name:'Peacock’s Glade',icon:'peacock',accent:'#16846a'},
  {id:'orchard',name:'Mango Orchard',icon:'fruitMatch',accent:'#c46620'},
  {id:'stream',name:'Stepping-Stone Stream',icon:'elephant',accent:'#2e93b1'},
  {id:'hollow',name:'Owl’s Hollow',icon:'owl',accent:'#555b9b'},
  {id:'canopy',name:'Banyan Canopy',icon:'canopyLeaf',accent:'#5a8233'}
]
/** All clue combinations are meaningful, including purr-first playthroughs. */
function portrait(s:Stage,x:number,y:number,size:number,clues:string[]) {
  const complete=clues.length===locations.length
  const group=s.root.addChild(new Container())
  group.position.set(x,y)
  if(clues.includes('swishing_tail')&&!complete){
    const tail=group.addChild(new Graphics()).moveTo(0,0).bezierCurveTo(134,33,169,-27,177,-134).quadraticCurveTo(230,-143,243,-74).bezierCurveTo(253,89,112,107,0,58).fill(clues.includes('orange_fur')?'#ff9320':'#bc694a').stroke({color:ink,width:11})
    tail.position.set(size*.12,size*.26);tail.scale.set(size/600)
    gsap.to(tail,{angle:-23,repeat:-1,yoyo:true,duration:.84,ease:'sine.inOut'})
  }
  const puppet=group.addChild(s.puppet(complete?'tiger':'deer',0,0,size,false))
  if(clues.includes('orange_fur') && !complete) {
    const dye=new ColorMatrixFilter()
    dye.matrix=[
      1.6,-0.18,0,0,0,
      0,0.88,0,0,0,
      -0.27,0,1.08,0,0,
      0,0,0,1,0
    ]
    puppet.filters=[dye]
  }
  const inkLayer=group.addChild(new Graphics())
  inkLayer.scale.set(size/600)
  for(const side of [-1,1]){
    if(!complete){
      if(clues.includes('round_ears'))inkLayer.circle(side*172,-162,59).fill('#fb9e43').stroke({color:ink,width:9}).circle(side*172,-162,34).fill('#ffb297')
      if(clues.includes('padded_paws')){
        const xx=side*103
        inkLayer.ellipse(xx,221,58,51).fill('#ffe9b4').stroke({color:ink,width:8}).ellipse(xx,236,26,17).fill('#d57378')
        for(let i=-1;i<2;i++)inkLayer.circle(xx+24*i,211-8*(1-Math.abs(i)),10).fill('#d57378')
      }
      if(clues.includes('ticklish_whiskers'))for(let i=-1;i<2;i++)inkLayer.moveTo(side*76,14+i*12).lineTo(side*252,10+i*45).stroke({color:ink,width:6,cap:'round'})
      if(clues.includes('pink_nose'))inkLayer.ellipse(0,-15,32,20).fill('#ff8091').stroke({color:ink,width:5})
    }
    if(clues.includes('bold_stripes') && !complete) {
      for(const [xx,yy] of [[169,-105],[179,-57],[179,-8],[127,146]]){
        inkLayer.poly([side*xx,yy-13,side*(xx-72),yy+13,side*xx,yy+20]).fill('#402837')
      }
    }
    if(clues.includes('strong_legs_purr')){
      for(let i=0;i<2;i++){
        const radius=(252+i*43)*side
        inkLayer.moveTo(radius,-59).quadraticCurveTo(radius+side*47,2,radius,54)
          .stroke({color:'#127b79',width:17,cap:'round'})
      }
    }
  }
  return group
}

export function thoughtBubble(s:Stage, clues:string[], morph:boolean) {
  const [x,y,w,h]=s.box('thought')
  const cloud=s.root.addChild(new Graphics())
  cloud.position.set(x,y)
  for(const n of [1,0]){
    const pad=n*6, color=n?'#568978':paper
    cloud.circle(-w*.43,h*.36,22+pad).fill(color)
      .circle(-w*.53,h*.45,10+pad).fill(color)
      .ellipse(0,0,w*.44+pad,h*.45+pad).fill(color)
    for(let i=0;i<10;i++){
      const rad=2*Math.PI*i/10
      cloud.ellipse(Math.cos(rad)*w*.34,Math.sin(rad)*h*.32,
        w*.15+pad,h*.18+pad).fill(color)
    }
  }
  const newFace=portrait(s,x,y,h*.87,clues)
  gsap.from(cloud,{alpha:0,duration:0.3})
  if(morph && clues.length){
    const oldFace=portrait(s,x,y,h*.87,clues.slice(0,-1))
    gsap.to(oldFace,{alpha:0,delay:0.45,duration:0.55})
    gsap.from(newFace,{alpha:0,delay:0.49,duration:0.63})
    gsap.from(newFace.scale,{x:0.7,y:0.7,delay:0.45,duration:0.78,ease:'back.out(2)'})
  } else {
    gsap.from(newFace.scale,{x:0,y:0,duration:0.59,ease:'back.out(2)'})
  }
  return newFace
}

export default function MapScene(s:Stage) {
  const {clues,completedGames}=store.getState()
  const reveal=s.reveal && clues.length===locations.length
  let leaving=false
  const go=(key:string)=>{
    if(leaving) return
    leaving=true
    s.go(key)
  }
  // The forest warms toward sunset as the eight clues come home.
  const dusk=s.root.addChild(new Graphics().rect(0,0,1920,1080).fill('#61306f'))
  dusk.alpha=clues.length*.026
  const [cx,cy,cw,ch]=s.box('progress')
  const stars:Graphics[]=[]
  const badges=new Map<string,Container>()
  const [guideX,guideY,guideW,guideH]=s.box('guide')
  const guide=s.prop('songbird',guideX,guideY,guideW,guideH)
  const bob=gsap.to(guide,{angle:-10,y:guideY-13,duration:.7,ease:'sine.inOut',repeat:-1,yoyo:true})
  const flight=gsap.timeline({paused:true})
  s.root.once('destroyed',()=>flight.kill())
  let suggestion=0, memory=0
  const unvisited=locations.filter(l=>!completedGames.includes(l.id))
  function point(id:string) {
    const badge=badges.get(id)
    if(!badge)return
    const [x,y,w]=s.box(id)
    bob.pause()
    guide.zIndex=5
    // The bird sweeps up to a sign, then returns to its perch.
    const perch=x-w/2+71
    flight.clear()
      .to(guide,{x:perch,y:y-71,angle:12,duration:.79,ease:'sine.inOut'})
      .to(badge.scale,{x:1.19,y:1.19,duration:.31,yoyo:true,repeat:1})
      .to(guide,{x:guideX,y:guideY,angle:-16,duration:.85,ease:'sine.inOut'})
      .call(()=>{guide.zIndex=0;bob.restart()}).restart()
  }
  function remember(){
    if(reveal||leaving||flight.isActive())return
    if(!completedGames.length){suggest();return}
    const index=memory++%completedGames.length
    const id=completedGames[index]
    point(id)
    gsap.fromTo(stars[index].scale,{x:1.8,y:1.8},{x:1,y:1,duration:.72,ease:'back.out'})
    s.say(clueLine(id))
  }
  function suggest(){
    if(reveal||leaving||flight.isActive())return
    if(!unvisited.length){remember();return}
    point(unvisited[suggestion++%unvisited.length].id)
    s.fx('chime')
  }
  s.hit('guide',suggest)
  // Each new clue lights another little patch of the forest.
  for(let i=0;i<9+clues.length*2;i++){
    const light=s.root.addChild(new Graphics().circle(0,0,16).fill({color:'#ffda65',alpha:.22})
      .circle(0,0,6).fill('#fff9a2'))
    light.position.set((i*337+78)%1900,200+(i*229)%850)
    gsap.to(light,{alpha:.09,y:light.y-66,x:light.x+35,duration:1.4+(i%7)*.3,yoyo:true,repeat:-1,ease:'sine.inOut'})
  }
  for(const key of ['deer','baby']){
    const [x,y,w]=s.box(key)
    const friend=s.puppet(key,x,y,w)
    s.hit(key,()=>{
      if(reveal) return
      gsap.fromTo(friend,{angle:-7},{angle:0,duration:0.58,ease:'elastic.out(1,0.5)',overwrite:true})
      if(key==='baby' && completedGames.length){remember();return}
      if(key==='deer'){if(!unvisited.length){remember();return}suggest()}
      s.say(key==='baby'?'baby':'map')
    })
  }
  const thought=thoughtBubble(s,clues,!!clues.length)
  s.hit('thought',()=>{
    if(clues.length===locations.length) return go('finale')
    gsap.fromTo(thought.scale,{x:0.8,y:0.8},{x:1,y:1,duration:0.5,ease:'back.out',overwrite:true})
    s.say(completedGames.length?clueLine(completedGames.at(-1)!):'guess')
  })
  s.panel(cx,cy,cw,ch)
  for(let i=0;i<8;i++){
    const earned=i<clues.length
    const star=s.root.addChild(new Graphics()).star(0,0,5,19,10)
      .fill(earned?'#fcac19':'#ecdcb8').stroke({color:earned?'#b45221':'#cfb68f',width:3})
    star.position.set(cx+(i-3.5)*40,cy)
    stars.push(star)
    if(earned)gsap.to(star,{y:cy-6,duration:.26,repeat:1,yoyo:true,delay:.18*i+.3})
  }
  s.hit('memory',remember)
  for(let col=0;col<2;col++){
  const [px,py,pw,ph]=s.box('post'+col)
  const post=s.root.addChild(new Graphics())
  post.position.set(px,py)
  post.ellipse(0,ph/2,pw,21).fill({color:'#143833',alpha:0.28})
    .roundRect(-pw/2,-ph/2,pw,ph,13).fill('#975436').stroke({color:ink,width:8})
    .roundRect(-pw/2+13,-ph/2,14,ph-14,7).fill('#c47a47')
  }
  for(const {id,name,icon,accent} of locations){
    const [x,y,w,h]=s.box(id)
    const sign=s.root.addChild(new Container())
    sign.position.set(x,y)
    sign.addChild(s.prop('sign',0,0,w,h))
    const cx=-w/2+72
    const badge=sign.addChild(new Graphics())
    badge.circle(cx,0,81).fill(ink)
      .circle(cx,0,75).fill(accent)
      .circle(cx,0,69).fill(paper)
    const known=completedGames.includes(id)
    const host=known?hostFor(id):icon
    const portrait=sign.addChild(known||['owl','peacock','elephant'].includes(icon)
      ?s.puppet(host,cx,0,146,known):s.prop(icon,cx,0,128,128))
    badges.set(id,portrait)
    if(known){
      gsap.to(portrait,{angle:-9,y:-9,yoyo:true,repeat:-1,duration:.55,repeatDelay:1.34+locations.findIndex(l=>l.id===id)*.17})
      if(completedGames.at(-1)===id)gsap.from(portrait.scale,{x:.1,y:.1,duration:.75,ease:'back.out(2)'})
    }
    const label=sign.addChild(s.text(name,59,0,61,'#522d29'))
    label.scale.set(Math.min(1,(w-219)/label.width))
    if(completedGames.includes(id)){
      sign.addChild(new Graphics()).circle(w/2-30,-h/2+23,46).fill('#12866c').stroke({color:paper,width:7})
        .moveTo(w/2-52,-h/2+23).lineTo(w/2-38,-h/2+38).lineTo(w/2-9,-h/2+5)
        .stroke({color:paper,width:11,join:'round',cap:'round'})
    }
    s.hit(id,()=>{
      if(reveal||leaving)return
      gsap.fromTo(sign.scale,{x:.93,y:.93},{x:1,y:1,duration:.33,ease:'back.out'})
      go(id)
    })
  }
  if(!reveal){
    const title=()=>'Level · '+levelName(getLevel())
    const button=s.button('difficulty',title(),()=>{
      if(leaving)return
      const next=levels[(levels.indexOf(getLevel())+1)%levels.length]
      setLevel(next)
      label.text=title()
      label.scale.set(1)
      label.scale.set(Math.min(1,334/label.width))
      s.say(next)
    })
    const label=button.children[1] as import('pixi.js').Text
  }
  if(reveal) {
    s.fx('good')
    s.after(2.45,()=>go('finale'))
  } else s.say('map')
}
