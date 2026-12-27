/**
 * Optional production pass. Run from the repo root after the placeholders.
 * IMAGE_API_KEY and TTS_API_KEY use OpenAI image and speech endpoints by default.
 * MUSIC_API_KEY also requires MUSIC_API_URL for the production audio renderer.
 * It accepts POST {prompt, seconds, format:"mp3"} and returns audio bytes.
 * Keep keys server-side. The browser never imports this file.
 */
import 'dotenv/config'
import { execFileSync } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs'
import { join, relative } from 'node:path'
import { tmpdir } from 'node:os'
import sharp from 'sharp'
import dialogue from '../src/data/dialogue.json'

const env = process.env
const root = 'public/assets'
const temp = mkdtempSync(join(tmpdir(),'forest-render-'))
const style = 'Indian miniature watercolor and gouache, warm marigold, banyan green, terracotta and peacock indigo, soft thick ink outlines. Playful preschool animal fable. No text or border.'
const voices: Record<string,string> = {
  pandit:'onyx', deer:'coral', baby:'shimmer', monkey:'echo', croc:'ash', peacock:'verse', owl:'sage', tiger:'nova'
}
const direction: Record<string,string> = {
  pandit:'Grandfatherly storyteller, theatrical and warm', deer:'Gentle, reassuring guide',
  baby:'Giggly, tiny and delighted', monkey:'Playful, bouncy comedian', croc:'Jovial and warm',
  peacock:'Proud, melodic festival announcer', owl:'Soothing, rhythmic bedtime storyteller',
  tiger:'Relieved, loving mother'
}
const locations: Record<string,string> = {
  title:'A sweeping ancient banyan tree with aerial roots in golden dawn light',
  map:'Three winding paths in a sunlit tropical forest clearing',
  river:'A shallow blue Indian river bordered by purple jamun trees',
  glade:'Monsoon festival glade, marigold garlands and sparkling raindrops',
  hollow:'A sleepy hollow in a tree lit by fireflies and moonlight at dusk',
  finale:'A lush bamboo grove glowing at sunset, sunlight pouring between the stalks'
}
const tracks:Record<string,[number,string]>={
  'music/welcome':[30,'Buoyant acoustic welcome theme. Warm bansuri, tabla and santoor with a soft final cadence.'],
  'music/dance':[60,'Joyous Monsoon Dance festival instrumental, tabla and sitar at 112 bpm, bright flute finale.'],
  'music/forest':[32,'Seamless quiet instrumental loop, sparse santoor and harmonium, 90 bpm.'],
  'sfx/ambient':[14,'Seamless tropical forest ambience with distant birds and a stream, no music.'],
  'sfx/good':[0.6,'Single joyful soft bansuri trill.'],
  'sfx/tap':[0.4,'A delicate isolated sitar pluck.'],
  'sfx/boing':[0.5,'Single soft resonating tabla boing.'],
  'sfx/splash':[0.8,'A little basket splashing in a river.']
}

async function post(url:string, key:string, body:object) {
  if (new URL(url).protocol !== 'https:') throw Error('Use HTTPS for asset renderers.')
  const res=await fetch(url,{method:'POST',redirect:'error',headers:{
    Authorization:'Bearer '+key, 'Content-Type':'application/json'
  },body:JSON.stringify(body),signal:AbortSignal.timeout(300_000)})
  if (!res.ok) throw Error('Renderer returned HTTP '+res.status)
  return res
}
const ffmpeg=(...args:string[])=>execFileSync('ffmpeg',['-v','error','-y',...args])
function normalize(src:string, file:string, seconds?:number){
  ffmpeg('-i',src,'-af','loudnorm=I=-17:TP=-2:LRA=7','-ar','32000',
    ...(seconds ? ['-t',String(seconds)] : []),'-b:a','96k',file)
}
const publish=(src:string,dst:string)=>{
  copyFileSync(src,dst)
  console.log('Updated',relative(root,dst))
}

async function voicePass(key:string){
  execFileSync('rhubarb',['--version'])
  for(const [id,line] of Object.entries(dialogue)){
    const response=await post(env.TTS_API_URL || 'https://api.openai.com/v1/audio/speech',key,{
      model:env.TTS_MODEL || 'gpt-4o-mini-tts',voice:voices[line.speaker],input:line.text,
      instructions:direction[line.speaker]+'. Speak each word clearly and slowly for preschoolers.',
      response_format:'wav'
    })
    const original=join(temp,'raw.wav'), speech=join(temp,'speech.wav'), cues=join(temp,'speech.json')
    writeFileSync(original,Buffer.from(await response.arrayBuffer()))
    ffmpeg('-i',original,'-ac','1','-ar','22050',speech)
    normalize(speech,join(temp,'voice.mp3'))
    if(existsSync(cues)) rmSync(cues)
    execFileSync('rhubarb',['-f','json','-o',cues,speech])
    const {mouthCues}=JSON.parse(readFileSync(cues,'utf8'))
    if(!Array.isArray(mouthCues) || !mouthCues.length) throw Error('No mouth cues for '+id)
    // Keep local working paths and machine metadata out of published cue files.
    writeFileSync(cues,JSON.stringify({mouthCues}))
    publish(cues,join(root,'audio/voice',id+'.json'))
    publish(join(temp,'voice.mp3'),join(root,'audio/voice',id+'.mp3'))
  }
}

async function artPass(key:string){
  execFileSync('rembg',['--help'])
  const targets:string[]=[]
  for(const folder of ['backgrounds','props','characters']){
    for(const entry of readdirSync(join(root,folder),{recursive:true,encoding:'utf8'})){
      if(entry.endsWith('.png'))targets.push(join(folder,entry))
    }
  }
  if(!targets.length)throw Error('Generate placeholders first.')
  for(const target of targets){
    const parts=target.replaceAll('\\','/').split('/')
    const name=parts.at(-1)!.replace('.png','')
    const background=parts[0]==='backgrounds'
    const puppet=parts[0]==='characters'
    const prompt=style+' '+(background
      ? locations[name]+'. Full bleed landscape, no characters, clear playable foreground.'
      : (puppet ? 'Only the isolated '+name.replaceAll('_',' ')+' layer of the friendly '+parts[1]+' puppet. No other parts.'
        : 'One large isolated '+name+' game prop.')+' Centered on plain white with clear edges.')
    const res=await post(env.IMAGE_API_URL || 'https://api.openai.com/v1/images/generations',key,{
      model:env.IMAGE_MODEL || 'gpt-image-1',prompt,size:background?'1536x1024':'1024x1024',n:1
    })
    const b64=(await res.json()).data?.[0]?.b64_json
    if(!b64)throw Error('Image renderer must return data[0].b64_json')
    const raw=join(temp,'raw.png'),cut=join(temp,'cut.png'),output=join(temp,'output.png')
    writeFileSync(raw,Buffer.from(b64,'base64'))
    if(background) await sharp(raw).resize(1920,1080).png().toFile(output)
    else{
      if(existsSync(cut))rmSync(cut)
      execFileSync('rembg',['i',raw,cut])
      // Preserve registration by fitting the painted layer inside its original alpha bounds.
      const original=sharp(join(root,target)).ensureAlpha()
      const size=await original.metadata()
      const bounds=await original.trim({background:'#00000000',threshold:1})
        .toBuffer({resolveWithObject:true})
      const {width,height,trimOffsetLeft,trimOffsetTop}=bounds.info
      const part=await sharp(cut).trim().resize(width,height,{fit:'fill'}).png().toBuffer()
      await sharp({create:{width:size.width,height:size.height,channels:4,background:'#00000000'}})
        .composite([{input:part,left:Math.abs(trimOffsetLeft??0),top:Math.abs(trimOffsetTop??0)}])
        .png().toFile(output)
    }
    publish(output,join(root,target))
  }
}

async function musicPass(key:string){
  if(!env.MUSIC_API_URL)throw Error('Configure MUSIC_API_URL for the selected audio renderer.')
  for(const [id,[seconds,prompt]] of Object.entries(tracks)){
    const res=await post(env.MUSIC_API_URL,key,{seconds,prompt:'Original acoustic preschool storybook audio. '+prompt,format:'mp3'})
    const raw=join(temp,'raw.mp3'), output=join(temp,'final.mp3')
    writeFileSync(raw,Buffer.from(await res.arrayBuffer()))
    normalize(raw,output,seconds)
    publish(output,join(root,'audio',id+'.mp3'))
  }
}

async function main(){
  for(const dir of ['music','sfx','voice'])mkdirSync(join(root,'audio',dir),{recursive:true})
  for(const [name,render] of [['IMAGE',artPass],['TTS',voicePass],['MUSIC',musicPass]] as const){
    const key=env[name+'_API_KEY']?.trim()
    if(!key){console.log(name+': no key, keeping existing assets.');continue}
    try {await render(key)}
    catch(error){console.error(name+' pass failed:',error instanceof Error?error.message:'render error');process.exitCode=1}
  }
}
void main().finally(()=>rmSync(temp,{recursive:true,force:true}))
