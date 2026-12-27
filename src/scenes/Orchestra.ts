import { Assets, Container, Graphics, Sprite, Text } from 'pixi.js'
import { gsap } from 'gsap'
import { Howl } from 'howler'
import { audio } from '../engine/AudioManager'
import type { Stage } from '../engine/Stage'

const cast = [
  ['elephant','drum','#ff795e'], ['monkey','mallet','#ffcb42'],
  ['peacock','shake','#43dabb'], ['owl','bell','#c699ff']
]
const ink = '#542d26'
const rim = {width:7,color:ink}
const cream = '#ffedb2'

// A small set of instruments, each matched to one isolated acoustic recording.
function instrument(id:string,color:string) {
  const g=new Graphics()
  if(id==='drum'){
    g.moveTo(-92,-38).lineTo(92,-38).lineTo(74,52).quadraticCurveTo(0,94,-74,52)
      .closePath().fill(color).stroke(rim)
    for(let i=-2;i<=2;i++) g.moveTo(i*36,-28).lineTo(i*29,58).stroke({color:cream,width:8})
    g.ellipse(0,-39,93,34).fill(cream).stroke(rim).ellipse(0,-39,42,17).fill(ink)
  }else if(id==='mallet'){
    g.roundRect(-105,-29,210,68,18).fill('#b76a43').stroke(rim)
    for(let i=0;i<5;i++){
      const r=69-6*i
      g.roundRect(-105+i*43,-r,37,r*2,12).fill(['#ef6063','#ff9148',color,'#48cb99','#4aaad0'][i]).stroke(rim)
    }
    g.moveTo(94,62).lineTo(11,-15).stroke({color:ink,width:14})
      .circle(11,-15,22).fill(cream).stroke(rim)
  }else if(id==='shake'){
    g.ellipse(0,0,87,60).stroke({width:37,color:ink})
      .ellipse(0,0,87,60).stroke({width:24,color})
    for(let i=0;i<8;i++){
      const a=i*Math.PI/4
      g.circle(88*Math.cos(a),60*Math.sin(a),13).fill(cream).stroke({color:ink,width:4})
    }
  }else{
    g.circle(0,-62,23).fill('#f9ae34').stroke(rim)
      .moveTo(-83,44).quadraticCurveTo(-58,32,-55,-10).bezierCurveTo(-49,-89,49,-89,55,-10)
      .quadraticCurveTo(58,32,83,44).closePath().fill('#ffcf44').stroke(rim)
      .ellipse(0,44,83,24).fill('#b25d2c').stroke(rim)
      .circle(0,52,23).fill(cream).stroke(rim)
      .moveTo(-31,4).quadraticCurveTo(-30,-26,-17,-30).stroke({color:cream,width:10})
  }
  return g
}

export function makeBand(s:Stage){
  // Reuse the modal layer on subsequent visits. Sound remains reachable at top right.
  const band=s.hud.addChild(new Container())
  const [mx,my]=s.box('mute')
  const mute=s.hud.children.find(c=>c.x===mx && c.y===my)
  if(mute)s.hud.addChild(mute)
  band.addChild(new Sprite(Assets.get('./assets/backgrounds/finale.png')))
  band.addChild(new Graphics().rect(0,0,1920,1080).fill({color:'#10394b',alpha:.27}))
  band.addChild(s.panel(...s.box('bandHeader')))
  band.addChild(s.text('Tap the animals. They’ll play your rhythm back!',960,96,52))
  const targets=[s.hits.bind('bandWall',s.box('bandWall'),()=>{}),
    s.hits.bind('bandHeader',s.box('bandHeader'),()=>{})]
  const beats=Array.from({length:8},(_,i)=>{
    const group=band.addChild(new Container())
    group.position.set(442+148*i,253)
    group.addChild(new Graphics().roundRect(-61,-38,122,76,28).fill('#123e43')
      .stroke({color:cream,width:5}))
    const dots=cast.map(([, ,color],j)=>group.addChild(new Graphics()
      .circle((j-1.5)*26,0,11).fill(color)))
    return {group,dots}
  })
  const players=cast.map(([who,id,color],i)=>{
    const [x,y,w]=s.box(id)
    const actor=band.addChild(new Container())
    actor.position.set(x,y)
    actor.addChild(new Graphics().ellipse(0,200,194,61).fill(ink)
      .ellipse(0,190,191,57).fill(color).stroke({width:6,color:cream}))
    const friend=actor.addChild(s.puppet(who,0,-47,w*1.07,false))
    const toy=actor.addChild(instrument(id,color))
    toy.y=107
    const note=actor.addChild(new Graphics().ellipse(0,0,24,16).fill(color).stroke(rim)
      .moveTo(21,0).lineTo(21,-65).quadraticCurveTo(67,-53,53,-26).stroke({width:11,color:ink}))
    note.alpha=0
    const sound=new Howl({src:[import.meta.env.BASE_URL+'assets/audio/band/'+id+'.mp3'],volume:.58})
    let last=-Infinity
    const play=()=>{
      const now=performance.now()
      if(now-last<85)return
      last=now
      if(sound.state()==='loaded'){
        sound.stop()
        sound.play()
      }
      const side=i%2===0?1:-1
      gsap.fromTo(friend,{y:-93,angle:side*13},{angle:0,y:-47,duration:.38,ease:'bounce.out',overwrite:true})
      gsap.fromTo(toy,{angle:-side*18},{angle:0,duration:.37,ease:'elastic.out(1,.42)',overwrite:true})
      gsap.fromTo(note,{x:side*123,y:43,alpha:1},{x:side*165,y:-204,alpha:0,duration:.68,overwrite:true})
    }
    targets.push(s.hits.bind(id,s.box(id),()=>{
      if(!band.visible)return
      beats[current].dots[i].alpha=1
      play()
    }))
    return {play,sound}
  })
  let current=0,fast=false
  function tick(){
    beats[current].group.scale.set(1)
    current=(current+1)%beats.length
    beats[current].group.scale.set(1.16)
    beats[current].dots.forEach((dot,i)=>{if(dot.alpha===1)players[i].play()})
  }
  function silence(){players.forEach(p=>p.sound.stop())}
  function reset(){
    silence()
    current=0
    clock.restart()
    beats.forEach(({dots,group},i)=>{
      group.scale.set(i?1:1.16)
      dots.forEach(d=>d.alpha=.17)
    })
  }
  const controls:Container[]=[]
  function button(id:string,label:string,press:()=>void){
    const item=band.addChild(s.button(id,label,press))
    controls.push(item)
    targets.push(s.hits.children[s.hits.children.length-1])
    return item.children[1] as Text
  }
  const speed=button('tempo','Faster',()=>{
    fast=!fast
    clock.timeScale(fast?1.5:1)
    speed.text=fast?'Slower':'Faster'
  })
  button('clear','Clear',reset)
  function pause(){
    if(innerHeight>innerWidth||document.hidden)silence()
  }
  function close(){
    band.visible=false
    controls.forEach(c=>c.visible=false)
    targets.forEach(t=>t.visible=false)
    clock.pause()
    silence()
  }
  button('return','Back',close)
  // A GSAP clock follows the main game's portrait and tab suspension.
  const clock=gsap.to({}, {duration:.43,repeat:-1,paused:true,onRepeat:tick})
  window.addEventListener('resize',pause)
  document.addEventListener('visibilitychange',pause)
  s.root.once('destroyed',()=>{
    clock.kill()
    window.removeEventListener('resize',pause)
    document.removeEventListener('visibilitychange',pause)
    players.forEach(p=>p.sound.unload())
  })
  return ()=>{
    audio.stopVoice()
    reset()
    band.visible=true
    controls.forEach(c=>c.visible=true)
    targets.forEach(t=>t.visible=true)
  }
}
