import {Container,Sprite,Assets} from 'pixi.js'
import {gsap} from 'gsap'
import {audio} from './AudioManager'
export const parts=['body','head','eyes_open','eyes_closed',...[...'ABCDEFGHX'].map(x=>'mouth_'+x)]
export function puppet(key:string,size:number,speaking=true){
 const group=new Container(),inner=group.addChild(new Container())
 const texture=(p:string)=>Assets.get('./assets/characters/'+key+'/'+p+'.png')
 function piece(name:string){
  const sprite=inner.addChild(new Sprite(texture(name)))
  sprite.anchor.set(.5);sprite.width=sprite.height=size
  return sprite
 }
 piece('body');piece('head')
 const eyes=piece('eyes_open'),mouth=piece('mouth_X')
 let next=performance.now()+3000+Math.random()*3000
 const breathe=gsap.to(inner.scale,{y:1.025,x:.991,duration:1+Math.random()*.5,repeat:-1,yoyo:true,ease:'sine.inOut'})
 function update(){
  const time=performance.now()
  eyes.texture=texture(time>next?'eyes_closed':'eyes_open')
  if(time>next+130)next=time+3000+Math.random()*3000
  const cue=speaking?audio.cue():null
  mouth.texture=texture('mouth_'+(cue?.speaker===key&&/^[A-HX]$/.test(cue.value)?cue.value:'X'))
 }
 gsap.ticker.add(update)
 group.once('destroyed',()=>{gsap.ticker.remove(update);breathe.kill()})
 return group
}
