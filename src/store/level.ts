export const levels = ['easy','medium','hard'] as const
export type Level = typeof levels[number]
const key = 'forest-level-v1'
let level:Level = 'easy'
try {
  const saved = localStorage.getItem(key)
  level = levels.find(value => value===saved) ?? 'easy'
} catch { /* The current session still works when storage is unavailable. */ }
export const getLevel = () => level
export const setLevel = (value:Level) => {
  level = value
  try { localStorage.setItem(key,value) } catch { /* Session only. */ }
}
export const levelName=(value:Level)=>value[0].toUpperCase()+value.slice(1)
