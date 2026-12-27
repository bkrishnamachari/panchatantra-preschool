import { Container, Graphics } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'
import { getLevel } from '../store/level'

export const pigments = ['#ff961e', '#14ae78', '#5453ae', '#e34059']

export function shape(index: number, radius: number, color: string) {
  const g = new Graphics()
  if (index === 0) g.poly([0,-radius, radius,radius*0.8, -radius,radius*0.8], true)
  else if (index === 1) g.roundRect(-radius*0.86,-radius*0.86,radius*1.72,radius*1.72,8)
  else g.circle(0,0,radius*0.94)
  return g.fill(color).stroke({ color:'#243d51', width: 8, join:'round' })
}

// Each strand shows at least one complete unit. Its last bead is missing.
const strands = {
  easy:   ['ABABA', 'ABABAB'],
  medium: ['AABAAB', 'ABBABBA'],
  hard:   ['ABCABCAB', 'ABCBABCB']
}

function shuffle(values:number[]) {
  for (let i=values.length-1; i>0; i--) {
    const j = Math.floor(Math.random()*(i+1))
    ;[values[i], values[j]] = [values[j], values[i]]
  }
  return values
}

export function patterns(s:Stage, finish:()=>void) {
  const level = getLevel()
  const data = document.body.dataset
  const [cx,cy,w,h] = s.box('patternPanel')
  const [x,y,width] = s.box('patternRow')
  const mat = s.root.addChild(new Container())
  mat.addChild(s.panel(cx,cy,w,h,'#fff1c7'))
  mat.addChild(new Graphics()).roundRect(cx-w/2+11,cy-h/2+11,w-22,h-22,44)
    .stroke({color:'#df9733',width:6})
  const title = mat.addChild(s.text('Finish the pattern',cx,cy-221,57,'#194a49'))
  const colors = [pigments[0],pigments[2],pigments[1]]
  const units = strands[level]
  const spots = units.map((_,i)=>mat.addChild(new Graphics())
    .circle(cx+w/2-137+i*62,title.y,20).fill('#fffcde').stroke({width:5,color:'#75432c'}))

  function play(round:number) {
    const strand = units[round]
    const palette = shuffle([0,1,2])
    const ids = [...strand].map(c=>palette['ABC'.indexOf(c)])
    const choices = shuffle(palette.slice(0,level==='easy'?2:3))
    const board = mat.addChild(new Container())
    const gap = width/ids.length
    const radius = Math.min(73,gap*.44)
    const answer = ids[ids.length-1]
    const ink = '#764029'
    board.addChild(new Graphics()).moveTo(x-width/2,y).lineTo(x+width/2,y)
      .stroke({width:13,color:ink}).moveTo(x-width/2,y-1).lineTo(x+width/2,y-1)
      .stroke({width:6,color:'#f4b43b'})
    const beads = ids.map((id,i) => {
      const bead = board.addChild(new Container())
      bead.position.set(x+gap*(i-(ids.length-1)/2),y)
      const empty = i===ids.length-1
      bead.addChild(new Graphics()).circle(0,0,radius).fill(empty?'#176658':'#fffdf4')
        .stroke({width:6,color:ink}).circle(0,0,radius-7).stroke({width:3,color:'#f2ae27'})
      if(!empty)bead.addChild(shape(id,radius*.62,colors[id]))
      return bead
    })
    const slot = beads[beads.length-1]
    const question = slot.addChild(s.text('?',0,0,78,'#fff8d5'))
    gsap.to(question.scale,{x:1.13,y:1.13,duration:.55,yoyo:true,repeat:-1})
    let locked=false, misses=0, lastHint=-Infinity
    const options = choices.map((id,index) => {
      const key=(level==='easy'?'patternEasy':'pattern')+index
      const [bx,by,bw,bh] = s.box(key)
      const tile=board.addChild(new Container())
      tile.position.set(bx,by)
      tile.addChild(s.panel(0,0,bw,bh,'#fffcf0'))
      tile.addChild(shape(id,60,colors[id]))
      const hit = s.hits.bind(key,s.box(key),()=>{
        if(locked)return
        if(id!==answer){
          gsap.fromTo(tile,{angle:-8},{angle:0,duration:.55,ease:'elastic.out',overwrite:true})
          if(performance.now()-lastHint<1700)return
          lastHint=performance.now()
          s.say('patternHint')
          for(const [j,b] of beads.slice(0,-1).entries()){
            gsap.fromTo(b.scale,{x:1,y:1},{x:1.15,y:1.15,duration:.19,repeat:1,yoyo:true,delay:j*.17,overwrite:true})
          }
          if(++misses>=2){
            const match=options.find(o=>o.id===answer)!
            gsap.fromTo(match.tile.scale,{x:1,y:1},{x:1.12,y:1.12,duration:.29,repeat:3,yoyo:true,overwrite:true})
          }
          return
        }
        locked=true
        delete data.target
        question.visible=false
        s.fx('good')
        spots[round].tint='#ffbc29'
        const prize=board.addChild(shape(id,radius*.62,colors[id]))
        prize.position.copyFrom(tile.position)
        gsap.to(prize,{x:slot.x,y:slot.y,duration:.54,ease:'back.out(1.4)'})
        s.after(1.08,()=>{
          for(const o of options)o.hit.destroy()
          gsap.killTweensOf([question.scale,...beads.map(b=>b.scale),...options.flatMap(o=>[o.tile,o.tile.scale])])
          board.destroy({children:true})
          if(round+1<units.length)play(round+1)
          else{
            delete data.patternRound
            mat.destroy({children:true})
            finish()
          }
        })
      })
      return {key,id,hit,tile}
    })
    data.patternRound=String(round+1)
    data.target=options.find(o=>o.id===answer)!.key
    s.say('patternPrompt')
  }
  s.root.once('destroyed',()=>{delete data.patternRound})
  play(0)
}
