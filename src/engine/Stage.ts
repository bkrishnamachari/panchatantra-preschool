import {Container,Graphics,Sprite,Text,Assets} from 'pixi.js'
import {Howler} from 'howler'
import {gsap} from 'gsap'
import {HotspotLayer,type Box} from './HotspotLayer'
import {puppet} from './Puppet'
import {audio} from './AudioManager'
import dialogue from '../data/dialogue.json'
import ui from '../data/scenes/ui.json'
import {earn,locations,clueLine} from '../store/gameStore'
const layouts=import.meta.glob('../data/scenes/*.json',{eager:true,import:'default'}) as Record<string,Record<string,Box>>
let muted=false
export class Stage{
 root=new Container()
 hits=new HotspotLayer()
 hud=new Container()
 private lines=new Container()
 private timers:gsap.core.Tween[]=[]
 private caption=''
 private guarded=false
 replayPrompt?:()=>void
 won=false
 constructor(public id:string,public reveal:boolean,public go:(scene:string)=>void){
  if(id==='journey')return
  const bg=this.root.addChild(new Sprite(Assets.get('./assets/backgrounds/'+id+'.png')))
  bg.width=1920;bg.height=1080
  if(!['pond','courtyard','canopy','orchard','stream'].includes(id))for(const key of ['butterfly','flower','frog']){
   const p=this.prop(key,...this.box(key)),y=p.y
   this.hit(key,()=>{
    this.fx('boing')
    gsap.fromTo(p,{y,angle:0},{y:y-(key==='flower'?32:135),angle:18,yoyo:true,repeat:1,duration:.35,overwrite:true})
   })
  }
 }
 mount(){
  this.root.sortableChildren=true;this.hud.zIndex=100;this.hits.zIndex=110
  this.root.addChild(this.hud,this.hits)
  this.hud.addChild(this.lines)
  if(locations.includes(this.id))this.button('home','Map',()=>this.go('map'))
  const mute=this.button('mute',muted?'Off':'Sound',()=>{
    muted=!muted;Howler.mute(muted)
    if(/^sound[A-Z]$/.test(this.caption)&&!this.guarded)this.say(this.caption)
    ;(mute.children[1] as Text).text=muted?'Off':'Sound'
  })
  const repeat=this.hits.bind('repeat',this.box('repeat'),()=>{if(!this.guarded&&this.caption){if(this.replayPrompt)this.replayPrompt();else this.say(this.caption)}})
  repeat.visible=!!this.caption
  this.lines.on('childAdded',()=>repeat.visible=true)
 }
 box(key:string):Box{return layouts['../data/scenes/'+this.id+'.json'][key]??(ui as Record<string,number[]>)[key] as Box}
 prop(key:string,x:number,y:number,w:number,h:number){
  const p=this.root.addChild(new Sprite(Assets.get('./assets/props/'+key+'.png')))
  p.anchor.set(.5);p.position.set(x,y);p.width=w;p.height=h;return p
 }
 puppet(key:string,x:number,y:number,size:number,speaking=true){
  const p=this.root.addChild(puppet(key,size,speaking));p.position.set(x,y);return p
 }
 text(label:string,x:number,y:number,size:number,color='#264653'){
  const t=this.root.addChild(new Text({text:label,style:{fontFamily:'Baloo 2',fontWeight:'800',fontSize:size,fill:color,align:'center'}}))
  t.anchor.set(.5);t.position.set(x,y);return t
 }
 panel(x:number,y:number,w:number,h:number,color='#fff6dc'){
  const p=this.root.addChild(new Graphics()).roundRect(-w/2,9-h/2,w,h,Math.min(52,h/2)).fill('#623927')
   .roundRect(-w/2,-h/2,w,h,Math.min(52,h/2)).fill(color).stroke({width:6,color:'#653524'})
  p.position.set(x,y);return p
 }
 hit(id:string,fn:()=>void){this.hits.bind(id,this.box(id),()=>{if(!this.won)fn()})}
 button(id:string,label:string,fn:()=>void){
  const [x,y,w,h]=this.box(id),group=this.hud.addChild(new Container())
  group.position.set(x,y)
  group.addChild(this.panel(0,0,w,h,'#106d61')).roundRect(-w/2+9,-h/2+9,w-18,h-18,44).stroke({color:'#ffdb85',width:4})
  const t=group.addChild(this.text(label,0,0,Math.min(64,h*.46),'#fff8df'))
  t.scale.set(Math.min(1,(w-32)/t.width))
  const target=this.hits.bind(id,this.box(id),()=>{if(group.visible&&!this.won){this.fx('tap');fn();target.visible=group.visible}})
  return group
 }
 silentCaption(label:string){
  audio.stopVoice()
  this.guarded=false
  this.caption=''
  this.lines.removeChildren().forEach(c=>c.destroy())
  this.lines.addChild(this.panel(960,96,1450,140))
  this.lines.addChild(this.text(label,960,96,46))
 }
 say(key:string,done?:()=>void,caption?:string){
  this.caption=key;this.guarded=!!done
  document.body.dataset.voice=key
  this.lines.removeChildren().forEach(c=>c.destroy())
  const line=dialogue[key as keyof typeof dialogue]
  const label=caption ?? (/^sound[A-Z]$/.test(key)?(muted?'Turn sound on to hear the clue':'Listen to the sound'):key==='poem'?'Munni’s bedtime poem':line.text)
  this.lines.addChild(this.panel(960,96,1450,140))
  const t=this.lines.addChild(this.text(label,960,96,46))
  t.style.wordWrap=true;t.style.wordWrapWidth=1380;t.style.lineHeight=53
  t.scale.set(Math.min(1,119/t.height))
  audio.say(key,()=>{this.guarded=false;if(!this.root.destroyed)done?.()})
 }
 music(key:string){audio.playMusic(key)}
 fx(key:string){audio.fx(key)}
 after(seconds:number,fn:()=>void){this.timers.push(gsap.delayedCall(seconds,()=>{if(!this.root.destroyed)fn()}))}
 win(){
  if(this.won)return
  this.won=true;earn(this.id);this.fx('good')
  audio.playLocation(true)
  this.after(.65,()=>this.say(clueLine(this.id),()=>this.go('map')))
 }
 deactivate(){this.root.eventMode="none";this.timers.forEach(t=>t.kill())}
 destroy(){
  this.timers.forEach(t=>t.kill())
  function clean(c:Container){gsap.killTweensOf([c,c.scale,c.position]);c.children.forEach(clean)}
  clean(this.root);this.root.destroy({children:true})
 }
}
