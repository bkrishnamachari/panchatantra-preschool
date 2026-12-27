import {execFileSync} from 'node:child_process'
import sharp from 'sharp'
for(const name of ['art','audio']) execFileSync(process.execPath,['--import','tsx','scripts/'+name+'.ts'],{stdio:'inherit'})
await sharp('public/icon-512.png').resize(192).toFile('public/icon-192.png')
