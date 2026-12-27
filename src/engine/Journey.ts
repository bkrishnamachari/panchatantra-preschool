import {Assets,Container,Graphics,Sprite} from 'pixi.js'
import {gsap} from 'gsap'
import {audio} from './AudioManager'
import type {Stage} from './Stage'
import {travelers} from './Travelers'
import {store} from '../store/gameStore'
import soundtrack from '../data/travel.json'

const tracks:Record<string,{duration:number,cues:{start:number,end:number,text:string,speaker:string}[]}>=soundtrack
const stops:Record<string,[string,string,string]>={
  river:['Jamun Riverbank','monkey','berry'],
  courtyard:['Potter’s Courtyard','jackal','pot'],
  pond:['Lotus Pond','tortoise','lotusPink'],
  glade:['Peacock’s Glade','peacock','fan'],
  orchard:['Mango Orchard','crow','ripeMango'],
  stream:['Stepping-Stone Stream','elephant','riverFern'],
  hollow:['Owl’s Hollow','owl','star'],
  canopy:['Banyan Canopy','lion','canopyLeaf']
}
export const hostFor=(route:string)=>stops[route][1]
const background=(key:string)=>'./assets/backgrounds/'+key+'.png'
export const trailPaths=['hills','tree','flowers','boughs','path'].map(k=>background('trail-'+k))
const clamp=(n:number)=>Math.max(0,Math.min(1,n))
const smooth=(n:number)=>clamp(n)**2*(3-2*clamp(n))

// Each plane has its own repeat distance. Integer pixels avoid one-pixel seams on tablets.
function trail(s:Stage,route:string,home:boolean,short:boolean){
  function art(name:string,x:number,y:number){
    const sprite=s.root.addChild(new Sprite(Assets.get(background('trail-'+name))))
    sprite.position.set(x,y)
    return sprite
  }
  const hills=art('hills',0,0)
  hills.width=2520;hills.height=1080
  const land=s.root.addChild(new Sprite(Assets.get(background(route))))
  land.width=1920;land.height=1080
  const trees=[0,1,2].map(()=>art('tree',0,-40))
  const road=[0,1,2].map(()=>art('path',0,600))
  const roof=[0,1,2].map(()=>art('boughs',0,-42))
  const shadow=s.root.addChild(new Graphics()).ellipse(0,0,231,32).fill({color:'#673723',alpha:.23})
  const stones=route==='stream'&&!home?[1060,1250,1440,1630,1820].map(x=>{
    const rock=s.prop('pebble',x,857,245,105)
    return rock
  }):[]
  const pair=travelers()
  s.root.addChild(pair.group)
  pair.group.scale.set(home?-1.06:1.06,1.06)
  const shade=s.root.addChild(new Graphics()).rect(0,0,1920,1080).fill('#21245a')
  const flowers=[0,1,2].map(()=>art('flowers',0,888))
  function scroll(tiles:Sprite[],speed:number,distance:number,width:number,offset=0){
    const dx=Math.round((distance*speed+offset)%width)
    tiles.forEach((a,i)=>a.x=i*width-dx)
  }
  return (time:number,walk:number,arrival:number,speaker:string)=>{
    const distance=home?(short?235:730)*(1-walk):1260*walk
    hills.x=-Math.round(distance*.4)
    land.alpha=arrival
    scroll(trees,.72,distance,1870,590)
    for(const t of trees) t.alpha=1-arrival
    scroll(road,1,distance,1919)
    scroll(roof,1.22,distance,1439)
    scroll(flowers,1.52,distance,1439)
    shade.alpha=route==='hollow'?.29*(1-arrival):0
    pair.group.position.set(home?1050-(short?255:510)*walk:422+266*walk,856)
    shadow.position.set(pair.group.x,856)
    for(const rock of stones)rock.alpha=arrival
    pair.pose(time,walk<1,speaker,stones.length?clamp((time-9.4)/1.4):0)
  }
}

// Stage each host's entrance independently of frame rate and of audio buffering.
function encounter(s:Stage,route:string,home:boolean){
  const [,who,prop]=stops[route]
  const size=route==='elephant'?490:474
  const shade=s.root.addChild(new Graphics()).ellipse(0,0,191,26).fill({color:'#492511',alpha:.21})
  const sleeping=route==='canopy'&&!home
  const friend=sleeping?s.root.addChild(new Container()):s.puppet(who,0,0,size,false)
  if(sleeping){
    for(const part of ['body','head','eyes_closed','mouth_X']){
      const layer=friend.addChild(new Sprite(Assets.get('./assets/characters/lion/'+part+'.png')))
      layer.width=layer.height=size;layer.anchor.set(.5)
    }
  }
  const toys=Array.from({length:route==='glade'?42:route==='courtyard'?4:9},(_,i)=>{
    if(route==='glade')return s.root.addChild(new Graphics()).roundRect(-4,-18,8,36,4).fill(i%2?'#49bcea':'#8bfcff')
    return s.prop(prop,0,0,135,135)
  })
  const dust=Array.from({length:17},(_,i)=>s.root.addChild(new Graphics())
    .circle(0,0,14+i%5*11).fill(route==='courtyard'?'#6571ec':'#ffcd44'))
  const flyer=s.prop(route==='pond'?'pondDragonfly':route==='hollow'?'star':route==='stream'?'bee':'butterfly',0,0,133,133)
  const glow=s.root.addChild(new Graphics()).circle(0,0,73).fill({color:'#ffdf51',alpha:.32})
    .circle(0,0,45).fill({color:'#fff75d',alpha:.48}).circle(0,0,24).fill('#fff8b3')
  const accents=Array.from({length:3},(_,i)=>s.text(route==='canopy'?'Z':route==='hollow'?'hoo':'♪',0,0,72+i*9,'#fff4af'))
  accents.forEach(a=>{a.style.stroke={color:'#532936',width:7}})
  let chirps=0
  const followers=['monarch','bee','pondDragonfly'].map(k=>s.prop(k,0,0,83,83))
  const ping=s.hits.bind('flutter',[0,0,185,185],()=>{
    chirps=chirps%4+1
    s.fx(chirps%2?'boing':'good')
    gsap.fromTo(flyer,{rotation:0},{rotation:Math.PI*2,duration:.6,overwrite:true})
  })
  let played=false
  return (t:number,beat:number,walk:number)=>{
    const u=t-beat
    const enter=smooth((u+.85)/1.15)
    const x=home?1510+walk*890:2200-(route==='stream'?572:773)*enter
    const y=858-size*.46
    shade.position.set(x,850)
    friend.position.set(x,y-135*Math.sin(enter*Math.PI)-Math.abs(18*Math.sin(t*3)))
    friend.angle=home?12*Math.sin(t*6):route==='courtyard'?-360*enter:Math.sin(t*3)*6
    if(!home&&route==='canopy')friend.angle=enter*25+6*Math.sin(t*4)
    if(!home&&route==='orchard')friend.y-=125+72*Math.sin(t*3)
    if(!home&&route==='pond')friend.y-=Math.abs(Math.sin(t*4))*62
    if(!home&&route==='hollow')friend.y-=106+22*Math.sin(t*4)
    flyer.position.set((home?840:1110)+200*Math.sin(t*1.4),346+89*Math.sin(t*2.8))
    flyer.scale.x=Math.abs(flyer.scale.y)*(.35+.65*Math.abs(Math.cos(t*9)))
    glow.visible=!home&&route==='stream'
    if(glow.visible){
      flyer.position.set(980+119*Math.sin(t*3)+720*smooth((u-.2)/2),375+131*Math.sin(t*2))
      glow.position.set(flyer.x-34,flyer.y+9);glow.alpha=.77+.21*Math.sin(t*9)
    }
    accents.forEach((a,i)=>{
      const k=(t*.52+i/3)%1
      a.visible=!home&&u>.55&&['canopy','pond','hollow'].includes(route)
      a.alpha=Math.sin(k*Math.PI)
      a.position.set(x-172-132*k+35*Math.sin(t*5),friend.y-24-240*k)
      a.angle=13*Math.sin(5*k)
    })
    ping.position.copyFrom(flyer.position)
    flyer.visible=ping.visible=home||u<.7||route==='stream'
    followers.forEach((a,i)=>{
      a.visible=flyer.visible&&i<chirps&&chirps!==4
      a.position.set(flyer.x+110*(i+1),flyer.y+75*Math.sin(4*t+i*1.8))
      a.angle=27*Math.sin(t*5+i)
    })
    if(!home&&u>.28&&!played){
      played=true
      s.fx(['stream','pond','glade'].includes(route)?'splash':'boing')
    }
    dust.forEach((d,i)=>{
      const p=clamp((u-.27-i*.014)/1.24)
      d.visible=!home&&p>0&&p<1
      d.position.set(x+Math.cos(i*2.4)*(65+320*p),717-320*p+145*Math.sin(i*2.4))
      d.alpha=.82*(1-p);d.scale.set(.3+p*1.2)
    })
    toys.forEach((a,i)=>{
      const v=u+.74-i*.13
      a.visible=!home && (route==='glade'?u>-.6:v>=0)
      if(!a.visible)return
      const p=clamp(v/1.55)
      a.rotation=v*(i%2?1:-1)
      switch(route){
        case 'courtyard':
          a.position.set(1860-(750-i*257)*p,790-(460-i*30)*Math.abs(Math.sin(p*Math.PI*2))*(1-p))
          a.rotation=(1-p)*Math.PI*3+.18*(i-2)
          break
        case 'river':
          a.position.set(2010-p*(1010-i*96),815-223*(1-p)*Math.abs(Math.sin(p*9)))
          a.width=a.height=95
          if(i===0){
            const land=clamp((u+1.24)/1.15)
            a.position.set(1580-644*land,752-262*land-318*Math.sin(land*Math.PI))
            a.width=a.height=78
            a.rotation=land*6.28
          }
          break
        case 'orchard':
          a.position.set(980+i*99,104+688*p*p-88*Math.abs(Math.sin(v*4))*(1-p))
          a.rotation=Math.sin(v*3)*.4
          if(i===0){
            const drop=clamp((u+.7)/1.3)
            a.position.set(536+64*drop,172+344*drop*drop)
            a.width=a.height=111
          }
          break
        case 'glade':
          a.visible=true;a.rotation=.22
          a.position.set((i*287)%1920,158+((t*630+i*223)%800))
          break
        case 'pond':
          a.position.set(1020+i*109,820-48*Math.sin(t*3+i));a.rotation=.16*Math.sin(t*2+i)
          break
        case 'stream':
          a.position.set(1500+i*54,908);a.rotation=.4*Math.sin(4*t+i)
          break
        case 'hollow':
          a.position.set(182+i*190,254+41*Math.sin(t*2+i));a.alpha=.7+.28*Math.sin(t*4+i)
          break
        case 'canopy':
          a.position.set(1260+i*62+140*Math.sin(v*3),174+640*p)
          break
      }
    })
  }
}

export function journey(s:Stage,route:string,home:boolean,won:boolean){
  const key=(home?'back-':'trip-')+route
  const track=tracks[key]
  const short=home&&!won
  const repeat=!home&&store.getState().completedGames.includes(route)
  const start=repeat?6.25:0
  const duration=short?3:track.duration
  const title=home?'Back to the crossroads':stops[route][0]
  const move=trail(s,route,home,short)
  const greet=encounter(s,route,home)
  const ribbon=s.panel(990,94,1320,128,'#fff8dd')
  const caption=s.text(title,990,94,51)
  const letters=s.hud.addChild(new Container())
  letters.addChild(ribbon,caption)
  const sparkles=Array.from({length:12},(_,i)=>{
    const dot=s.root.addChild(new Graphics()).star(0,0,4,10+i%4*4).fill('#fff7a3')
    return dot
  })
  s.mount()
  return new Promise<number>(resolve=>{
    let done=false
    const progress={seconds:start}
    const clock=gsap.to(progress,{seconds:duration+5,duration:duration-start+5,ease:'none',onComplete:finish})
    function finish(){
      if(done)return
      done=true
      clock.kill()
      gsap.ticker.remove(update)
      s.root.eventMode='none'
      delete document.body.dataset.journey
      delete document.body.dataset.speaker
      // Outward mixes start the location recording at 5.5 seconds.
      // Continue at that position, or play from the top after an early skip.
      const elapsed=audio.musicTime(key) || Math.min(progress.seconds,duration)
      resolve(home ? 0 : Math.max(0,Math.min(duration,elapsed)-5.5))
    }
    function update(){
      if(done||gsap.globalTimeline.paused())return
      const seconds=short?progress.seconds:audio.musicTime(key)
      const time=seconds>0?seconds:progress.seconds>start+2?progress.seconds-2:start
      if(time>=duration){finish();return}
      const walk=clamp(time/(home?duration-.3:8.6))
      const arrival=home?1-smooth(time/2.2):smooth((time-6.6)/2.2)
      const line=short?undefined:track.cues.find(c=>time>=c.start&&time<c.end)
      const speaker=line?.speaker??''
      document.body.dataset.speaker=speaker
      const label=short?title:track.cues.filter(c=>time>=c.start).at(-1)?.text??title
      if(caption.text!==label){
        caption.text=label
        caption.scale.set(1)
        caption.scale.set(Math.min(1,1240/caption.width))
      }
      move(time,walk,arrival,speaker)
      greet(time,home?0:8.5,walk)
      sparkles.forEach((a,i)=>{
        a.position.set(72+i*162+40*Math.sin(time+i),344+220*Math.sin(time*.7+i*4))
        a.alpha=.48+.47*Math.sin(time*3+i)
      })
    }
    document.body.dataset.journey=key
    s.button('skip','Skip',finish)
    if(short)audio.playMusic('forest')
    else audio.playMusic(key,finish,start)
    update()
    gsap.ticker.add(update)
    gsap.from(s.root,{alpha:0,duration:.24})
  })
}
