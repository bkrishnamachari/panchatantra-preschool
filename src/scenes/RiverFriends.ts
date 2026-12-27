import { gsap } from 'gsap'
import type { Stage } from '../engine/Stage'

// These reactions never claim the voice channel or lock the counting board.
export function riverFriends(s: Stage, quiet: () => boolean, splash: (x:number,y:number,n:number)=>void) {
  const [mx,my,mw] = s.box('monkey')
  const [cx,cy,cw] = s.box('croc')
  const monkey = s.puppet('monkey',mx,my,mw)
  const croc = s.puppet('croc',cx,cy,cw)
  const fish = s.prop('pondKoi',...s.box('fish'))
  fish.visible = false
  let turns = 0, dives = 0, last = '', until = 0
  const dance = gsap.timeline({paused:true})
  s.root.once('destroyed',()=>dance.kill())

  function play(id:string) {
    if (dance.isActive()) return
    dance.clear()
    const together = last && last !== id && performance.now() < until
    last = together ? '' : id
    until = performance.now()+4500
    if (together) {
      // Pass the leap down the river, from friend to fish to friend.
      const right = id === 'croc'
      const from = right ? mx : cx, to = right ? cx : mx
      fish.visible = true
      fish.scale.x = (right ? 1 : -1)*Math.abs(fish.scale.x)
      fish.position.set(from,790)
      fish.alpha = 0
      dance.to(right ? monkey : croc,{y:'-=56',angle:right?12:-12,duration:.22,yoyo:true,repeat:1})
        .to(fish,{x:to,duration:1.16,ease:'none'},.19)
        .to(fish,{alpha:1,y:632,angle:right?-24:24,duration:.58,ease:'sine.out'},.19)
        .to(fish,{alpha:0,y:790,angle:right?24:-24,duration:.58,ease:'sine.in'},.77)
        .to(right ? croc : monkey,{y:'-=68',angle:right?-12:12,duration:.24,yoyo:true,repeat:1},1.05)
        .call(()=>{fish.visible=false;splash(to,766,8);if(!quiet())s.fx('splash')})
    } else if (id === 'monkey') {
      if (!quiet()) s.fx('boing')
      if (turns++%2 === 0) {
        dance.to(monkey,{angle:-16,y:my+24,duration:.18})
          .to(monkey,{angle:15,y:my-69,duration:.29,ease:'power2.out'})
          .to(monkey,{angle:0,y:my,duration:.44,ease:'bounce.out'})
      } else {
        dance.to(monkey,{angle:12,x:mx+42,duration:.19,repeat:3,yoyo:true})
      }
    } else {
      const big = dives++%2 === 1
      dance.to(croc,{y:cy+64,angle:8,duration:.3})
        .call(()=>{splash(cx,cy+108,big?18:7);if(!quiet())s.fx('splash')})
        .to(croc,{y:cy-(big?80:34),angle:-9,duration:.26})
        .to(croc,{y:cy,angle:0,duration:.36,ease:'bounce.out'})
    }
    dance.restart()
  }
  s.hit('monkeyPlay',()=>play('monkey'))
  s.hit('crocPlay',()=>play('croc'))
  return (round:number) => {
    if (dance.isActive()) return
    dance.clear().to(round ? croc : monkey,{angle:round?-8:8,y:'-=27',duration:.19,yoyo:true,repeat:1}).restart()
  }
}
