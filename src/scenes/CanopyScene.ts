import { getLevel } from '../store/level'
import { Graphics } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'
import { matching, sample, timeline } from './Matching'

export default function CanopyScene(s:Stage) {
  function actor(key:string){
    const [x,y,w]=s.box(key)
    return s.puppet(key,x,y,w)
  }
  const rabbit=actor('rabbit')
  const tail=s.prop('lionTail',...s.box('tail'))
  const lion=actor('lion')
  const child=actor('baby')
  const basket=s.prop('basket',...s.box('basket'))
  const bug=s.prop('canopyBug',...s.box('ladybug'))
  bug.zIndex=11
  const parrot=s.prop('canopyParrot',...s.box('parrot'))
  const roots=s.prop('canopyRoots',...s.box('roots'))
  const [tx,ty,tw,th]=s.box('tail')
  // Pivot at the tail base for a small twitch while Bhasuraka snoozes.
  tail.anchor.set(.1,.88)
  tail.position.set(tx-tw*.4,ty+th*.38)
  gsap.to(tail,{angle:-8,duration:1.21,ease:'sine.inOut',repeat:-1,yoyo:true})
  roots.anchor.set(.5,0)
  roots.y-=roots.height*.5
  let rolling=false
  let finished=false
  s.hit('tail',()=>{
    if(rolling||finished)return
    rolling=true
    s.fx('snore')
    timeline(s)
      .to(lion,{angle:-18,x:'-=16',duration:.23})
      .to(lion,{angle:341,x:'+=16',duration:.72,ease:'sine.inOut'})
      .to(lion,{angle:360,duration:.4,ease:'back.out(2)'})
      .set(lion,{angle:0})
      .call(()=>{rolling=false})
  })
  function swing(){
    gsap.fromTo(roots,{angle:21},{angle:0,duration:1.93,ease:'elastic.out(1,.31)',overwrite:true})
  }
  s.hit('roots',()=>{swing();s.fx('boing')})
  s.hit('parrot',()=>{
    s.fx('flute')
    const base=s.box('parrot')[1]
    gsap.fromTo(parrot,{angle:0,y:base},{angle:-15,y:base-60,duration:.25,yoyo:true,repeat:3,overwrite:true})
  })
  const [bx,by]=s.box('ladybug')
  const crawl={phase:0}
  s.root.once('destroyed',()=>gsap.killTweensOf(crawl))
  s.hit('ladybug',()=>{
    s.fx('chime')
    gsap.fromTo(crawl,{phase:0},{phase:Math.PI*2,duration:2,overwrite:true,ease:'sine.inOut',onUpdate:()=>{
      bug.x=bx-73*(1-Math.cos(crawl.phase))
      bug.y=by-49*Math.sin(crawl.phase)
      bug.angle=-crawl.phase*180/Math.PI
    }})
  })
  const fruit: ReturnType<Stage['prop']>[]=[]
  function collect(x:number,y:number,count:number) {
    const mango=s.prop('fruitMatch',x,y,103,103)
    fruit.push(mango)
    mango.zIndex=8
    s.fx('purr')
    gsap.fromTo(rabbit,{angle:8},{angle:0,duration:.59,ease:'elastic.out(1,.37)',overwrite:true})
    timeline(s).to(mango,{y:y-83,angle:29,duration:.23})
      .to(mango,{x:basket.x-83+((count-1)%7)*27,y:basket.y-25-Math.floor((count-1)/7)*25,
        angle:-330,duration:.55,ease:'power1.in'})
      .to(mango.scale,{x:'*=0.51',y:'*=0.51',duration:.5},'<')
  }

  function finish(){
    finished=true
    let voiceDone=false, movementDone=false
    function checkEnd(){if(voiceDone&&movementDone)s.win()}
    const [gx,gy,gw,gh]=s.box('grove')
    const t=timeline(s)
    const [sx,sy,sw,sh]=s.box('snack')
    const treat=s.prop('fruitMatch',basket.x,basket.y-72,sw,sh)
    treat.zIndex=10
    t.to(treat,{x:sx,y:sy-31,duration:.64},0)
      .to(treat.scale,{x:0,y:0,duration:.65},.58)
      .to(child,{angle:11,duration:.22,repeat:3,yoyo:true},.52)
      .to(fruit,{alpha:0,stagger:.045,duration:.4},.6)
      .to(lion,{angle:-9,duration:.44,repeat:1,yoyo:true},1.5)
      .to(lion.scale,{y:1.16,duration:.6,repeat:1,yoyo:true},1.45)
    const yawn=s.root.addChild(new Graphics())
    yawn.ellipse(0,0,24,26).fill('#532635').ellipse(0,11,17,10).fill('#ff9281')
    yawn.position.set(lion.x,lion.y+21)
    yawn.alpha=0
    t.to(yawn,{alpha:1,duration:.18},1.54).to(yawn,{alpha:0,duration:.28},2.46)
    s.after(1.5,()=>{swing();s.fx('yawn')})
    for(let i=0;i<15;i++){
      const leaf=s.prop('canopyLeaf',600+(i%8)*158,205,94,94)
      leaf.alpha=0
      t.to(leaf,{y:441+57*(i%9),x:'+=80',angle:150+i*14,alpha:1,duration:1.33},1.63+.046*i)
        .to(leaf,{alpha:0,duration:.55},3.04+.046*i)
    }
    const board=s.panel(gx,gy,gw,gh,'#fff0b9')
    const name=s.text('Bamboo Grove',gx-57,gy,75,'#31593b')
    const arrow=s.root.addChild(new Graphics())
      .moveTo(-47,0).lineTo(42,0).moveTo(4,-39).lineTo(44,0).lineTo(4,39)
      .stroke({width:22,color:'#1e745d',cap:'round',join:'round'})
    arrow.position.set(gx+gw*.375,gy)
    const [px,py,pw,ph]=s.box('pointer')
    const paw=s.root.addChild(new Graphics())
    paw.position.set(px-pw*.66,py+ph*.13)
    paw.ellipse(0,0,pw*.38,ph*.145).fill('#fff5e3').stroke({width:6,color:'#5c3326'})
      .ellipse(pw*.3,-6,ph*.127,ph*.135).fill('#fff5e3')
      .stroke({width:5,color:'#5c3326'})
    paw.angle=14
    board.alpha=name.alpha=arrow.alpha=paw.alpha=0
    t.to([board,name,arrow,paw],{alpha:1,duration:.4},3.13)
      .to(arrow,{x:'+=21',duration:.38,repeat:3,yoyo:true},3.33)
      .to(rabbit,{angle:12,duration:.63,repeat:1,yoyo:true},3.35)
    s.after(3.09,()=>s.say('canopyEnd',()=>{
      s.say('canopyGrove',()=>{voiceDone=true;checkEnd()})
    }))
    s.after(5.04,()=>{movementDone=true;checkEnd()})
  }
  const decks = {
    easy: ['AOS',sample('AXOTSL',3,'X'),sample('AXOTSL',4,'OT')],
    medium: [sample('AXOTSL',3,'A'),sample('CEFHILRSTU',4),sample('ACEFGHIJKLMNOPQRSTUVWXYZ',6,'BD')],
    hard: [sample('ABCDOPQR',4,'BD'),sample('ACFGHILMNSTUW',6,'MW'),sample('ABCDEFGHIJKLMNOPQRSTUVWXYZ',6,'BDPQ')]
  }
  matching(s,{kind:'canopy',guide:'rabbit',decks:decks[getLevel()],collect,finish})
}
