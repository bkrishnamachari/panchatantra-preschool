import { Container, Graphics } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'

import { store } from '../store/gameStore'
import { riverFriends } from './RiverFriends'
import { sequence } from './Sequence'

const firstVisit = [
  [2, 1, 2, 3, 2],
  [1, 3, 2, 3, 3]
]

export default function RiverbankScene(s: Stage) {
  const revisiting = store.getState().completedGames.includes('river')
  const bunches = firstVisit.map((row,r) => {
    if (!revisiting) return row
    const fresh = [...row]
    for (let i=fresh.length-1;i>0;i--) {
      const j=Math.floor(Math.random()*(i+1))
      ;[fresh[i],fresh[j]]=[fresh[j],fresh[i]]
    }
    if (fresh.every((n,i)=>(n===r+2)===(row[i]===r+2))) fresh.push(fresh.shift()!)
    return fresh
  })
  const [bx, by, bw, bh] = s.box('basket')
  const cheer = riverFriends(s,()=>speaking||busy,splash)
  const basket = s.prop('basket', bx, by, bw, bh)
  const [gx, gy, gw, gh] = s.box('goal')
  const goalPanel = s.panel(gx, gy, gw, gh, '#fff1c9')
  const goal = s.text('2', gx - 115, gy, 122, '#613371')
  const dots = [0, 1, 2].map(i => s.root.addChild(new Graphics())
    .circle(gx + i * 68, gy, 26).fill('#ffffff').stroke({ color: '#a585ac', width: 4 }))
  // The little fruit show the requested quantity. The three dots track baskets caught.
  const sample = [0,1,2].map(i=>s.prop('berry1',...s.box('sample'+i)))
  let round = 0
  let caught = 0
  let flying = 0
  let busy = false
  let hintUntil = 0
  let hints = 0

  // A wrong tap during the count should point to an example immediately,
  // then repeat the count once, without interrupting the word in progress.
  let speaking=false
  let pending=''
  function count(key:string) {
    if (busy) return
    if (speaking) {
      if(key.includes('Hint'))pending=key
      return
    }
    speaking=true
    const current=round
    sample.forEach((p,i)=>{
      if(p.visible) gsap.fromTo(p,{y:s.box('sample'+i)[1]},{y:s.box('sample'+i)[1]-32,duration:.21,repeat:1,yoyo:true,delay:i*.49,overwrite:true})
    })
    s.say(key,()=>{
      speaking=false
      const next=pending
      pending=''
      if(next && current===round && !busy) count(next)
    })
  }
  function replay(){count('river'+(round+1))}
  s.replayPrompt=replay

  const berries = bunches[0].map((number, i) => {
    const id = 'berry' + i
    const [x, y, w, h] = s.box(id)
    const group = s.root.addChild(new Container())
    group.position.set(x, y)
    // Keep the pictured quantity in sync with the numeral, even on distractors.
    const fruit = bunches.map(row => {
      const key = row[i] === 3 ? 'berry' : 'berry' + row[i]
      return group.addChild(s.prop(key, 0, -32, w * 0.8, h * 0.8))
    })
    group.addChild(new Graphics())
      .circle(0, 89, 53).fill('#fff6dc').stroke({ color: '#5c325d', width: 8 })
      .circle(0, 89, 45).stroke({ color: '#e0a353', width: 3 })
    const stamp = group.addChild(s.text(String(number), 0, 89, 88, '#492955'))
    s.hit(id, () => {
      if (busy || !group.visible || taken.has(i)) return
      if (bunches[round][i] !== round + 2) {
        gsap.fromTo(group, { rotation: -0.13 }, { rotation: 0, duration: 0.68, ease: 'elastic.out(1,0.28)', overwrite: true })
        if (performance.now() > hintUntil) {
          hintUntil = performance.now() + 2300
          const prompt = round === 0 ? 'riverHint' : 'threeHint'
          count(prompt + (hints++ % 2 ? '2' : ''))
          const example = berries.find((b,j) => !taken.has(j) && bunches[round][j] === round + 2)
          if (example) gsap.fromTo(example.group, { angle: -9 }, { angle: 0, duration: 1, ease: 'elastic.out(1,0.25)', overwrite: 'auto' })
          gsap.fromTo(goal, { angle: -12 }, { angle: 0, duration: 1, ease: 'elastic.out(1,0.28)' })
        }
        return
      }
      cheer(round)
      taken.add(i)
      flying++
      s.fx('good')
      s.root.addChild(group)
      const toss = gsap.timeline()
      group.once('destroyed', () => toss.kill())
      toss.to(group, { x: bx, angle: 340, duration: 0.74, ease: 'sine.inOut' })
      gsap.killTweensOf(group.scale)
      toss.to(group.scale, { x: 0.35, y: 0.35, duration: 0.74 }, 0)
      toss.to(group, { y: y - 103, duration: 0.24, ease: 'sine.out' }, 0)
        .to(group, { y: by - 49, duration: 0.5, ease: 'power2.in' }, 0.24)
      s.after(0.75, () => {
        group.visible = false
        flying--
        dots[caught++].tint = '#5f337a'
        splash(bx, by - 53, 8)
        if (flying || caught < dots.length) return
        busy = true
        if (round === 0) {
          s.after(0.38, () => {
            round++
            showRound()
          })
        } else {
          for (const item of [...berries.map(b=>b.group),goalPanel,goal,...dots,...sample]) {
            item.visible=false
          }
          sequence(s,()=>{
            gsap.to(basket, { angle: 110, x: bx - 70, y: by + 53, duration: 0.52, ease: 'back.in(1.2)' })
            s.after(0.53, () => {
              s.fx('splash')
              splash(bx - 36, by + 42, 28)
            })
            s.after(1.5, () => s.win())
          })
        }
      })
    })
    return { group, stamp, fruit, x, y }
  })
  s.root.once('destroyed', () => {
    gsap.killTweensOf([goal, basket, ...berries.flatMap(({ group }) => [group, group.scale])])
  })
  const taken = new Set<number>()
  function showRound() {
    busy = false
    caught = 0
    hints = hintUntil = 0
    taken.clear()
    dots.forEach(dot => { dot.tint = '#fae0bf' })
    document.body.dataset.bunches = JSON.stringify(bunches[round])
    goal.text = String(round + 2)
    sample.forEach((p,i)=>{
      gsap.killTweensOf(p)
      p.visible = i < round+2
      p.x = gx + (i-(round+1)/2)*94
      p.y = s.box('sample'+i)[1]
    })
    berries.forEach(({ group, stamp, fruit, x, y }, i) => {
      group.visible = true
      group.position.set(x, y)
      group.rotation = 0
      group.scale.set(1)
      fruit.forEach((sprite, index) => { sprite.visible = index === round })
      stamp.text = String(bunches[round][i])
      gsap.from(group.scale, { x: 0.65, y: 0.65, duration: 0.45, delay: i * 0.06, ease: 'back.out(2)' })
    })
    speaking=false
    pending=''
    replay()
    const current=round
    s.after(round===0?1.05:1.65,()=>{
      if(busy||current!==round||revisiting||taken.size)return
      const example=berries.find((_,i)=>!taken.has(i)&&bunches[round][i]===round+2)
      if(example)gsap.fromTo(example.group.scale,{x:1,y:1},{x:1.16,y:1.16,duration:.28,yoyo:true,repeat:3,overwrite:true})
    })
  }
  function splash(x: number, y: number, count: number) {
    for (let i = 0; i < count; i++) {
      const drop = s.root.addChild(new Graphics())
        .ellipse(0, 0, 7 + i % 6, 18).fill(i % 2 ? '#94eff1' : '#fffadd')
      const arc = gsap.timeline()
      drop.once('destroyed', () => arc.kill())
      drop.position.set(x, y)
      const spread = (i / (count - 1) - 0.5) * (count > 8 ? 680 : 365)
      arc.to(drop, { x: x + spread, angle: spread / 3, duration: 0.66 })
      arc.to(drop, { y: y - 90 - Math.random() * 138, duration: 0.31, ease: 'sine.out' }, 0)
        .to(drop, { y: y + 50, alpha: 0, duration: 0.35, ease: 'power2.in' }, 0.31)
      s.after(0.7, () => drop.destroy())
    }
  }
  s.hit('goal', replay)
  s.hit('countAlong', replay)
  s.root.once('destroyed',()=>{delete document.body.dataset.bunches})
  showRound()
}
