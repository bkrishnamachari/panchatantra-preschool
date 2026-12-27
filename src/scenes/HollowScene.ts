import { getLevel } from '../store/level'
import { Container, Graphics } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'
import dialogue from '../data/dialogue.json'

const verses = [
  { word:'sun', choices:['jar','bun','bee'], match:1, verse:dialogue.verse1.text },
  { word:'tree', choices:['bee','shell','bun'], match:0, verse:dialogue.verse2.text },
  { word:'bell', choices:['bun','jar','shell'], match:2, verse:dialogue.verse3.text },
  { word:'star', choices:['shell','jar','bee'], match:1, verse:dialogue.verse4.text }
]

export default function HollowScene(s: Stage) {
  const level = getLevel()
  const words = verses.map(v=>v.choices[v.match])
  const pages = verses.map(v=>{
    if(level==='medium') return v
    const answer=v.choices[v.match]
    const choices=level==='easy' ? [answer,v.choices[(v.match+1)%3]] : [...words]
    for(let i=choices.length-1;i>0;i--){
      const j=Math.floor(Math.random()*(i+1))
      ;[choices[i],choices[j]]=[choices[j],choices[i]]
    }
    return {...v,choices,match:choices.indexOf(answer)}
  })
  const prefix = level==='medium'?'choice':level+'Choice'
  const data=document.body.dataset
  for (const id of ['owl','owlet0','owlet1']) {
    const [x,y,size] = s.box(id)
    s.puppet('owl',x,y,size,id==='owl')
  }
  let page = 0
  let reading = false
  let hintUntil = 0
  let hints = 0
  let illustrations: Container[] = []
  function clear() {
    illustrations.forEach(node => node.destroy({ children:true }))
    illustrations = []
  }
  function bubble(id: string, key: string) {
    const [x,y,w] = s.box(id)
    const group = s.root.addChild(new Container())
    const scale = group.scale
    group.once('destroyed', () => gsap.killTweensOf([group, scale]))
    group.position.set(x,y)
    const radius = w * 0.46
    const dir = x < s.box('poem')[0] ? 1 : -1
    const outline = new Graphics()
    group.addChild(outline)
    outline.circle(dir*radius*0.7, radius*1.04, 13).fill('#fdecc3')
      .circle(dir*radius*0.47, radius*0.87, 23).fill('#fff9df')
      .circle(0,0,radius).fill('#fff9df').stroke({ color:'#634264', width:8 })
      .circle(0,0,radius-12).stroke({ color:'#eeb663', width:4 })
    group.addChild(s.prop(key,0,-radius*0.16,radius*1.36,radius*1.36))
    group.addChild(s.text(key,0,radius*0.61,52,'#453259'))
    gsap.from(group.scale,{ x:0.58, y:0.58, duration:0.43, ease:'back.out(1.6)' })
    illustrations.push(group)
    return group
  }
  function listen() {
    if (!reading && !naming) s.say('hollow' + (page+1))
  }
  function present() {
    clear()
    const current = pages[page]
    bubble('word',current.word)
    current.choices.forEach((word,i) => bubble(prefix+i,word))
    data.target=prefix+current.match
    reading = false
    listen()
  }
  function line(i: number, full: boolean) {
    const [x,y,w,h] = s.box(full ? 'line'+i : 'verse')
    const size = full ? h : h*0.53
    const current = pages[i]
    const sentence = s.text(current.verse,x,y,full ? 43 : 48,'#443056')
    sentence.style.align = 'center'
    const limit = w - 2*size - 50
    if (sentence.width > limit) sentence.scale.set(limit / sentence.width)
    const picture = s.prop(current.word, x - w/2 + size*0.53, y, size, size)
    const answer = s.prop(current.choices[current.match], x + w/2 - size*0.53, y, size, size)
    illustrations.push(sentence,picture,answer)
  }
  function recite() {
    s.panel(...s.box('poem'),'#fff5db')
    pages.forEach((_,i) => line(i,true))
    s.say('poem', () => s.win())
  }
  const queue:number[] = []
  let naming = false
  s.replayPrompt = listen
  function choose(i: number) {
    if (reading) return
    if (naming) {
      if (!queue.includes(i) && !queue.includes(pages[page].match)) queue.push(i)
      return
    }
    naming = true
    const picture = illustrations[i+1]
    gsap.fromTo(picture.scale,{x:1,y:1},{x:1.1,y:1.1,duration:.19,yoyo:true,repeat:1,overwrite:true})
    s.say('choice'+pages[page].choices[i],()=>{
      naming = false
      if (queue.length && i!==pages[page].match) return choose(queue.shift()!)
      feedback(i)
    })
  }
  function feedback(i:number) {
    if (reading) return
    if (i !== pages[page].match) {
      gsap.fromTo(illustrations[i+1],{ angle:-9 },{ angle:0, ease:'elastic.out(1,0.32)', duration:0.7, overwrite:true })
      if (performance.now() > hintUntil) {
        hintUntil = performance.now()+2300
        s.say(hints++ % 2 === 0 ? 'hollowHint' : 'hollowHint2')
      }
      return
    }
    queue.length = 0
    data.target=''
    reading = true
    s.fx('good')
    gsap.to(illustrations[i+1].scale,{ x:1.12, y:1.12, duration:0.25, repeat:1, yoyo:true, overwrite:true })
    s.after(0.59, () => {
      clear()
      illustrations.push(s.panel(...s.box('verse'),'#fff5db'))
      line(page,false)
      s.say('verse'+(page+1), () => {
        clear()
        page++
        if (page < pages.length) present()
        else recite()
      })
    })
  }
  s.hit('word',listen)
  s.hit('owl',listen)
  pages[0].choices.forEach((_,i)=>s.hit(prefix+i,()=>choose(i)))
  present()
}
