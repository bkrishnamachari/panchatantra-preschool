import { Assets, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js'

// Each sprite is registered at a joint, with the matching cell in scripts/travelers.ts.
let atlas: Texture[] = []
function piece(parent:Container, id:number, x=0, y=0, size=1) {
  const sprite=parent.addChild(new Sprite(atlas[id]))
  sprite.anchor.set(.5)
  sprite.position.set(x,y)
  sprite.scale.set(size)
  return sprite
}
function joint(parent:Container, x:number, y:number) {
  const c=parent.addChild(new Container())
  c.position.set(x,y)
  return c
}
function leg(parent:Container, front:boolean, far:boolean) {
  const upper=piece(parent,9), lower=piece(parent,10), foot=piece(parent,11)
  if(far) for(const part of [upper,lower,foot]) part.tint=0xc39689
  const hip=(front?377:160)+(far?22:-12)
  const ground=far?566:578
  return (phase:number, bounce:number, moving:boolean) => {
    // The stance hoof moves backward at constant speed. During the swing,
    // solve a two-link leg against an arcing target, keeping the hoof level.
    const u=(phase+(far ? .5:0)+(front ? .22:0))%1
    const stride=104
    const swing=Math.max(0,(u-.6)/.4)
    const dx=moving ? stride*(swing ? -Math.cos(swing*Math.PI)/2 : .5-u/.6) : (far?11:-9)
    const lift=moving?Math.sin(swing*Math.PI):0
    const y=401+bounce
    const dy=ground-y-38*lift
    const length=Math.hypot(dx,dy)
    const angle=Math.atan2(dx,dy)+(front?-1:1)*Math.acos(Math.min(1,(length*length+103*103-88*88)/(206*length)))
    const kx=103*Math.sin(angle), ky=103*Math.cos(angle)
    upper.position.set(hip,y)
    upper.rotation=-angle
    lower.position.set(hip+kx,y+ky)
    lower.rotation=-Math.atan2(dx-kx,dy-ky)
    foot.position.set(hip+dx,y+dy)
    foot.rotation=.32*lift
  }
}

/** Local origin is the ground under the pair. Pose is driven by the journey clock. */
export function travelers() {
  const sheet=Assets.get<Texture>('./assets/props/travelPair.png')
  if(atlas[0]?.source!==sheet.source) atlas=Array.from({length:18},(_,i)=>new Texture({
    source:sheet.source,frame:new Rectangle(400*(i%5),400*Math.floor(i/5),400,400)
  }))
  const group=new Container()
  const rig=joint(group,-320,-600)
  const shadow=rig.addChild(new Graphics()).ellipse(0,0,99,15).fill({color:'#673723',alpha:.24})
  const farBack=leg(rig,false,true),farFront=leg(rig,true,true)
  const torso=joint(rig,0,0)
  const tail=piece(torso,8,128,346)
  piece(torso,7,279,373)
  const back=leg(rig,false,false),front=leg(rig,true,false)
  const rider=joint(torso,168,277)
  const curl=piece(rider,17,-52,12)
  const paw=piece(rider,16,42,-23)
  piece(rider,15)
  const arm=piece(rider,16,-30,-24)
  const cub=joint(rider,0,-109)
  piece(cub,12)
  const tinyEyes=piece(cub,13), tinySmile=piece(cub,5,17,51,.72)
  const head=joint(torso,455,227)
  const ear=piece(head,1,-85,-53)
  piece(head,0)
  const eyes=piece(head,2)
  piece(head,4,99,37,1.04)
  const smile=piece(head,5,65,71)
  const blink=3+Math.random()*2, cubBlink=3+Math.random()*2
  function pose(seconds:number, walking:boolean, speaker:string, leap=0) {
    const phase=seconds*.98, step=phase*Math.PI*2
    const bounce=walking?5*Math.sin(2*step):2*Math.sin(seconds*3)
    torso.y=bounce
    for (const move of [farBack,farFront,back,front]) move(phase,bounce,walking)
    tail.angle=15*Math.sin(seconds*5)
    ear.angle=9*Math.sin(seconds*5.6)+6*Math.sin(seconds*2)
    head.angle=2*Math.sin(step)+(speaker==='deer'?3*Math.sin(seconds*8):0)
    head.y=227+.6*bounce
    rider.position.set(168,277+.65*bounce)
    rider.scale.set(1)
    rider.angle=0
    shadow.visible=leap>0
    curl.angle=16*Math.sin(seconds*4)
    cub.angle=5*Math.sin(seconds*3)+(speaker==='baby'?4*Math.sin(seconds*7):0)
    arm.angle=-20+12*Math.sin(step)
    paw.angle=speaker==='baby'?-110+20*Math.sin(seconds*12):-32+10*Math.cos(step)
    if(leap>0) {
      const u=Math.min(1,leap)
      // Hold the feet against the saddle while crouching. Ease into a
      // second squash as the paws hit the ground at 76% of the shot.
      const air=Math.min(1,Math.max(0,(u-.12)/.64))
      const ready=Math.sin(Math.PI*Math.min(1,u/.12))
      const land=Math.sin(Math.PI*Math.min(1,Math.max(0,(u-.76)/.17)))
      const squash=ready*.17+land*.25
      const arc=4*air*(1-air)
      const duck=Math.sin(Math.PI*Math.min(1,u/.75))**2
      head.y+=133*duck
      head.angle-=15*duck
      ear.angle+=15*duck
      rider.position.set(168+air*682-13*ready,
        277+air*233-242*arc+89*squash+(.65-air*1.65)*bounce)
      rider.scale.set(1-.1*arc+.58*squash,1-.25*arc-squash)
      rider.angle=13*Math.sin(2*Math.PI*air-Math.PI)*arc-6*ready+7*land
      paw.angle-=44*arc
      arm.angle-=40*arc
      curl.angle+=40*arc
      shadow.position.set(rider.x,600)
      shadow.alpha=Math.min(1,air*2.6)
      shadow.scale.set(.48+.52*air)
      // The cub passes in front of the antlers. Return to the original
      // stacking order on a seek to the start.
    }
    if ((torso.getChildIndex(rider)>torso.getChildIndex(head)) !== shadow.visible)
      torso.swapChildren(rider,head)
    eyes.texture=atlas[seconds%blink>blink-.13?3:2]
    tinyEyes.texture=atlas[seconds%cubBlink>cubBlink-.13?14:13]
    const open=Math.sin(seconds*26)>.05
    smile.texture=atlas[speaker==='deer'&&open?6:5]
    tinySmile.texture=atlas[speaker==='baby'&&open?6:5]
  }
  pose(0,false,'')
  return {group,pose}
}
