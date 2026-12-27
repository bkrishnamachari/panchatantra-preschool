import {audio} from '../engine/AudioManager'
import { getLevel } from '../store/level'
import {Container,Graphics} from 'pixi.js'
import {gsap} from 'gsap'
import type {Stage} from '../engine/Stage'
import dialogue from '../data/dialogue.json'

const alphabet='ABCDEFGHIJKLMNOPQRSTUVWXYZ'
// Only present cards with a playable voice cue; full alphabet remains visible in the chorus.
const voiced=(sequence:string)=>[...sequence].filter(c=>('letter'+c) in dialogue).join('')
const ink='#512d2c', sun='#ffd353', paper='#fff8d9'

// Keep the least recently practised letters at the front of each deck across
// visits. Everything is in memory, so a new session begins with fresh decks.
function shuffle<T>(items:T[]){
  for(let i=items.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1))
    ;[items[i],items[j]]=[items[j],items[i]]
  }
  return items
}
const early=shuffle([...voiced(alphabet.slice(0,13))])
const late=shuffle([...voiced(alphabet.slice(13))])
function draw(deck:string[],n:number){
  const result=deck.splice(0,n)
  deck.push(...result)
  return result
}
function pitcher(s:Stage){
  const [x,y]=s.box('pitcher')
  const jug=s.root.addChild(new Graphics())
  jug.position.set(x,y)
  jug.ellipse(7,192,256,30).fill({color:'#403b38',alpha:.28})
    .ellipse(205,-17,118,116).stroke({width:58,color:ink})
    .ellipse(205,-17,118,116).stroke({width:38,color:'#e08143'})
    .moveTo(-148,-184).bezierCurveTo(-134,-93,-270,-131,-251,40)
    .quadraticCurveTo(-239,130,-135,186).quadraticCurveTo(0,207,135,186)
    .quadraticCurveTo(239,130,251,40).bezierCurveTo(270,-131,134,-93,148,-184)
    .closePath().fill('#d37744').stroke({width:10,color:ink})
    .roundRect(-188,-213,376,54,24).fill('#f3a758').stroke({width:9,color:ink})
    .ellipse(0,-202,188,26).fill('#773d2e').stroke({width:9,color:ink})
    .roundRect(-124,-137,248,288,75).fill('#9e492f').stroke({width:13,color:'#ffda8a'})
  for(const side of [-1,1]){
    for(let i=0;i<5;i++)jug.circle(side*(166+30*Math.sin(i*Math.PI/4)),(i-2)*44,10).fill(i%2?paper:sun)
  }
  const water=s.root.addChild(new Graphics())
  water.position.set(x,y+145)
  const mask=s.root.addChild(new Graphics()).roundRect(x-117,y-130,234,274,70).fill('#ffffff')
  water.mask=mask
  water.rect(-127,0,254,290).fill('#1da8b7')
    .ellipse(0,0,148,18).fill('#80eee8').stroke({color:'#cffbf3',width:6})
  for(let i=0;i<6;i++)water.circle(-69+i*24,46+(i%3)*29,8).fill('#96e8e2')
  return {jug,water,x,y}
}

function ambient(s:Stage,playing:()=>boolean){
  const mango=s.prop('ripeMango',...s.box('mango'))
  const squirrel=s.prop('squirrel',...s.box('squirrel'))
  const chime=s.prop('bambooChime',...s.box('chime'))
  const wing=s.prop('monarch',...s.box('monarch'))
  const home=mango.y
  s.hit('mango',()=>{
    if(!playing())return
    s.fx('boing')
    gsap.fromTo(mango,{y:home},{y:home+197,angle:21,ease:'bounce.out',duration:.84,repeat:1,yoyo:true,overwrite:true})
  })
  s.hit('squirrel',()=>{
    if(!playing())return
    s.fx('tap')
    gsap.fromTo(squirrel,{x:s.box('squirrel')[0],angle:0},{angle:24,x:s.box('squirrel')[0]+57,duration:.20,repeat:3,yoyo:true,overwrite:true})
  })
  s.hit('chime',()=>{
    if(!playing())return
    s.fx('chime')
    gsap.fromTo(chime,{angle:27},{angle:0,ease:'elastic.out(1,.24)',duration:1.65,overwrite:true})
  })
  s.hit('monarch',()=>{
    if(!playing())return
    s.fx('flute')
    gsap.fromTo(wing,{x:s.box('monarch')[0],y:s.box('monarch')[1],angle:0},
      {x:s.box('monarch')[0]+138,y:s.box('monarch')[1]-102,angle:31,duration:.48,repeat:1,yoyo:true,overwrite:true})
    gsap.fromTo(wing.scale,{x:s.box('monarch')[2]/400},{x:.12,duration:.12,repeat:7,yoyo:true,overwrite:true})
  })
  return [mango,squirrel,chime,wing]
}

export default function OrchardScene(s:Stage){
  const {jug,water,x:rimX,y:jugY}=pitcher(s)
  const rimY=jugY-201
  const details=ambient(s,()=>!singing)
  const birds=[0,1,2].map(i=>s.prop('songbird',...s.box('bird'+i)))
  birds[0].tint='#d9ffac'; birds[2].tint='#ffbcc3'
  const [homeX,homeY,size]=s.box('crow')
  const crow=s.puppet('crow',homeX,homeY,size)
  const level=getLevel()
  let round=0, step=0, busy=false, singing=false
  let sequence:string[]=[], options:string[]=[]
  const practised:string[]=[]
  let misses=0
  function hop(i:number){
    const bird=birds[i],y=s.box('bird'+i)[1]
    gsap.fromTo(bird,{y,angle:0},{y:y-34,angle:i===1?-17:17,duration:.22,repeat:1,yoyo:true,overwrite:true})
  }
  birds.forEach((_,i)=>s.hit('bird'+i,()=>{
    if(busy)return
    hop(i)
    // Invite the child to listen again without covering up the letter.
    repeat()
  }))
  const moves:gsap.core.Timeline[]=[]
  const data=document.body.dataset
  s.root.once('destroyed',()=>{
    for(const move of moves)move.kill()
  })
  const slots=Array.from({length:4},(_,i)=>{
    const [x,y]=s.box('slot'+i)
    const frame=s.root.addChild(new Graphics())
    frame.position.set(x,y)
    const stamp=s.text('',x,y,94,ink)
    s.hit('slot'+i,()=>{
      if(busy)return
      gsap.fromTo(stamp.scale,{x:1.18,y:1.18},{x:1,y:1,duration:.4,overwrite:true})
      if(i===step)repeat()
      else s.say('letter'+sequence[i],repeat)
    })
    return {frame,stamp}
  })
  function repeat(){
    if(!busy)s.say('letter'+sequence[step])
  }
  s.replayPrompt=repeat
  s.hit('pitcher',repeat);s.hit('crow',repeat)
  const stones=Array.from({length:5},(_,i)=>{
    const id='stone'+i
    const [x,y,w,h]=s.box(id)
    const group=s.root.addChild(new Container())
    group.position.set(x,y)
    group.addChild(s.prop('pebble',0,0,w,h))
    const text=group.addChild(s.text('',0,3,133,'#382848'))
    s.hit(id,()=>pick(i))
    return {group,text,x,y}
  })
  function display(){
    misses=0
    slots.forEach(({frame,stamp},i)=>{
      const on=step===i
      frame.clear().roundRect(-77,-74,154,161,44).fill(ink)
        .roundRect(-77,-80,154,157,43).fill(on?sun:step>i?'#21756c':paper)
        .stroke({width:8,color:ink})
      if(on)frame.roundRect(-67,-69,134,136,35).stroke({color:paper,width:7})
      stamp.text=level==='hard' && round===2?sequence[i].toLowerCase():sequence[i]
      stamp.style.fill=i<step?paper:ink
    })
    data.step=String(step+1)
    data.target='stone'+options.indexOf(sequence[step])
    gsap.fromTo(slots[step].stamp.scale,{x:.80,y:.80},{x:1,y:1,duration:.57,ease:'back.out',overwrite:true})
  }
  function start(){
    step=0; busy=singing=false
    data.round=String(round+1)
    // Revisit two familiar shapes in lower case and add two fresh sounds.
    if(!round)sequence=draw(early,4)
    else if(round===1)sequence=shuffle([...draw(early,2),...draw(late,2)])
    else sequence=shuffle([...shuffle(practised).slice(0,2),...draw(late,2)])
    practised.push(...sequence)
    options=[...sequence]
    if(level==='hard' || (round && level==='medium')){
      const others=[...voiced(alphabet)].filter(c=>!sequence.includes(c))
      options.push(others[Math.floor(Math.random()*others.length)])
    }
    shuffle(options)
    if(sequence.join('')===options.join(''))options.push(options.shift()!)
    stones.forEach(({group,x,y,text},i)=>{
      group.visible=i<options.length
      if(!group.visible)return
      group.position.set(x,y);group.angle=0;group.scale.set(1)
      const lower = level==='medium' ? round===2 : level==='hard' && round===1
      text.text=lower?options[i].toLowerCase():options[i]
    })
    water.y=jugY+116
    display()
    if(!round)s.say('orchardIntro',()=>s.say('orchardStart',repeat))
    else repeat()
  }
  function pick(i:number){
    const {group,x,y}=stones[i]
    if(busy||!group.visible)return
    if(options[i]!==sequence[step]){
      s.fx('tap')
      gsap.fromTo(group,{angle:-12},{angle:0,duration:.68,ease:'elastic.out(1,.23)',overwrite:true})
      // Name the chosen pebble first, then contrast it with the target.
      // Add a visual clue sooner for beginners without moving the hit areas.
      misses++
      s.say('letter'+options[i],()=>{
        if(misses < (level==='easy'?1:level==='medium'?2:3)){s.say('orchardHint',repeat);return}
        const answer=stones[options.indexOf(sequence[step])]
        for(const stamp of [slots[step].stamp,answer.text]){
          gsap.fromTo(stamp.scale,{x:1,y:1},{x:1.18,y:1.18,duration:.3,repeat:3,yoyo:true,overwrite:true})
        }
        repeat()
      })
      return
    }
    busy=true; data.target=''
    gsap.killTweensOf(group)
    group.angle=0
    s.say('letter'+sequence[step])
    s.fx('good')
    const flight=gsap.timeline()
    moves.push(flight)
    s.root.addChild(crow,group)
    // The stone travels directly below the beak until release over the pitcher.
    const flightY=rimY-68
    flight.to(crow,{x,y:y-116,angle:-13,ease:'sine.inOut',duration:.55})
      .to(crow.scale,{x:.54,y:.54,duration:.55},0)
      .to(group.scale,{x:.39,y:.39,duration:.30},.25)
      .to(group,{y:y-60,duration:.26},.29)
      .to(crow,{x:rimX,y:flightY-56,angle:0,duration:.90,ease:'sine.inOut'},.55)
      .to(group,{x:rimX,y:flightY,duration:.90,ease:'sine.inOut'},.55)
      .to(group,{y:rimY+56,duration:.34,ease:'power2.in'},1.45)
      .to(group.scale,{x:0,y:0,duration:.22},1.57)
      .to(water,{y:jugY+115-60*(step+1),duration:.45,ease:'sine.out'},1.8)
      .to(crow,{x:homeX,y:homeY,duration:.78,ease:'sine.inOut'},1.62)
      .to(crow.scale,{x:1,y:1,duration:.78},1.62)
    s.after(1.79,()=>{
      group.visible=false;s.fx('plunk')
      if(step<3)hop(step)
      else birds.forEach((_,i)=>s.after(i*.10,()=>hop(i)))
      for(const dir of [-1,1])for(let k=0;k<4;k++){
        const drop=s.root.addChild(new Graphics()).circle(0,0,11-k).fill('#b5fdfa')
        drop.position.set(rimX,rimY)
        gsap.to(drop,{x:rimX+dir*(48+k*19),y:rimY-130+k*19,alpha:0,duration:.54})
        s.after(.60,()=>drop.destroy())
      }
    })
    s.after(2.47,()=>{
      step++
      if(step<4){busy=false;display();repeat();return}
      const drink=gsap.timeline();moves.push(drink)
      drink.to(crow,{x:rimX-102,y:rimY-39,angle:21,duration:.72})
        .to(crow.scale,{x:.63,y:.63,duration:.72},0)
        .to(crow,{y:rimY+12,duration:.24,repeat:3,yoyo:true},.72)
        .to(water,{y:jugY+90,duration:1},.72)
        .to(crow,{x:homeX,y:homeY,angle:0,duration:.7},1.73)
        .to(crow.scale,{x:1,y:1,duration:.7},1.73)
      s.after(.93,()=>s.fx('splash'))
      s.after(2.5,chorus)
    })
  }
  function chorus(){
    singing=true;data.target='singSkip'
    const thisRound=round
    const cue='Listen to the alphabet. Tap a letter to hear it again.'
    s.silentCaption(cue)
    s.music('alphabet')
    for(const {group} of stones)group.visible=false
    const scenery=[jug,water,...details,...slots.flatMap(({stamp,frame})=>[stamp,frame])]
    for(const prop of scenery)prop.visible=false
    const [perchX,perchY,perchSize]=s.box('perch')
    crow.position.set(perchX,perchY)
    crow.scale.set(perchSize/size)
    const sheet=s.root.addChild(new Container())
    sheet.addChild(s.panel(...s.box('verse')))
    const [x,y,w,h]=s.box('verse')
    const [nx,ny,nw]=s.box('note')
    sheet.addChild(new Graphics().circle(nx,ny,nw*.49).fill(sun).stroke({width:11,color:ink}))
    const current=sheet.addChild(s.text('A',nx,ny,172))
    const letters=[...alphabet].map((letter,i)=>sheet.addChild(s.text(letter,x+(i%13-6)*(w-72)/13,y+(i<13?-1:1)*h*.225,99)))
    const dance=gsap.timeline({repeat:-1,yoyo:true})
    moves.push(dance)
    dance.to(crow,{angle:10,y:perchY-24,duration:.25,ease:'sine.inOut'},0)
    for(const [i,bird] of birds.entries()){
      s.root.addChild(bird)
      gsap.killTweensOf(bird)
      const [bx,by]=s.box('chorus'+i)
      bird.position.set(bx,by)
      dance.to(bird,{y:by+(i%2?27:-27),angle:i%2?-18:17,duration:.25,ease:'sine.inOut'},0)
    }
    // Advance on actual audio completion, including after an orientation pause.
    let index=0, speaking=false, pending:number|undefined, timer=0
    const active=()=>singing && thisRound===round && !s.root.destroyed
    function nameLetter(i:number){
      if(!active())return
      if(speaking){pending=i;return}
      const token=++timer
      speaking=true
      letters[index].style.fill='#264653'
      index=i
      const letter=letters[i]
      current.text=letter.text
      letter.style.fill='#c94e2c'
      gsap.fromTo(letter.scale,{x:1.24,y:1.24},{x:1,y:1,duration:.38,overwrite:true})
      data.alphabet=letter.text
      s.say('letter'+letter.text,()=>{
        if(!active())return
        speaking=false
        if(pending!==undefined){
          const requested=pending
          pending=undefined
          nameLetter(requested)
          return
        }
        s.after(i===25?1.4:.17,()=>{
          if(!active()||timer!==token)return
          if(i===25)finish()
          else nameLetter(i+1)
        })
      },cue)
    }
    const buttons=letters.map((letter,i)=>s.hits.bind('abc'+letter.text,
      [letter.x,letter.y,(w-72)/13,h*.44],()=>nameLetter(i)))
    buttons.push(s.hits.bind('note',s.box('note'),()=>nameLetter(index)))
    nameLetter(0)
    const skip=s.button('singSkip','Continue',finish)
    const hit=s.hits.children.at(-1)!
    function finish(){
      if(!singing||thisRound!==round)return
      singing=false;data.target=''
      delete data.alphabet
      buttons.forEach(button=>button.destroy())
      skip.visible=hit.visible=false
      audio.playLocation();dance.kill()
      for(const [i,bird] of birds.entries()){
        const [bx,by]=s.box('bird'+i)
        bird.angle=0;bird.position.set(bx,by)
      }
      crow.position.set(homeX,homeY);crow.scale.set(1);crow.angle=0
      for(const letter of letters)gsap.killTweensOf(letter.scale)
      sheet.destroy({children:true})
      for(const prop of scenery)prop.visible=true
      if(++round<3)start()
      else s.say('orchardEnd',()=>s.win())
    }
    s.root.once('destroyed',()=>{delete data.alphabet})
  }
  start()
}
