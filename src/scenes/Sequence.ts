import { Container, Graphics } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'
import { getLevel } from '../store/level'

export function sequence(s:Stage, finish:()=>void) {
  const level=getLevel()
  const size={easy:3,medium:4,hard:5}[level]
  const numbers=Array.from({length:size},(_,i)=>i+1)
  for(let i=size-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1))
    ;[numbers[i],numbers[j]]=[numbers[j],numbers[i]]
  }
  if(numbers.every((n,i)=>n===i+1)) numbers.reverse()

  const data=document.body.dataset
  delete data.bunches
  const [cx,cy,width,height]=s.box('sequenceRail')
  const gap=width/5
  const slot=(number:number)=>cx+(number-(size+1)/2)*gap
  const rail=s.panel(cx,cy,size*gap+12,height,'#5e3863')
  for(let n=1;n<=size;n++){
    rail.circle(slot(n)-cx,0,53).fill('#43234a').stroke({color:'#daa658',width:4})
  }
  const guide=s.text('1',slot(1),cy,88,'#fff0b5')
  const ring=s.root.addChild(new Graphics()).circle(0,0,55).stroke({width:9,color:'#fff792'})
  ring.position.set(slot(1),cy)
  gsap.to(ring.scale,{x:1.09,y:1.09,duration:.58,repeat:-1,yoyo:true})

  let next=1, locked=false, misses=0
  const cards=numbers.map((n,i)=>{
    const id='sequence'+size+'_'+i
    const [x,y,w,h]=s.box(id)
    const group=s.root.addChild(new Container())
    group.position.set(x,y)
    const paper=group.addChild(new Graphics())
    paper.roundRect(-w/2,-h/2+9,w,h,60).fill('#67402a')
      .roundRect(-w/2,-h/2,w,h,60).fill('#fff6d6').stroke({width:7,color:'#58335d'})
      .roundRect(-w/2+10,-h/2+10,w-20,h-20,50).stroke({width:5,color:'#f2bf57'})
    // One berry per count, in rows of at most three.
    for(let j=0;j<n;j++) {
      const row=Math.floor(j/3)
      const count=Math.min(n-row*3,3)
      const dx=(j%3-(count-1)/2)*74
      const dy=n>3?-97+row*78:-57
      const side=n<3?111:94
      group.addChild(s.prop('berry1',dx,dy,side,side))
    }
    group.addChild(new Graphics()).circle(0,80,54).fill('#642e70')
    const numeral=group.addChild(s.text(String(n),0,80,94,'#fffbe5'))
    gsap.from(group.scale,{x:.72,y:.72,duration:.39,delay:i*.04,ease:'back.out'})
    s.hit(id,()=>choose(i))
    return {id,group,numeral,n}
  })

  function ready() {
    locked=false
    data.target=cards.find(c=>c.n===next)!.id
    ring.x=guide.x=slot(next)
    guide.text=next===1||level==='easy'?String(next):'?'
    guide.visible=ring.visible=true
  }
  function help() {
    if(locked||next>size)return
    const card=cards.find(c=>c.n===next)!
    guide.text=String(next)
    gsap.fromTo(card.group.scale,{x:1,y:1},{x:1.07,y:1.07,repeat:3,yoyo:true,duration:.25,overwrite:true})
    s.say(next===1?'sequencePrompt':'sequenceHint')
  }
  s.replayPrompt=help
  s.hit('sequenceRail',help)

  function choose(i:number) {
    const {n,group,numeral}=cards[i]
    if(locked||n<next)return
    if(n!==next) {
      gsap.fromTo(group,{angle:-6},{angle:0,duration:.65,ease:'elastic.out',overwrite:true})
      if(++misses>=2||level==='easy')help()
      else s.say('sequenceHint')
      return
    }
    locked=true
    data.target=''
    guide.visible=ring.visible=false
    misses=0
    gsap.killTweensOf([group,group.scale])
    group.visible=false
    s.root.addChild(numeral)
    numeral.position.set(group.x,group.y+80)
    // Allow the whole number to finish, even if the animation ends earlier.
    let done=0
    function advance(){
      if(++done!==2)return
      if(++next<=size)ready()
      else {
        ring.visible=false
        s.fx('good')
        cards.forEach(({numeral,n})=>gsap.to(numeral,{y:cy-22,yoyo:true,repeat:1,delay:n*.08,duration:.18}))
        s.after(.64,finish)
      }
    }
    gsap.to(numeral,{x:slot(n),y:cy,duration:.53,ease:'back.out(1.1)',onComplete:advance})
    s.say('name'+n,advance)
  }
  ready()
  s.say('sequencePrompt')
}
