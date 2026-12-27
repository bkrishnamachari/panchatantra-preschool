import { Container, Graphics } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'

type Config = {
  kind: 'pond' | 'canopy'
  decks: string[]
  guide: string
  collect: (x:number, y:number, count:number) => void
  finish: () => void
}

function shuffled(text: string) {
  const cards = [...text, ...text]
  for (let i = cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[cards[i],cards[j]]=[cards[j],cards[i]]
  }
  return cards
}

// Timelines created in pointer handlers must end when a child leaves the scene.
export function timeline(s:Stage) {
  const t = gsap.timeline()
  const stop = () => t.kill()
  s.root.once('destroyed', stop)
  t.eventCallback('onComplete', () => s.root.off('destroyed', stop))
  return t
}

export function matching(s: Stage, config: Config) {
  const pond = config.kind === 'pond'
  const d = document.body.dataset
  d.matchScene=config.kind
  const [mx,my,mw,mh] = s.box('roundBadge')
  s.panel(mx,my,mw,mh,'#fff4d9')
  const label = s.text('',mx,my,43)
  const board = s.root.addChild(new Container())
  const targets: Container[] = []
  let locked = true
  let collected = 0
  function lock(value:boolean) {
    locked = value
    d.ready = value ? 'no' : 'yes'
  }
  function removeBoard() {
    for (const target of targets.splice(0)) target.destroy({children:true})
    board.removeChildren().forEach(c => c.destroy({children:true}))
  }
  function revealCard(id:string, text:string, index:number) {
    const [x,y,size] = s.box(id)
    const card = board.addChild(new Container())
    card.position.set(x,y)
    const side = size * .95
    if (pond) {
      card.addChild(s.prop('lotusPad',0,side*.19,side*1.1,side*.64))
    } else {
      // Each leaf stays attached to a branch even in the three-row layout.
      const cord=board.addChild(new Graphics())
      cord.moveTo(x,y-size*.46-28).lineTo(x,y-size*.37).stroke({width:7,color:'#714428'})
    }
    const closed = card.addChild(s.prop(
      pond ? (index%2?'lotusPink':'lotusWhite') : 'canopyLeaf',0,0,side,side))
    const face = card.addChild(new Container())
    face.addChild(s.prop(pond?'lotusBloom':'canopyFlip',0,0,side,side))
    face.addChild(s.text(text,0,-side*(pond ? .079 : .024),side*(pond ? .385 : .4),'#48274b'))
    if (pond) {
      const count=Number(text)
      const dots = face.addChild(new Graphics())
      for (let i=0;i<count;i++){
        const inRow = Math.min(5,count-5*Math.floor(i/5))
        dots.circle((i%5-(inRow-1)/2)*side*.076,side*(.106+.072*Math.floor(i/5)),side*.029).fill('#264653')
      }
    }
    face.visible = false
    const check = card.addChild(new Graphics())
    check.position.set(side*.302,side*.274)
    check.circle(0,0,side*.103).fill('#146b57').stroke({width:4,color:'#fff9dc'})
      .moveTo(-side*.048,0).lineTo(-side*.01,side*.038).lineTo(side*.052,-side*.046)
      .stroke({width:7,color:'#fff9dc',cap:'round',join:'round'})
    check.visible=false
    function turn(open:boolean) {
      face.visible=open
      closed.visible=!open
      if(pond){
        gsap.fromTo(card.scale,{x:.29,y:.29},{x:1,y:1,duration:.4,ease:'back.out(1.65)',overwrite:true})
      }else{
        gsap.fromTo(card.scale,{x:.04},{x:1,duration:.36,overwrite:true,ease:'sine.out'})
      }
    }
    function keep(){
      check.visible = true
      gsap.fromTo(check.scale,{x:.2,y:.2},{x:1,y:1,duration:.45,ease:'back.out(2)'})
    }
    return {x,y,turn,keep,card,text,id,matched:false}
  }

  function start(round:number) {
    removeBoard()
    const deck=shuffled(config.decks[round-1])
    label.text='Round '+round
    d.pairs=JSON.stringify(deck)
    d.round=String(round)
    const cards=deck.map((v,i)=>revealCard('r'+round+'card'+i,v,i))
    if(!pond){
      const rowTops=new Set(cards.map(c=>c.y-s.box(c.id)[2]*.46-25))
      for(const y of rowTops){
        const branch=board.addChildAt(new Graphics(),0)
        branch.moveTo(495,y).quadraticCurveTo(1100,y+18,1760,y).stroke({width:17,color:'#59352b',cap:'round'})
          .moveTo(495,y-3).quadraticCurveTo(1100,y+15,1760,y-3).stroke({width:5,color:'#bc743e',cap:'round'})
      }
    }
    let first:typeof cards[number]|undefined
    let remaining=cards.length/2
    for(const next of cards){
      const onTap=()=>{
        if(locked || next.matched || next===first) return
        next.turn(true)
        s.fx(pond?'chime':'tap')
        s.say((pond?'name':'letter')+next.text)
        if(!first){first=next;return}
        const prior=first
        first=undefined
        lock(true)
        if(prior.text!==next.text){
          gsap.fromTo(next.card,{angle:-7},{angle:0,duration:.66,ease:'elastic.out(1,.3)'})
          s.after(1.27,()=>{
            prior.turn(false)
            next.turn(false)
            lock(false)
          })
          return
        }
        prior.matched=next.matched=true
        remaining--
        s.after(.36,()=>{
          prior.keep()
          next.keep()
          config.collect(next.x,next.y,++collected)
        })
        s.after(remaining?1.17:1.8,()=>{
          if(remaining){lock(false);return}
          if(round<config.decks.length){start(round+1);return}
          removeBoard()
          label.text='Hooray!'
          config.finish()
        })
      }
      targets.push(s.hits.bind(next.id,s.box(next.id),onTap))
    }
    lock(false)
    if(round===1)s.say(config.kind+'Intro',()=>s.say(config.kind+'Start'))
    else s.say(config.kind+'Start')
  }
  s.hit(config.guide,()=>{ if(!locked)s.say(config.kind+'Start') })
  s.root.once('destroyed',()=>{
    if(d.matchScene===config.kind){delete d.matchScene;delete d.pairs;delete d.ready;delete d.round}
  })
  start(1)
}
