import {Application,Assets} from 'pixi.js'
import {gsap} from 'gsap'
import {Stage} from './Stage'
import {parts} from './Puppet'
import {audio} from './AudioManager'
import {store,earn} from '../store/gameStore'
import title from '../scenes/TitleScene'
import map from '../scenes/MapScene'
import river from '../scenes/RiverbankScene'
import glade from '../scenes/GladeScene'
import hollow from '../scenes/HollowScene'
import finale from '../scenes/FinaleScene'
const scenes:Record<string,(s:Stage)=>void>={title,map,river,glade,hollow,finale}
const cast:Record<string,string>={title:'pandit deer baby',map:'deer baby tiger owl peacock',river:'monkey croc',glade:'peacock',hollow:'owl',finale:'deer tiger baby'}
const props='basket bee bell berry berry1 berry2 bun butterfly fan flower frog jar pot shell sign star sun tree'.split(' ').map(k=>'./assets/props/'+k+'.png')
export class SceneManager{
 current?:Stage
 busy=false
 textures:string[]=[]
 constructor(private app:Application){}
 async go(id:string){
  if(this.busy)return
  this.busy=true
  const old=this.current
  old?.deactivate()
  document.querySelector('input')!.hidden=true
  delete document.body.dataset.scene
  audio.stopVoice()
  const paths=['./assets/backgrounds/'+id+'.png',...cast[id].split(' ').flatMap(k=>parts.map(p=>'./assets/characters/'+k+'/'+p+'.png'))]
  await Assets.load([...props,...paths])
  const reveal=id==='map'&&store.getState().clues.length===3&&!!old?.won&&['river','glade','hollow'].includes(old.id)
  const s=this.current=new Stage(id,reveal,key=>void this.go(key))
  this.app.stage.addChild(s.root)
  if(id!=='title')audio.playMusic('forest')
  scenes[id](s)
  s.mount()
  if(old){
   s.root.eventMode='none'
   await gsap.from(s.root,{alpha:0,duration:.28})
   old.destroy()
   s.root.eventMode='auto'
   const stale=this.textures.filter(path=>!paths.includes(path))
   if(stale.length)await Assets.unload(stale)
  }
  this.textures=paths
  document.body.dataset.scene=id
  this.busy=false
 }
 toolbar(){
  const nav=document.body.appendChild(document.createElement('nav'))
  for(const id of [...Object.keys(scenes),'Unlock']){
   const b=nav.appendChild(document.createElement('button'))
   b.textContent=id;b.onpointerdown=()=>{
    audio.unlock()
    if(id==='Unlock'){['river','glade','hollow'].forEach(earn);void this.go('map')}
    else void this.go(id)
   }
  }
 }
}
