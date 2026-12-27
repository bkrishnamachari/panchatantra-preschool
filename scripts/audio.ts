// Offline development assets. Never replace a recorded line or composed score.
import { existsSync, mkdirSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import dialogue from '../src/data/dialogue.json'

const base = 'public/assets/audio'
const cast: Record<string, [string,number,number]> = {
  pandit:['rms',0.97,0.88], deer:['slt',1.03,0.9], baby:['slt',1.24,0.98],
  monkey:['kal16',1.16,0.95], croc:['rms',0.87,0.96], peacock:['awb',1.14,0.91],
  owl:['awb',0.96,0.83], tiger:['slt',0.96,0.89]
}
const run = (...args:string[]) => execFileSync('ffmpeg',['-v','error','-y',...args])
for(const dir of ['voice','music','sfx']) mkdirSync(join(base,dir),{recursive:true})
const work = mkdtempSync(join(tmpdir(),'forest-'))
try {
  for(const [key,line] of Object.entries(dialogue)){
    const stem = join(base,'voice',key)
    if(existsSync(stem+'.mp3')) continue
    const [voice,pitch,speed] = cast[line.speaker]
    const script = join(work,'speech.txt')
    writeFileSync(script,line.text.replaceAll('’',"'").replaceAll('Munni','Moon knee').replaceAll('Chitranga','Chit ranga'))
    const args = ['-f','lavfi','-i',`flite=textfile='${script}':voice=${voice}`]
    try {
      run(...args,'-af',`rubberband=tempo=${speed}:pitch=${pitch},loudnorm=I=-17:TP=-2:LRA=7`,'-ar','24000','-b:a','72k',stem+'.mp3')
    } catch {
      // Minimal ffmpeg distributions may omit the optional Flite or rubberband filter.
      run('-f','lavfi','-i','sine=f=330:d=0.45','-af','afade=t=out:d=0.45',stem+'.mp3')
    }
    // Approximate articulation from the actual recording, retaining silence between words.
    const pcm=run('-i',stem+'.mp3','-ac','1','-ar','8000','-f','s16le','-')
    const mouthCues=[]
    for(let i=0;i<pcm.length;i+=1600){
      let sum=0
      for(let j=i;j<Math.min(i+1600,pcm.length);j+=2) sum+=Math.abs(pcm.readInt16LE(j))
      const value=sum<60000?'X':sum>2700000?'D':sum>1200000?'C':sum>650000?'E':'B'
      mouthCues.push({start:i/16000,end:(i+1600)/16000,value})
    }
    writeFileSync(stem+'.json',JSON.stringify({mouthCues}))
  }
} finally {rmSync(work,{recursive:true,force:true})}

const effects:Record<string,[number,string]> = {
  tap:[0.36,'exp(-15*t)*(sin(2900*t)+0.28*sin(5820*t)+0.12*sin(8720*t))'],
  boing:[0.49,'exp(-10*t)*(sin(880*t-70*exp(-15*t))+0.33*sin(2230*t))'],
  good:[0.53,'sin(3900*t+340*t*t+2*sin(90*t))*sin(PI*t/0.53)'],
  splash:[0.77,'exp(-6*t)*((random(0)-0.5)*1.6+0.23*sin(2900*t*t+21*sin(64*t)))'],
  ambient:[14,'(random(0)-0.5)*0.13*(0.9+0.1*sin(PI*t/7))']
}
for(const [name,[duration,signal]] of Object.entries(effects)){
  const path=join(base,'sfx',name+'.mp3')
  if(!existsSync(path))run('-f','lavfi','-i',`aevalsrc=0.42*(${signal}):d=${duration}`,'-af',name==='ambient'?'lowpass=f=800':'lowpass=f=3300','-b:a','96k',path)
}
// The packaged themes are original recordings. Use quiet wind if developing without them.
for(const [name,duration] of Object.entries({welcome:30,forest:32,dance:60})){
  const path=join(base,'music',name+'.mp3')
  if(!existsSync(path))run('-stream_loop','-1','-i',join(base,'sfx/ambient.mp3'),'-t',String(duration),path)
}
