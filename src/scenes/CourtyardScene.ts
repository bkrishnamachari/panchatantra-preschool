import { getLevel } from '../store/level'
import {Container,Graphics,type FederatedPointerEvent} from 'pixi.js'
import {gsap} from 'gsap'
import type {Stage} from '../engine/Stage'
const colors=['#ef3545','#ffbd13','#4546ba','#06986a','#ed67ab','#13b8d7']
export default function CourtyardScene(s:Stage){
 const [x,y,w]=s.box('jackal')
 const host=s.puppet('jackal',x,y,w)
 const cast=['deer','baby'].map(k=>{const [xx,yy,ww]=s.box(k);return s.puppet(k,xx,yy,ww,false)})
 const puff=(xx:number,yy:number,color:string,n:number)=>{
  for(let i=0;i<n;i++){
   const dot=s.root.addChild(new Graphics()).circle(0,0,6+Math.random()*18).fill(color)
   dot.position.set(xx,yy)
   gsap.to(dot,{x:xx+Math.random()*240-120,y:yy-60-Math.random()*180,alpha:0,duration:.8,onComplete:()=>dot.destroy()})
  }
 }
 for(const [i,key] of ['wheel','vat','pigeon','marigolds'].entries()){
  const art=s.prop(key,...s.box(key)),{x,y}=art
  let animating=false
  s.hit(key,()=>{
   if(animating)return
   animating=true;s.after(1.4,()=>animating=false)
   s.fx(['tap','boing','flute','chime'][i])
   if(i===0){
    gsap.fromTo(art.scale,{x:Math.abs(art.scale.x)},{x:-Math.abs(art.scale.x),duration:.15,yoyo:true,repeat:5})
    gsap.fromTo(art,{angle:10},{angle:0,duration:1.2,ease:'elastic.out'})
    puff(x,y-35,'#bb592d',9)
   }else if(i===1){
    const bubble=s.root.addChild(new Graphics()).circle(0,0,66).fill({color:'#88caff',alpha:.48}).stroke({color:'#6473e3',width:6}).circle(-18,-27,12).fill('#ffffff')
    bubble.position.set(x,y-40)
    gsap.to(bubble,{y:y-325,x:x+95,alpha:0,duration:1.36,onComplete:()=>bubble.destroy()})
   }else if(i===2){
    gsap.to(art,{x:x-200,y:y-85,angle:-24,duration:.55,yoyo:true,repeat:1})
   }else gsap.fromTo(art,{angle:15},{angle:0,duration:1.2,ease:'elastic.out'})
  })
 }
 const level=getLevel()
 const counts={easy:[3,3,4],medium:[3,4,6],hard:[4,6,6]}[level]
 const hintAfter={easy:1,medium:2,hard:3}[level]
 let round=0,locked=false
 const [lx,ly,lw,lh]=s.box('stage')
 s.panel(lx,ly,lw,lh)
 const counter=s.text('',lx,ly,54)
 const data=document.body.dataset
 let lastOrder=""
 const chooseRound=()=>{
  const n=counts[round],order=[...Array(n).keys()]
  for(let i=n-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[j],order[i]]=[order[i],order[j]]}
  if(order.join()===lastOrder) [order[0],order[1]]=[order[1],order[0]]
  lastOrder=order.join()
  const prefix='c'+n
  let picked=-1,left=n
  const board=s.root.addChild(new Container()),items:Container[]=[],rings:Graphics[]=[]

  const active=()=>!locked&&!board.destroyed&&!s.won
  const targets:Container[]=[], baskets:Container[]=[]
  let drag:{pointer:number,index:number,x:number,y:number,moved:boolean}|undefined
  let misses=0
  function resetDrag(){
   if(!drag)return
   const [x,y]=s.box(prefix+'item'+drag.index)
   items[drag.index].position.set(x,y)
   drag=undefined
  }
  window.addEventListener('blur',resetDrag)
  window.addEventListener('pointercancel',resetDrag)
  window.addEventListener('touchcancel',resetDrag)
  board.once('destroyed',()=>{
   window.removeEventListener('blur',resetDrag)
   window.removeEventListener('pointercancel',resetDrag)
   window.removeEventListener('touchcancel',resetDrag)
   for(const hit of targets)if(!hit.destroyed)hit.destroy({children:true})
  })
  function drop(e:FederatedPointerEvent){
   if(!active()||!drag||drag.pointer!==e.pointerId)return
   const {x,y}=e.global
   const bin=baskets.findIndex((_,k)=>{
    const [bx,by,bw,bh]=s.box(prefix+'bin'+k)
    return Math.abs(x-bx)<=bw/2 && Math.abs(y-by)<=bh/2
   })
   if(bin!==order[picked])resetDrag()
   else drag=undefined
   if(bin>=0)sort(bin)
  }
  counter.text='Round '+(round+1)+' / 3'
  data.round=String(round+1);data.sort=JSON.stringify(order);data.ready='yes'
  function hint(group:Container){
   gsap.fromTo(group,{angle:7},{angle:0,duration:.6,ease:'elastic.out',overwrite:true})
   s.say('sortHint')
  }
  for(let i=0;i<n;i++){
   const item=prefix+'item'+i,bin=prefix+'bin'+i
   const [ix,iy,iw]=s.box(item),[bx,by,bw]=s.box(bin)
   const group=board.addChild(new Container());items.push(group);group.position.set(ix,iy)
   group.addChild(new Graphics()).circle(0,0,iw*.48).fill({color:0xfff2c9,alpha:.91}).stroke({color:0xb56b3a,width:6})
   const ring=group.addChild(new Graphics()).circle(0,0,iw*.49).fill('#fffde0').stroke({width:11,color:'#ffce24'})
   ring.visible=false;rings.push(ring)
   const scarf=(i+round)%2===0
   const cloth=group.addChild(s.prop(scarf?'scarf':'pot',0,0,iw*.94,iw*.94))
   cloth.tint=colors[order[i]];cloth.angle=i%2?10:-10
   if(round===2 || level==='hard'){
    const motif=group.addChild(new Graphics())
    for(let j=-1;j<2;j++)motif.star(j*35,scarf?0:33,5,14,7).fill('#fff2bc').stroke({color:'#6b3534',width:2})
   }
   const target=board.addChild(new Container());target.position.set(bx,by)
   target.addChild(s.prop('basket',0,0,bw,bw))
   target.addChild(new Graphics()).roundRect(-bw*.32,-16,bw*.64,bw*.31,19).fill(colors[i]).stroke({width:9,color:'#fff8e6'})
   baskets.push(target)
   const handle=s.hits.bind(item,s.box(item),()=>{})
   targets.push(handle,s.hits.bind(bin,s.box(bin),()=>{if(!drag)sort(i)}))
   handle.on('pointerdown',(e:FederatedPointerEvent)=>{
    if(!active()||!group.visible||drag)return
    drag={pointer:e.pointerId,index:i,x:e.global.x,y:e.global.y,moved:false}
    s.fx('tap');picked=i;rings.forEach((r,k)=>r.visible=k===i)
    gsap.fromTo(group.scale,{x:.88,y:.88},{x:1,y:1,duration:.32,ease:'back.out'})
   })
   handle.on('globalpointermove',(e:FederatedPointerEvent)=>{
    if(!active()||!drag||drag.index!==i||drag.pointer!==e.pointerId)return
    if(!drag.moved){
     if(Math.hypot(e.global.x-drag.x,e.global.y-drag.y)<18)return
     drag.moved=true
     board.addChild(group)
    }
    group.position.set(e.global.x,e.global.y-36)
   })
   handle.on('pointerup',drop).on('pointerupoutside',drop)
  }
  function sort(i:number){
    if(!active())return
    if(order[picked]!==i){
     hint(baskets[i])
     if(++misses>=hintAfter){
      const example=picked<0 ? items.find(a=>a.visible) : baskets[order[picked]]
      if(example)gsap.fromTo(example.scale,{x:1,y:1},{x:1.14,y:1.14,duration:.3,repeat:3,yoyo:true,overwrite:true})
     }
     return
    }
    misses=0
    const [bx,by]=s.box(prefix+'bin'+i)
    locked=true;data.ready='no';s.fx('tap');left--
    const obj=items[picked];rings[picked].visible=false;picked=-1
    gsap.killTweensOf(obj.scale)
    board.addChild(obj)
    gsap.to(obj,{x:bx,y:by,angle:0,duration:.54,ease:'sine.inOut'})
    gsap.to(obj.scale,{x:.3,y:.3,duration:.55})
    s.after(.56,()=>{obj.visible=false;puff(bx,by,colors[i],6);s.fx('good')})
    const advance=()=>{
     if(left){locked=false;data.ready='yes';return}
     board.destroy({children:true});round++
     if(round<3){locked=false;chooseRound();s.say('courtyardStart');return}
     counter.text='All tidy!'
     puff(x,y,'#586bec',28)
     gsap.to(host,{angle:24,y:y+39,duration:.48,yoyo:true,repeat:1})
     s.after(1,()=>{
      gsap.to(host,{x:2160,duration:2.6,ease:'sine.in'})
      gsap.to(host,{y:y-46,duration:.22,repeat:11,yoyo:true})
      cast.forEach(c=>gsap.to(c,{angle:-9,yoyo:true,duration:.46,repeat:3}))
     })
     s.say('courtyardEnd',()=>s.win())
    }
    s.say(left%2?'sortGood':'sortGood2',()=>s.after(.15,advance))
  }
 }
 chooseRound()
 s.say('courtyardIntro',()=>s.say('courtyardStart'))
}
