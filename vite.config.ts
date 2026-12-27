import {readdirSync} from 'node:fs'
import {defineConfig} from 'vite'
import {VitePWA} from 'vite-plugin-pwa'
export default defineConfig({base:'./',define:{__PROPS__:JSON.stringify(readdirSync('public/assets/props').filter(n=>n.endsWith('.png')))},plugins:[VitePWA({
 registerType:'autoUpdate',workbox:{globPatterns:['**/*.{js,css,html,png,webp,svg,json,woff2,mp3,m4a,webmanifest}'],maximumFileSizeToCacheInBytes:10000000},
 manifest:{name:'Panchatantra Preschool • The Forest of Friends',short_name:'Forest Friends',display:'standalone',orientation:'landscape',theme_color:'#FDF6E3',background_color:'#FDF6E3',icons:[192,512].map(size=>({src:'icon-'+size+'.png',sizes:size+'x'+size,type:'image/png'}))}
})]})
