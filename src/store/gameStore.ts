import {createStore} from 'zustand/vanilla'
import {persist} from 'zustand/middleware'
export const rewards:Record<string,string>={
 river:'swishing_tail',courtyard:'orange_fur',pond:'bold_stripes',glade:'padded_paws',
 orchard:'round_ears',stream:'ticklish_whiskers',hollow:'pink_nose',canopy:'strong_legs_purr'
}
export const locations=Object.keys(rewards)
export const clueLine=(game:string)=>'clue'+game[0].toUpperCase()+game.slice(1)
export const empty={clues:[] as string[],completedGames:[] as string[]}
export const store=createStore(persist(()=>({playerName:'',...empty}),{
 name:'champaka-v1',version:2,
 migrate:(saved)=>{
  const state=saved as {playerName?:string,completedGames?:string[]}
  const completedGames=[...new Set((state.completedGames??[]).filter(k=>Object.hasOwn(rewards,k)))]
  return {playerName:state.playerName??'',completedGames,clues:completedGames.map(k=>rewards[k])}
 }
}))
export function earn(game:string){
 const {clues,completedGames}=store.getState()
 if(rewards[game]&&!completedGames.includes(game)) store.setState({clues:[...clues,rewards[game]],completedGames:[...completedGames,game]})
}
