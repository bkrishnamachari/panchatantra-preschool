import { Container, Graphics, Text } from 'pixi.js'
import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'

import { audio } from '../engine/AudioManager'
import verses from '../data/festival.json'

const pigments = ['#ff961e', '#14ae78', '#5453ae', '#e34059']
const rounds = [{ pot: 0, fan: 0 }, { pot: 1, fan: 2 }]

function shape(index: number, radius: number, color: string) {
  const g = new Graphics()
  if (index === 0) g.poly([0,-radius, radius,radius*0.8, -radius,radius*0.8], true)
  else if (index === 1) g.roundRect(-radius*0.86,-radius*0.86,radius*1.72,radius*1.72,8)
  else g.circle(0,0,radius*0.94)
  return g.fill(color).stroke({ color:'#243d51', width: 8, join:'round' })
}

export default function GladeScene(s: Stage) {
  const [px, py, size] = s.box('peacock')
  const host = s.puppet('peacock', px, py, size)
  const [gx, gy, gw, gh] = s.box('goal')
  const frame = s.panel(gx, gy, gw, gh, '#fff6dc')
  const examples = rounds.map(({ fan, pot }, i) => {
    const example = s.root.addChild(shape(fan, 55, pigments[pot]))
    example.position.set(gx, gy)
    example.visible = !i
    return example
  })
  let round = 0
  let selected = -1
  let busy = false
  let decorating = false
  let hintUntil = 0
  let hints = 0
  function hint(item: Container) {
    gsap.fromTo(item, { angle:-9 }, { angle:0, duration:0.75, ease:'elastic.out(1,0.3)', overwrite:true })
    if (performance.now() <= hintUntil) return
    hintUntil = performance.now() + 2400
    s.say(hints++ % 2 === 0 ? 'gladeHint' : 'gladeHint2')
    const target = rounds[round]
    const next = selected === target.pot ? fans[target.fan].group : pots[target.pot].group
    gsap.fromTo(next.scale, { x:1, y:1 }, { x:1.12, y:1.12, duration:0.28, repeat:3, yoyo:true, overwrite:true })
  }

  const dancers = [0, 1, 2].map(i => {
    const [x, y, w] = s.box('dancer' + i)
    return s.puppet('peacock', x, y, w,false)
  })
  const fans = dancers.map((_, i) => {
    const id = 'fan' + i
    const [x, y, w, h] = s.box(id)
    const group = s.root.addChild(new Container())
    group.position.set(x, y)
    const fan = group.addChild(s.prop('fan', 0, 0, w, h))
    const mark = group.addChild(shape(i, 61, '#fffcf0'))
    mark.y = -h * 0.04
    // During the dance the three fans become independent, endlessly repaintable canvases.
    const design = group.addChild(new Graphics())
    let style = 0
    const paint = () => {
      if(decorating){
        style=(style+1)%pigments.length
        fan.tint=pigments[(style+[0,2,1][i])%pigments.length]
        design.clear()
        if(style){
          for(let k=-2;k<=2;k++){
            const x=k*w*.155, y=-h*(.335-.041*k*k)
            if(style===1)design.star(x,y,5,23).fill('#ffea74')
            if(style===2)design.circle(x,y,22).fill('#fff6ce').circle(x,y,11).fill('#33577c')
            if(style===3)design.poly([x,y-25,x+19,y,x,y+25,x-19,y],true).fill('#ffb1cd')
            design.stroke({width:4,color:'#442854'})
          }
        }
        gsap.fromTo(group.scale,{x:.77,y:.77},{x:1,y:1,duration:.48,ease:'back.out(2)',overwrite:true})
        s.fx('tap')
        return
      }
      if (busy) return
      const target = rounds[round]
      if (selected !== target.pot || target.fan !== i) {
        hint(group)
        return
      }
      busy = true
      s.fx('good')
      fan.tint = pigments[selected]
      pots[selected].ring.visible = false
      selected = -1
      gsap.fromTo(group.scale, { x:0.84, y:0.84 }, { x:1, y:1, duration:0.7, ease:'elastic.out(1,0.42)', overwrite:true })
      s.after(0.72, () => {
        examples[round].visible = false
        round++
        if (round === rounds.length) dance()
        else {
          examples[round].visible = true
          busy = false
          s.say('glade2')
        }
      })
    }
    s.hit(id, paint)
    s.hit('dancer' + i, paint)
    return { group, fan }
  })

  const pots = pigments.map((color, i) => {
    const id = 'pot' + i
    const [x, y, w, h] = s.box(id)
    const group = s.root.addChild(new Container())
    group.position.set(x, y)
    const ring = group.addChild(new Graphics())
      .circle(0, 0, w*0.45).fill('#fff7db').stroke({ color:'#f2ae27', width:14 })
    ring.visible = false
    const pot = group.addChild(s.prop('pot', 0, 0, w, h))
    pot.tint = color
    s.hit(id, () => {
      if (busy) return
      selected = i
      s.fx('tap')
      pots.forEach((p, index) => { p.ring.visible = index === i })
      if (selected !== rounds[round].pot) hint(group)
      else gsap.fromTo(pot, { y:-22 }, { y:0, duration:0.55, ease:'bounce.out', overwrite:true })
    })
    return { group, ring, pot }
  })
  s.root.once('destroyed', () => {
    gsap.killTweensOf([
      ...fans.flatMap(({ group }) => [group, group.scale]),
      ...pots.flatMap(({ group, pot }) => [group, group.scale, pot])
    ])
  })
  s.hit('goal', () => { if (!busy) s.say('glade' + (round + 1)) })
  s.say('glade1')

  function dance() {
    decorating=true
    frame.visible = false
    pots.forEach(p => { p.group.visible = false })
    fans[1].fan.tint = pigments[2]
    s.say('dance')
    // Animate wrappers so normal blinking and breathing continue throughout the dance.
    const choreography = gsap.timeline({ repeat: -1, yoyo: true })
    dancers.forEach((dancer, i) => {
      const wrapper = s.root.addChild(new Container())
      wrapper.position.set(dancer.x, dancer.y)
      const fan = fans[i].group
      fan.position.set(fan.x - dancer.x, fan.y - dancer.y)
      dancer.position.set(0, 0)
      wrapper.addChild(dancer, fan)
      choreography.to(wrapper, {
        angle: i === 1 ? -10 : 10, x: '+=37', y: '+=109', duration: 0.55, ease: 'sine.inOut'
      }, 0).to(wrapper, {
        angle: i === 1 ? 10 : -10, x: '-=60', y: '-=89', duration: 0.55, ease:'sine.inOut'
      }, 0.55)
    })
    choreography.to(host, { angle: -7, duration:0.55 }, 0).to(host, { angle:7, duration:0.55 }, 0.55)
    const rain = s.root.addChild(new Container())
    const showers = gsap.timeline({ repeat:-1 })
    for (let i = 0; i < 54; i++) {
      const drop = rain.addChild(new Graphics())
        .roundRect(0,0,6,31,3).fill(i % 2 ? '#a0eff7' : '#fff5b0')
      drop.position.set(40 + (i * 327) % 1900, 200 + (i * 171) % 770)
      drop.angle = 12
      drop.alpha = 0
      showers.to(drop, { alpha:0.88, duration:0.18 }, i * 0.045)
        .to(drop, { x:'-=37', y:'+=173', duration:0.72, ease:'none' }, i * 0.045)
        .to(drop, { alpha:0, duration:0.24 }, i * 0.045 + 0.48)
    }
    let verse = -1
    let action = 'clap'
    const rhythm = s.button('rhythm', 'Clap!', () => {
      document.body.dataset.echo = action
      if (action === 'rain') {
        rain.visible = !rain.visible
        s.fx('splash')
      }
      respond()
    })
    function respond() {
      gsap.fromTo(rhythm.scale, { x:0.88, y:0.88 }, { x:1, y:1, duration:0.42, ease:'back.out', overwrite:true })
      fans.forEach(({group}, i) => {
        const spread = action === 'flap' ? 1.28 : action === 'stomp' ? 0.82 : 1.12
        gsap.fromTo(group.scale, { x:spread, y:spread }, {
          x:1, y:1, delay:i*0.06, duration:0.52, ease:'back.out', overwrite:true
        })
      })
    }
    // Follow the audio clock so a suspended tab cannot race ahead of the voice.
    function sing() {
      const time = audio.musicTime('festival')
      if (!verses[verse+1] || time < verses[verse+1].start) return
      while (verses[verse+1] && time >= verses[verse+1].start) verse++
      const cue = verses[verse]
      if (cue.action !== 'echo') action = cue.action
      if (action !== 'rain') rain.visible = true
      const label = rhythm.children[1] as Text
      label.text = action === 'rain' ? 'Rain on / off' : action[0].toUpperCase()+action.slice(1)+'!'
      s.silentCaption(cue.text)
      document.body.dataset.verse = String(verse)
      respond()
    }
    gsap.ticker.add(sing)
    let finished = false
    function stop() {
      gsap.ticker.remove(sing)
      delete document.body.dataset.verse
      delete document.body.dataset.echo
      gsap.killTweensOf(rhythm.scale)
      choreography.kill()
      showers.kill()
    }
    s.root.once('destroyed', stop)
    function finish() {
      if (finished || s.root.destroyed) return
      decorating=false
      finished = true
      stop()
      rhythm.visible = false
      rain.visible = false
      s.music('forest')
      s.win()
    }
    s.button('skip', 'Continue', finish)
    audio.playMusic('festival', finish)
    // A missing track must never trap a child in the dance.
    s.after(80, finish)
  }
}
