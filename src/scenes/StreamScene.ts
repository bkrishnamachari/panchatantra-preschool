import { getLevel } from '../store/level'
import {Container,Graphics} from 'pixi.js'
import {gsap} from 'gsap'
import type {Stage} from '../engine/Stage'

const ink='#483435'
const letters=['B','M','S']
const pictures=['bee','ripeMango','sun']
const color=['#b44636','#125e58','#6a3e8f']
const bodyY=700, bannerY=341, stepY=461

function streamLife(s:Stage){
  const [lx,ly,lw,lh]=s.box('log')
  s.prop('mouseLog',lx,ly,lw,lh)
  const peek=s.puppet('mouse',lx-56,ly+28,107,false)
  s.hit('log',()=>{
    s.fx('tap')
    gsap.fromTo(peek,{y:ly+28,angle:0},{y:ly-53,angle:-12,duration:.48,repeat:1,yoyo:true,overwrite:true})
  })
  const otter=s.prop('otter',...s.box('otter'))
  s.hit('otter',()=>{
    s.fx('splash')
    gsap.fromTo(otter,{y:s.box('otter')[1],angle:0},{y:s.box('otter')[1]-112,angle:-13,duration:.39,repeat:1,yoyo:true,overwrite:true})
    spray(s,otter.x,s.box('otter')[1],-1)
  })
  const [fx,fy]=s.box('fish')
  const school=[0,1,2].map(i=>s.prop('minnow',fx+(i-1)*108,fy+(i%2?21:-30),135,142))
  s.hit('fish',()=>{
    s.fx('chime')
    school.forEach((fish,i)=>gsap.fromTo(fish,{x:fx+(i-1)*108,angle:0},
      {x:fx-236+(i-1)*92,angle:i%2?-17:15,duration:.52+i*.1,repeat:1,yoyo:true,overwrite:true}))
  })
  const fern=s.prop('riverFern',...s.box('fern'))
  s.hit('fern',()=>{
    s.fx('flute')
    gsap.fromTo(fern,{angle:21},{angle:0,duration:1.46,ease:'elastic.out(1,.33)',overwrite:true})
    for(let i=0;i<9;i++){
      const seed=s.root.addChild(new Graphics())
      seed.moveTo(0,18).lineTo(0,0).stroke({width:3,color:'#a66a38'})
      for(let j=-1;j<=1;j++)seed.moveTo(0,0).lineTo(j*10,-10).stroke({color:'#fffbea',width:5})
      seed.position.set(fern.x-81+19*i,fern.y-38)
      gsap.to(seed,{x:seed.x-63-i*16,y:seed.y-146-i*15,angle:20+i*11,duration:1.44,alpha:0})
      s.after(1.56,()=>seed.destroy())
    }
  })
}

function spray(s:Stage,x:number,y:number,side:number){
  for(let i=0;i<12;i++){
    const fleck=s.root.addChild(new Graphics()).circle(0,0,4+i%7).fill(i%2?'#b6f8fb':'#fffcea')
    fleck.position.set(x,y)
    gsap.to(fleck,{x:x+side*(i%5+1)*32,y:y-69-(i%7)*23,alpha:0,duration:.82,ease:'power1.out'})
    s.after(.94,()=>fleck.destroy())
  }
}
function elephant(s:Stage,i:number){
  const [x]=s.box('elephant'+i)
  const group=s.root.addChild(new Container())
  group.position.set(x,bodyY)
  group.addChild(new Graphics().ellipse(0,126,179,31).fill({color:'#166a72',alpha:.38})
    .ellipse(0,125,169,28).stroke({color:'#a4eee4',width:6}))
  const bob=group.addChild(new Container())
  const sign=bob.addChild(new Container())
  sign.y=bannerY-bodyY
  sign.addChild(new Graphics()).roundRect(-12,63,24,195,10).fill('#ffdc86').stroke({color:ink,width:6})
  sign.addChild(s.prop('banner',0,0,304,304))
  const mark=sign.addChild(s.text('',0,-12,148,ink))
  bob.addChild(s.puppet('elephant',0,0,389,false))
  const trunk=bob.addChild(s.prop('trunk',0,-8,144,164))
  trunk.anchor.set(.48,.055)
  const rock=gsap.to(bob,{y:-12,duration:1.2+i*.16,repeat:-1,yoyo:true,ease:'sine.inOut'})
  s.root.once('destroyed',()=>rock.kill())
  return {group,sign,mark,trunk,letter:'',done:false}
}

export default function StreamScene(s:Stage){
  const data=document.body.dataset
  const [sx,sy]=s.box('shore')
  const shore=s.root.addChild(new Graphics()).ellipse(sx,sy-21,189,47).fill('#d3d964')
  const [cx,cy,cw,ch]=s.box('cue')
  const cue=s.root.addChild(new Container())
  cue.position.set(cx,cy)
  cue.addChild(s.prop('banner',0,0,cw,ch))
  const name=cue.addChild(s.text('',0,-15,148))
  const icons=pictures.map(pic=>cue.addChild(s.prop(pic,0,-16,182,182)))
  const speaker=cue.addChild(new Graphics())
    .poly([-74,-38,-35,-38,6,-77,6,46,-35,8,-74,8]).fill('#235969')
  for(const n of [22,46])speaker.moveTo(n,-57).quadraticCurveTo(n+46,-14,n,28).stroke({color:'#235969',width:11,cap:'round'})
  const [dx,dy,dw]=s.box('deer'), [mx,my,mw]=s.box('mouse')
  const [bx,by,bw]=s.box('baby'),[fx,fy]=s.box('fly')
  const slots=letters.map((_,i)=>s.box('elephant'+i)[0])
  const herd=letters.map((_,i)=>elephant(s,i))
  const deer=s.puppet('deer',dx,dy,dw)
  const baby=s.puppet('baby',bx,by,bw)
  const mouse=s.puppet('mouse',mx,my,mw)
  const fly=s.root.addChild(new Graphics())
    .circle(0,0,62).fill({color:'#ffec61',alpha:.37}).circle(0,0,38).fill({color:'#ffdf21',alpha:.64})
    .ellipse(-19,-18,16,23).fill('#fffacd').ellipse(19,-18,16,23).fill('#fffacd')
    .circle(0,0,19).fill('#fbb632').stroke({color:ink,width:4}).circle(-6,-5,5).fill('#ffffff')
  fly.position.set(fx,fy)
  const hover=gsap.to(fly,{x:fx-80,y:fy-53,angle:28,duration:1.38,repeat:-1,yoyo:true,ease:'sine.inOut'})
  s.root.once('destroyed',()=>hover.kill())
  s.hit('fly',()=>{s.fx('chime');gsap.fromTo(fly.scale,{x:1.5,y:1.5},{x:1,y:1,duration:.62,overwrite:true})})
  streamLife(s)
  const cues = {
    easy: ['letter','letter','picture'],
    medium: ['letter','picture','sound'],
    hard: ['picture','sound','sound']
  }[getLevel()]
  let round=0,step=0,busy=false
  let target='', misses=0
  let order=[...letters]
  const cheer=()=>{
    if(busy)return
    gsap.fromTo(baby,{angle:0},{angle:14,repeat:3,yoyo:true,duration:.15,overwrite:'auto'})
    gsap.fromTo(mouse,{angle:0},{angle:-18,repeat:3,yoyo:true,duration:.15,overwrite:'auto'})
    prompt()
  }
  s.hit('baby',cheer)
  s.replayPrompt=prompt
  // Swap selected elephants into the bridge in the order the child finds them.
  // The remaining elephants stay tappable at their new, fixed positions.
  let lineup=herd.slice()
  const journeys:gsap.core.Timeline[]=[]
  s.root.once('destroyed',()=>{for(const movement of journeys)movement.kill()})
  function path(){
    const tween=gsap.timeline();journeys.push(tween);return tween
  }
  function prompt(){
    if(!busy)s.say((cues[round]==='letter'?'phonics':'sound')+target)
  }
  s.hit('cue',prompt);s.hit('deer',prompt);s.hit('mouse',cheer)
  slots.forEach((x,i)=>s.hit('elephant'+i,()=>choose(i)))
  function show(){
    busy=false
    misses=0
    target=order[step]
    const visual=letters.indexOf(target)
    name.visible=cues[round]==='letter'
    name.text=name.visible?target:''
    name.style.fill=color[visual]
    icons.forEach((item,i)=>item.visible=cues[round]==='picture'&&i===visual)
    speaker.visible=cues[round]==='sound'
    gsap.fromTo(cue.scale,{x:.8,y:.8},{x:1,y:1,ease:'back.out',duration:.45,overwrite:true})
    data.round=String(round+1)
    data.step=String(step+1);data.target='elephant'+lineup.findIndex(a=>a.letter===target)
    if(!round&&!step)s.say('streamIntro',()=>s.say('streamStart',prompt))
    else prompt()
  }
  function start(){
    step=0
    lineup=herd.slice()
    const first=Math.floor(Math.random()*3)
    const direction=Math.random()<.5?1:2
    lineup.forEach((a,i)=>{
      a.done=false;a.group.x=slots[i];a.group.alpha=1
      a.sign.visible=true
      a.letter=letters[(first+direction*i)%3]
      a.mark.text=a.letter;a.mark.style.fill=color[letters.indexOf(a.letter)]
    })
    // Each crossing covers all three sounds. Vary the order independently
    // of the banners, with no consecutive duplicate at a crossing boundary.
    const startOptions=letters.filter(letter=>letter!==target)
    const index=letters.indexOf(startOptions[Math.floor(Math.random()*startOptions.length)])
    const stride=Math.random()<.5?1:2
    order=letters.map((_,i)=>letters[(index+i*stride)%letters.length])
    show()
  }
  function choose(i:number){
    if(busy)return
    const a=lineup[i]
    if(a.done){prompt();return}
    if(a.letter!==target){
      gsap.fromTo(a.sign,{angle:-11},{angle:0,duration:.64,ease:'elastic.out(1,.23)',overwrite:true})
      // Contrast the sound the child chose with the requested sound.
      // Keep sound-only crossings auditory even when offering extra help.
      misses++
      s.say('phonics'+a.letter,()=>{
        if(misses===1){s.say('streamHint',prompt);return}
        const guide=speaker.visible?speaker:lineup.find(friend=>friend.letter===target)!.mark
        gsap.fromTo(guide.scale,{x:1,y:1},{x:1.18,y:1.18,duration:.32,yoyo:true,repeat:3,overwrite:true})
        prompt()
      })
      return
    }
    busy=true;data.target=''
    // Let the confirmation finish before asking for the next letter, even
    // on a slow connection. Movement and voice run concurrently.
    let landed=false, heard=false
    function advance(){
      if(!landed||!heard)return
      step++
      if(step===3)reachBank()
      else show()
    }
    s.say('phonics'+target,()=>{heard=true;advance()})
    const destination=slots[step]
    const other=lineup[step]
    a.done=true
    gsap.killTweensOf(a.sign,'angle')
    a.sign.angle=0
    gsap.fromTo(a.trunk,{angle:0},{angle:-103,duration:.40,repeat:1,yoyo:true,overwrite:true})
    gsap.to(a.sign,{alpha:0,duration:.24})
    if(i!==step){
      path().to(other.group,{x:slots[i],duration:.7,ease:'sine.inOut'})
        .to(other.group,{y:bodyY+103,duration:.35,yoyo:true,repeat:1},0)
      path().to(a.group,{x:destination,duration:.7,ease:'sine.inOut'})
        .to(a.group,{y:bodyY-48,duration:.35,repeat:1,yoyo:true},0)
      lineup[step]=a;lineup[i]=other
    }
    const hop=path()
    hop.to(deer,{x:destination,duration:.8,ease:'sine.inOut'},.40)
      .to(deer,{angle:9,y:stepY-96,duration:.4,ease:'power2.out'},.40)
      .to(deer,{angle:0,y:stepY,duration:.4,ease:'power2.in'},.80)
      .to(deer.scale,{x:.71,y:.71,duration:.6},.40)
    s.after(1.23,()=>{
      spray(s,destination,bodyY+102,step%2===0?-1:1)
      a.sign.visible=false;a.sign.alpha=1
      landed=true
      advance()
    })
  }
  function reachBank(){
    cue.visible=false
    path().to(deer,{x:bx-128,duration:.81,ease:'sine.inOut'})
      .to(deer,{y:stepY-45,duration:.34,ease:'power2.out'},0)
      .to(deer,{y:by+30,duration:.47,ease:'power2.in'},.34)
    s.after(.84,()=>{
      if(++round===3){reunion();return}
      s.fx('boing')
      // Pan to the next stretch of water as Munni bounds after the firefly.
      herd.forEach((a,i)=>{
        a.sign.visible=true
        path().to(a.group,{x:-290,y:bodyY+70,alpha:0,duration:.73,ease:'sine.in'})
          .set(a.group,{x:2200}).to(a.group,{x:slots[i],y:bodyY,alpha:1,duration:.73,ease:'sine.out'})
      })
      path().to(deer,{x:dx,y:dy,duration:1.1,ease:'sine.inOut'})
        .to(deer.scale,{x:1,y:1,duration:1},0)
      path().to(shore,{x:dx-bx,duration:.93,ease:'sine.inOut'}).set(shore,{x:425}).to(shore,{x:0,duration:.48})
      path().to(baby,{x:bx-592,y:by-93,duration:.45,ease:'sine.out'})
        .to(baby,{x:bx-496,y:by+22,duration:.32,ease:'sine.in'})
        .to(baby,{x:bx-233,y:by-199,duration:.36,ease:'sine.out'})
        .to(baby,{x:bx,y:by,duration:.36,ease:'sine.in'})
      s.after(1.5,()=>{cue.visible=true;start()})
    })
  }
  function reunion(){
    s.fx('trumpet')
    const [x,y,w,h]=s.box('rainbow')
    const mist=s.root.addChild(new Graphics())
    mist.zIndex=0
    s.root.setChildIndex(mist,1)
    for(const [i,tint] of ['#f57864','#ffa632','#ffe461','#60d798','#5feafa','#8299fe','#c48bea'].entries()){
      mist.moveTo(x-w/2,y+i*15).quadraticCurveTo(x,y-h+i*25,x+w/2,y+i*15)
        .stroke({color:tint,width:24,alpha:.9})
    }
    gsap.from(mist,{alpha:0,duration:.95})
    for(const a of herd){
      gsap.to(a.trunk,{angle:-127,duration:.46})
      for(let j=0;j<4;j++)s.after(.38+j*.57,()=>spray(s,a.group.x+92,bodyY-82,a.group.x>x?-1:1))
    }
    path().to(deer,{x:bx-131,y:by-27,duration:.6})
      .to(deer.scale,{x:.94,y:.94,duration:.6},0)
      .to(baby,{x:bx-4,y:by+13,duration:.6},0)
      .to(mouse,{x:bx-187,duration:1.12,ease:'sine.inOut'},0)
      .to(mouse,{y:by-346,duration:.61,ease:'power2.out'},0)
      .to(mouse,{y:by-194,duration:.51,ease:'power2.in'},.61)
      .to(mouse.scale,{x:.56,y:.56,duration:.65},0)
      .to(mouse,{angle:-14,duration:.26,repeat:3,yoyo:true})
    s.after(1.18,()=>s.say('streamEnd',()=>s.win()))
  }
  // Munni's first hop precedes the two wider crossings.
  path().from(baby,{x:bx-288,alpha:.38,duration:.94})
    .from(baby,{y:by-160,duration:.94,ease:'bounce.out'},0)
  start()
}
