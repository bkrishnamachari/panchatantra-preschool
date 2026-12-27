import { getLevel } from '../store/level'
import { Graphics } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'
import { matching, sample, timeline } from './Matching'

export default function PondScene(s:Stage) {
  function actor(id:string,name=id,speaking=true) {
    const [x,y,w]=s.box(id)
    return s.puppet(name,x,y,w,speaking)
  }
  const left=actor('swanA','swan')
  const right=actor('swanB','swan',false)
  const tortoise=actor('tortoise')
  const baby=actor('baby')
  const bowl=s.prop('leafBowl',...s.box('bowl'))

  // Four secret pond discoveries, each independently replayable.
  const [fx,fy,fw,fh]=s.box('frog')
  s.prop('lotusPad',fx,fy+53,fw*1.08,fh*.61)
  const stepping=[1,2].map(i=>{
    const pad=s.prop('lotusPad',fx-201*i,fy-70-i*42,fw,fh*.68)
    pad.alpha=0
    pad.zIndex=11
    return pad
  })
  const frog=s.prop('frog',fx,fy,fw,fh)
  frog.zIndex=12
  let jumping=false
  s.hit('frog',()=>{
    if(jumping)return
    jumping=true
    s.fx('boing')
    const t=timeline(s)
    t.to(stepping,{alpha:1,duration:.15})
    for(let i=0;i<2;i++){
      const pad=stepping[i]
      t.to(frog,{x:pad.x+95,y:pad.y-184,duration:.27,ease:'power1.out'})
        .to(frog,{x:pad.x,y:pad.y-47,duration:.24,ease:'power1.in'})
        .call(()=>s.fx('boing'))
    }
    t.to(frog,{x:fx-171,y:fy-234,duration:.29})
      .to(frog,{x:fx,y:fy,duration:.28,ease:'power1.in'})
      .to(stepping,{alpha:0,duration:.16})
      .call(()=>{jumping=false})
  })
  const [dx,dy,dw,dh]=s.box('dragonfly')
  const dragon=s.prop('pondDragonfly',dx,dy,dw,dh)
  dragon.zIndex=12
  const orbit={t:0}
  const shimmer=gsap.to(dragon,{alpha:.72,yoyo:true,repeat:-1,duration:.54})
  s.root.once('destroyed',()=>{shimmer.kill();gsap.killTweensOf(orbit)})
  s.hit('dragonfly',()=>{
    s.fx('chime')
    gsap.fromTo(orbit,{t:0},{t:Math.PI*2,duration:1.85,ease:'sine.inOut',overwrite:true,onUpdate:()=>{
      dragon.x=dx-218*(1-Math.cos(orbit.t))
      dragon.y=dy+88*Math.sin(2*orbit.t)
      dragon.angle=Math.sin(orbit.t)*34
    }})
  })
  const [kx,ky,kw,kh]=s.box('ripple')
  const ripples=s.root.addChild(new Graphics())
  ripples.position.set(kx,ky)
  for(let i=0;i<3;i++)ripples.ellipse(0,0,kw*(.47-.13*i),kh*(.26-.07*i)).stroke({color:'#e7ffff',width:6,alpha:.84})
  const fish=s.prop('pondKoi',kx,ky,kw,kh)
  fish.alpha=0
  fish.zIndex=12
  let swimming=false
  s.hit('ripple',()=>{
    if(swimming)return
    swimming=true
    s.fx('splash')
    gsap.fromTo(ripples.scale,{x:.5,y:.5},{x:1,y:1,duration:.91,ease:'elastic.out'})
    timeline(s).to(fish,{x:kx-57,y:ky-110,alpha:1,duration:.46})
      .to(fish,{x:kx-92,y:ky-36,angle:-20,duration:.34})
      .to(fish,{x:kx,y:ky,angle:0,alpha:0,duration:.49})
      .call(()=>{swimming=false})
  })
  const reed=s.prop('pondReed',...s.box('reed'))
  s.hit('reed',()=>{
    s.fx('flute')
    gsap.fromTo(reed,{angle:22},{angle:0,duration:1.6,ease:'elastic.out(1,.29)',overwrite:true})
  })

  function collect(x:number,y:number,count:number) {
    s.fx('good')
    const seed=s.root.addChild(new Graphics())
    seed.zIndex=8
    seed.circle(0,0,48).fill({color:'#ffef67',alpha:.4})
      .ellipse(0,0,26,30).fill('#fffed8').stroke({color:'#c9802a',width:6})
      .ellipse(8,-9,9,11).fill('#ffd75e')
    seed.position.set(x,y)
    timeline(s).to(seed,{y:y-112,duration:.21,ease:'power1.out'})
      .to(seed,{x:bowl.x-97+((count-1)%7)*30,y:bowl.y-6-Math.floor((count-1)/7)*25,duration:.51,ease:'sine.inOut'})
      .to(seed.scale,{x:.48,y:.48,duration:.49},'<')
  }

  function finish(){
    const [x,y,w]=s.box('flight')
    const [lx,ly,lw,lh]=s.box('landing')
    const stick=s.root.addChild(new Graphics())
    stick.position.set(x,y)
    stick.moveTo(-w/2,0).lineTo(w/2,0).stroke({color:'#5e3627',width:26,cap:'round'})
      .moveTo(-w/2,-3).lineTo(w/2,-3).stroke({color:'#c67d3e',width:10,cap:'round'})
    stick.alpha=0
    const pads=[-1,0,1].map(i=>{
      const pad=s.prop('lotusPad',lx+i*lw*.47,ly+(i===0?16:-20),lw,lh)
      pad.alpha=0
      return pad
    })
    // Keep the new lily pads behind the cast but above the water.
    for(const pad of pads)s.root.setChildIndex(pad,1)
    const t=timeline(s)
    t.to(baby,{x:bowl.x+96,y:bowl.y-167,duration:.7},0)
      .to(tortoise,{x,y:y-17,duration:.83,ease:'sine.inOut'},0)
      .to(left,{x:x-w/2,y:y-6,duration:.8},0)
      .to(right,{x:x+w/2,y:y-6,duration:.8},0)
      .to(stick,{alpha:1,duration:.24},.76)
      .to(pads,{alpha:1,duration:.28},.83)
      .to([left,right,tortoise,stick],{y:'-=218',duration:1.1,ease:'sine.inOut'},1)
      .to(left,{angle:-12,duration:.25,repeat:5,yoyo:true},1)
      .to(right,{angle:12,duration:.25,repeat:5,yoyo:true},1)
      .to(tortoise,{angle:21,duration:.2,repeat:1,yoyo:true},2.16)
      .to(tortoise,{y:ly-129,duration:.62,ease:'power2.in'},2.52)
      .call(()=>s.fx('splash'),[],3.13)
      .to(tortoise,{y:ly-174,duration:.37,ease:'back.out(2.1)'},3.14)
      .to([left,right,stick],{y:'+=43',duration:.52,yoyo:true,repeat:1},3.25)
    for(let i=0;i<18;i++){
      const drop=s.root.addChild(new Graphics()).ellipse(0,0,9,17).fill(i%2?'#97ffeb':'#e2ffff')
      drop.position.set(x,ly)
      drop.alpha=0
      t.to(drop,{alpha:1,x:x+Math.cos(i)*278,y:ly-170-(i%6)*21,duration:.36},3.12)
        .to(drop,{alpha:0,y:ly+18,duration:.48},3.48)
    }
    // Voice and animation must both finish regardless of the length of a local recording.
    s.after(.35,()=>s.say('pondEnd',()=>{voiceDone=true;checkEnd()}))
    s.after(4.42,()=>{movementDone=true;checkEnd()})
  }
  let movementDone=false,voiceDone=false
  function checkEnd(){if(voiceDone&&movementDone)s.win()}
  const decks = {
    easy: ['123',sample('1234',3,'4'),'1234'],
    medium: ['123',sample('123456',4,'5'),sample('123456789',6,'89')],
    hard: [sample('123456',4,'56'),sample('12345678',6,'78'),sample('123456789',6,'689')]
  }
  matching(s,{kind:'pond',guide:'tortoise',decks:decks[getLevel()],collect,finish})
}
