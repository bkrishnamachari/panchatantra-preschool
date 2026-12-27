import {createStore} from 'zustand/vanilla'
import {persist} from 'zustand/middleware'
export const rewards:Record<string,string>={river:'orange_fur',glade:'bold_stripes',hollow:'loud_purr'}
export const empty={clues:[] as string[],completedGames:[] as string[]}
export const store=createStore(persist(()=>({playerName:'',...empty}),{name:'champaka-v1'}))
export function earn(game:string){
 const {clues,completedGames}=store.getState()
 if(!completedGames.includes(game)) store.setState({clues:[...clues,rewards[game]],completedGames:[...completedGames,game]})
}
