import {Container,Graphics,Rectangle,Text} from 'pixi.js'
export const debug=new URLSearchParams(location.search).get('debug')==='true'
export type Box=[number,number,number,number]
export class HotspotLayer extends Container{
 bind(id:string,[x,y,w,h]:Box,fn:()=>void){
  const target=this.addChild(new Container())
  target.position.set(x,y);target.eventMode='static';target.cursor='pointer'
  target.hitArea=new Rectangle(-w/2,-h/2,w,h)
  target.on('pointerdown',()=>{document.body.dataset.lastHit=id;fn()})
  if(debug){
   target.addChild(new Graphics()).rect(-w/2,-h/2,w,h).stroke({width:4,color:'#00ffad'})
   target.addChild(new Text({text:id,style:{fontSize:26,fill:'#00ffad',stroke:{color:0,width:5}}})).position.set(-w/2,-h/2)
  }
  return target
 }
}
