import { Howl, Howler } from 'howler'
import dialogue from '../data/dialogue.json'

type Cue = { start: number; end: number; value: string }
type Line = { speaker: string; text: string }
const lines: Record<string, Line> = dialogue
const base = import.meta.env.BASE_URL + 'assets/audio/'


class AudioManager {
  private unlocked = false
  private paused = false
  private ambient?: Howl
  private music?: Howl
  private theme = ''
  private voice?: Howl
  private speaker = ''
  private cues: Cue[] = []
  private effects = new Map<string, Howl>()
  private pending?: () => void

  unlock() {
    if (!this.unlocked) {
      this.unlocked = true
      this.ambient = new Howl({ src: [base + 'sfx/ambient.mp3'], loop: true, volume: 0.13 })
      this.ambient.play()
      for (const key of ['tap', 'good', 'boing', 'splash']) {
        this.effects.set(key, new Howl({ src: [base + 'sfx/' + key + '.mp3'], volume: 0.34 }))
      }
    }
    if (!this.paused) void Howler.ctx?.resume().catch(() => {})
  }

  private get musicVolume() { return (this.theme === 'festival' || /^(trip|back)-/.test(this.theme)) ? 0.95 : 0.48 }

  musicTime(key: string) {
    return this.theme === key && this.music ? Number(this.music.seek()) || 0 : 0
  }

  playMusic(key: string, onEnd?: () => void, startAt = 0) {
    if (!this.unlocked || (key === this.theme && this.music)) return
    this.theme = key
    this.music?.unload()
    const music = new Howl({
      src: [base + 'music/' + key + '.mp3'],
      loop: key === 'forest',
      volume: this.musicVolume * (this.voice ? 0.3 : 1)
    })
    this.music = music
    if (key !== 'forest') music.once('end', () => {
      if (this.music !== music) return
      this.playMusic('forest')
      onEnd?.()
    })
    const track = music.play()
    if (startAt > 0) music.seek(startAt, track)
  }

  fx(key: string) {
    if (this.paused) return
    const aliases:Record<string,string>={chime:'good',purr:'boing',snore:'boing',flute:'good',yawn:'boing',trumpet:'good',plunk:'splash'}
    const sound = this.effects.get(aliases[key]??key)
    if (!sound) return
    // A child can drum on a hotspot without spawning unbounded overlapping nodes.
    if (sound.playing() && performance.now() - (this.last.get(key) ?? 0) < 80) return
    this.last.set(key, performance.now())
    sound.play()
  }
  private last = new Map<string, number>()

  say(key: string, done?: () => void) {
    this.stopVoice()
    if (!this.unlocked || !lines[key]) {
      if (done) queueMicrotask(done)
      return
    }
    this.speaker = lines[key].speaker
    this.music?.volume(this.musicVolume * 0.3)
    this.ambient?.volume(0.025)
    const stem = base + 'voice/' + key
    const voice = new Howl({src: [stem + '.mp3'], preload: false})
    this.voice = voice
    const finish = () => {
      if (this.voice !== voice) return
      this.stopVoice()
      if (this.paused) this.pending = done
      else done?.()
    }
    voice.once('end', finish)
    voice.once('loaderror', finish)
    voice.once('playerror', finish)
    void fetch(stem+'.json').then(r => r.ok ? r.json() : null)
      .then(data => {
        if (voice === this.voice && Array.isArray(data?.mouthCues)) this.cues = data.mouthCues
      }).catch(() => { /* Toggle fallback for an optional or invalid cue file. */ })
    voice.load()
    voice.play()
  }

  stopVoice() {
    const previous = this.voice
    this.voice = undefined
    this.pending = undefined
    this.cues = []
    previous?.unload()
    this.music?.volume(this.musicVolume)
    this.ambient?.volume(0.13)
  }

  cue(): {speaker: string; value: string} | null {
    if (!this.voice?.playing() || this.paused) return null
    const time = this.voice.seek()
    const value = this.cues.length
      ? this.cues.find(c => c.start <= time && time < c.end)?.value ?? 'X'
      : Math.floor(time * 8) % 2 ? 'C' : 'X'
    return {speaker: this.speaker, value}
  }

  pause() {
    this.paused = true
    this.music?.pause()
    this.ambient?.pause()
    this.voice?.pause()
    for (const effect of this.effects.values()) effect.stop()
  }

  resume() {
    if (!this.paused) return
    this.paused = false
    if (this.unlocked) void Howler.ctx?.resume().catch(() => {})
    for (const layer of [this.music, this.ambient, this.voice]) {
      if (layer && !layer.playing()) layer.play()
    }
    const done = this.pending
    this.pending = undefined
    done?.()
  }
}

export const audio = new AudioManager()
