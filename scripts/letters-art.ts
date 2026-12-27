/** Forest of Friends. Self-contained SVG illustrations rendered to local PNGs.
 *  Coordinates are deliberately shared across all puppet layers. */
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const ink='#522d29', ivory='#fff5d9', gold='#ffcd4b', rose='#ff8266', dark='#301c27'
const grades:Record<string,string[]> = {
  river:['#66b9b5','#87e5d3','#22849a'],raven:['#4b587f','#252138'],silk:['#a9bfdc','#7582b3'],silver:['#eeebfb','#abadd0'],plum:['#6f4166','#452640'],tan:['#efa866','#b55d30'],tangerine:['#ffba41','#f77b26'],cream:['#fffbe8','#ffd99d'],straw:['#ffda71','#c06b25'],
  chocolate:['#a25e38','#723223'],mint:['#bad94b','#49b475'],teal:['#37cac5','#067282'],
  blue:['#42bce7','#3b509f'],jamun:['#ae6fd4','#552784'],sari:['#ff8565','#c4345c'],
  face:['#fac58e','#e8905c'],white:['#fff','#d7edee'],wood:['#ffdc8e','#e69b50']
}
const definitions = Object.entries(grades).map(([id,stops])=>
  `<linearGradient id="${id}" x2="0%" y2="100%">${stops.map((v,i)=>`<stop offset="${100*i/(stops.length-1)}%" stop-color="${v}"/>`).join('')}</linearGradient>`).join('')
const paint=(c:string)=>grades[c]?`url(#${c})`:c
const attr=(c:string,w:number,s:string)=>`fill="${paint(c)}" stroke="${w?s:'none'}" stroke-width="${w}"`
const e=(x:number,y:number,a:number,b:number,c:string,w=0,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" ${attr(c,w,s)}/>`
const o=(x:number,y:number,r:number,c:string,w=0,s=ink)=>e(x,y,r,r,c,w,s)
const p=(d:string,c:string,w=0,s=ink)=>`<path d="${d}" ${attr(c,w,s)}/>`
const line=(d:string,w=6,s=ink)=>p(d,'none',w,s)
const g=(transform:string,content:string,a=1)=>`<g transform="${transform}" opacity="${a}">${content}</g>`
const at=(x:number,y:number,content:string,size=1,angle=0,a=1)=>g(`translate(${x},${y}) rotate(${angle}) scale(${size})`,content,a)
const mirror=(content:string,x=300)=>content+g(`translate(${2*x},0) scale(-1,1)`,content)
const many=(n:number,fn:(i:number)=>string)=>Array.from({length:n},(_,i)=>fn(i)).join('')
let seed=3571
const rnd=(range=1)=>{seed=(seed*16807)%2147483647;return range*seed/2147483647}
function svg(content:string,w:number,h=w){
  return Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" stroke-linecap="round" stroke-linejoin="round"><defs>${definitions}</defs>${content}</svg>`)
}
const save=(name:string,content:string,w:number)=>{
  const path='public/'+name+'.png'
  mkdirSync(dirname(path),{recursive:true})
  return sharp(svg(content,w)).png({palette:true,effort:5,dither:0}).toFile(path)
}
const leaf=(c:string,v:string)=>p('M0 0 Q-37 -56 19 -106 Q53 -43 0 0',c)+line('M0 -2 Q11 -41 16 -85 M11 -47 L-3 -67 M12 -53 L28 -65',2,v)
const bloom=(c:string,petals=6)=>many(petals,i=>at(0,0,e(0,-12,7,14,c),1,i*360/petals))+o(0,0,8,gold)+o(-2,-2,3,ivory)
const eye=e(222,234,34,42,ivory,6,dark)+e(226,237,28,36,'#804222')+e(227,232,26,32,dark)+o(218,217,10,'white')+o(239,244,5,ivory)+line('M190 219Q184 220 177 211',6,dark)
const shut=line('M189 240 Q218 211 251 240 M192 238L182 234',10,dark)
const paws=(c:string)=>mirror(e(198,531,55,43,c,8)+line('M171 555 Q167 535 177 532 M193 564 Q186 539 199 538',5))
const blush=mirror(g('',e(180,282,31,16,'#ff765c'),.57)+line('M195 175 Q220 158 239 172',8))
const collar= p('M195 357 Q300 435 405 357 L393 399 Q300 461 207 399Z','sari',7)+o(300,435,25,gold,6)+o(300,435,13,'#32aa94',4)
const whiskers=mirror(line('M204 312 L107 300 M199 329 L116 343',4)+o(219,318,4,ink)+o(235,332,4,ink)+o(238,311,4,ink))
const nose=p('M269 283 C268 264 332 264 331 283 Q330 296 300 306 Q270 296 269 283Z',dark,4)+e(290,281,12,5,'#a66c5f')
function seated(c:string,chest:string,hand=c){
  return mirror(e(176,498,72,64,c,9))+e(300,441,139,122,c,9)+e(300,469,89,83,chest)
    +mirror(at(207,454,e(0,0,37,78,c,7),1,15))+paws(hand)
}
const face=(c:string)=>p('M118 214 C122 47 478 47 482 214 C482 252 518 277 482 331 C421 422 179 422 118 331 C82 277 118 252 118 214Z',c,9)

// Drawn on the same 600-square rig as the original cast.
const band = p('M115 208 Q300 -11 485 208 Q432 171 300 175 Q162 172 115 208','sari',8)
 + line('M179 172Q300 112 421 172',10,gold)+o(300,150,30,gold,6)+o(300,150,17,'teal',5)
const crow = {
 body:mirror(line('M222 430L209 530M174 555Q194 525 237 539M178 526Q205 516 235 529',19)
   +line('M222 430L209 529M174 555Q194 525 237 539M178 526Q205 516 235 529',9,gold))
  +e(300,377,155,133,'raven',9)+e(300,442,98,53,'#777b99')
  +mirror(p('M203 352Q103 313 44 461Q70 449 89 452Q77 462 76 488Q118 477 141 452L128 485Q202 470 214 411Z','raven',8)
    +line('M92 449Q127 404 154 404M149 446Q167 426 186 421',6,'#8890b3'))
  +collar,
 head:face('raven')+p('M242 110Q218 103 216 36Q236 64 272 60Q268 47 276 26Q318 70 352 63Q386 63 411 110','raven',8)
   +mirror(p('M142 272C147 165 258 146 300 233V361Q197 403 142 272','#a5b9d0'))+blush
}
const mouse = {
 body:line('M406 508 C516 612 601 435 516 430 Q447 427 469 491',28)+line('M406 508 C516 612 601 435 516 430 Q447 427 469 491',15,'#ffb89f')
   +seated('silk','cream','#f9ac90')+collar,
 head:mirror(o(124,170,102,'silk',8)+o(125,171,78,'#f69491',6))+face('silk')+e(300,320,133,64,ivory)+blush+nose+whiskers
   +p('M177 143L148 42L245 84L300 11L354 84L452 42L428 143Q300 88 177 143Z','straw',10)
   +line('M191 120Q300 77 416 120',12,ivory)+o(300,87,29,'sari',6)
}
const elephant = {
 body:e(300,421,167,127,'silk',9)
   +mirror(p('M158 425L154 539Q178 571 279 552L273 449','silk',8)
     +many(3,i=>e(178+i*38,543,18,16,'silver',4)))
   +collar,
 head:mirror(p('M165 163C46 25 -16 171 38 269Q0 404 148 388L204 317Z','silk',9)
    +p('M151 189C36 86 27 218 73 275Q40 346 129 353L194 307Z','#d18b97',6))
   +face('silk')+band+blush+mirror(p('M237 301Q190 331 205 394Q224 364 269 359Z','cream',6))
}
const mouthHeights:Record<string,number>={A:4,B:11,C:20,D:28,E:17,F:8,G:22,H:13,X:0}
async function rig(name:string,{head,body}:typeof crow){
 const layers:Record<string,string>={body,head,eyes_open:mirror(eye),eyes_closed:mirror(shut)}
 for(const [pose,h] of Object.entries(mouthHeights)){
   const w=pose==='G'||pose==='E'?22:43
   layers['mouth_'+pose]=name==='crow'
   ?p('M228 302Q300 225 372 302L300 335Z','straw',8)
    +p('M228 302Q300 307 372 302Q300 '+(381+h)+' 228 302Z','tangerine',7)
    +(h?e(300,310,w,h,dark,3)+e(300,310+h/2,w*.63,h*.32,rose):'')
    +mirror(o(280,285,4,ink))
   :h?e(300,337,w,h,dark,4)+e(300,337+h/2,w*.61,h*.35,rose)
   :line('M266 327Q300 370 334 327',7,dark)
 }
 await Promise.all(Object.entries(layers).map(([key,v])=>save('assets/characters/'+name+'/'+key,v,600)))
}
const tinyEyes=mirror(at(222,218,e(0,0,28,36,dark,4)+o(-8,-12,11,ivory)+o(12,7,5,ivory)))
const mango=p('M191 96C43 49 27 319 117 361C219 407 376 289 328 158Q299 80 191 96Z','tangerine',10)
 +line('M113 212Q112 144 157 137',15,ivory)+line('M198 105Q178 62 210 21',12)
 +p('M185 66Q285 3 366 85Q260 144 185 66Z','mint',9)+line('M204 66L316 76',5,'#397043')
const trunk=p('M134 23C120 192 131 344 245 329Q365 300 356 169L275 162Q263 225 226 204L255 27Q190 -4 134 23','silk',10)
 +line('M146 76Q177 64 213 84M142 112Q166 102 202 115M144 148L189 151M174 263L203 246M198 289L219 267',7,'#656590')
 +e(318,163,48,26,'silver',8)+e(314,160,23,9,'plum')
const songbird=e(185,235,109,105,'straw',8)+e(170,254,72,69,ivory)
 +p('M216 189Q313 152 366 264Q291 302 211 240Z','sari',9)
 +o(140,143,91,'tangerine',9)+p('M73 152 L12 192L73 203L117 184Z',gold,7)
 +o(121,136,24,dark)+o(113,128,9,ivory)+line('M124 327L125 353L93 353M208 332L208 353L176 353',11)
const chime=line('M50 84L200 17L350 84M50 84H350',16)
 +many(5,i=>at(65+i*67,84,line('M0 0V62',7)
  +p('M-21 45 H21V'+(195+((3*i)%5)*20)+'H-21Z',i%2?'mint':'straw',7)
  +line('M-15 90H17M-15 106H17',7,'#786339')+line('M-9 115V183',6,ivory)))
const squirrel = p('M210 342C443 392 407 0 284 56Q212 89 271 150Q342 224 209 259Z','tan',10)
 +line('M272 301Q399 224 291 94',16,ivory)+e(160,279,112,99,'tan',9)
 +e(141,272,72,76,ivory)+mirror(e(65,90,37,61,'tan',8)+e(65,90,21,42,rose),152)
 +e(152,160,126,110,'tan',9)+line('M109 76Q133 85 133 122 M190 76Q169 82 169 122',13,ivory)
 +at(-28,21,tinyEyes+blush+nose,.6)+line('M124 214Q151 238 173 214',6)
 +mirror(e(95,313,48,32,'tan',7),152)
const monarch=mirror(p('M198 186Q64 -57 23 74Q12 149 105 203Q11 296 87 332Q156 375 198 225Z','tangerine',16,dark)
 +line('M52 70Q146 95 184 207L98 204M150 172L74 125M134 213L93 273M181 227L125 300',8,dark)
 +many(4,i=>o(50+i*23,59+i*18,7,ivory)),200)
 +e(200,207,20,104,dark)+mirror(line('M199 126Q197 43 156 18',9),200)
const log=p('M57 126H293Q395 124 398 245Q385 353 293 351H61Z','chocolate',8)
 +many(4,i=>line('M72 '+(163+i*45)+'l220 1',8,'#ca7949'))
 +e(99,237,89,115,'tan',8)+e(94,237,58,83,dark,6)+at(288,141,leaf('mint',ivory),1,29)
const otter=e(203,274,112,115,'tan',8)+e(203,286,77,88,'cream')
 +mirror(o(82,117,48,'tan',8)+o(82,117,25,rose),200)+e(200,173,148,112,'tan',9)
 +e(200,219,82,58,ivory)+at(-28,-8,tinyEyes+nose+whiskers,.76)+line('M164 234Q200 259 236 234',7)
 +mirror(e(119,295,41,32,'tan',8),200)
const fish=p('M271 195L368 113Q336 201 379 271L259 234Z','straw',8)
 +e(167,207,147,94,'white',9)+p('M124 146Q192 36 264 137Z','teal',8)
 +p('M162 199L251 186Q239 253 162 199','teal',7)+o(91,187,27,dark)+o(84,178,9,ivory)
 +line('M44 226Q71 245 85 227',6)
const fern=many(7,i=>at(198,350,line('M0 0Q36 -109 2 -269',10,'#1f5f4d')
 +many(9,j=>at(11,-36-j*25,leaf(i%2?'mint':'teal',ivory),.72,j%2?47:-54)),.62+.30*Math.sin(i*Math.PI/6),-61+20*i))
const banner=p('M200 59Q308 -17 367 100Q418 207 307 310L200 381L93 310Q-16 208 33 100Q87 -17 200 59Z','mint',10,'#165a4f')
 +line('M200 364V100 M196 323L73 209M202 312L323 151',7,'#b7f185')
 +o(200,181,137,ivory,7,'#33885d')+o(200,181,123,'none',5,'#ffd484')
const pebble=p('M36 249Q20 117 139 67Q258 21 335 120Q433 249 313 325Q259 375 119 340Q43 315 36 249Z','silver',10,'#40385d')
 +p('M56 225Q83 104 164 87Q269 46 331 171Q202 84 56 225','#fff9ec')
 +line('M97 291Q188 359 292 303',8,'#7878a9')
const props={ripeMango:mango,trunk,songbird,bambooChime:chime,squirrel,monarch,mouseLog:log,otter,minnow:fish,riverFern:fern,banner,pebble}

async function backdrop(key:string,base:string,detail:string){
 const input=svg(detail,1920,1080)
 await sharp('public/assets/backgrounds/'+base+'.png')
 .composite([{input}]).png({palette:true,dither:0,effort:5}).toFile('public/assets/backgrounds/'+key+'.png')
}
async function draw(){
 await rig('mouse',mouse);await rig('elephant',elephant);await rig('crow',crow)
 for(const [key,art] of Object.entries(props))await save('assets/props/'+key,art,400)
 const branch= line('M0 246C254 395 471 49 853 227Q946 260 1130 139',43,ink)
  +line('M0 246C254 395 471 49 853 227Q946 260 1130 139',30,'#964a30')
 const orchard=branch+g('translate(1920 0) scale(-1 .75)',branch)
  +many(23,i=>{
   const x=17+i*85,y=209+Math.sin(.013*x)*37+rnd(55)
   return at(x,y,many(7,j=>at(0,0,leaf(j%2?'mint':'#2c845b','#b9d668'),.84+rnd(.72),55*j))
    +(i%4===0?at(-18,5,mango,.23,17):''),.62+rnd(.24))
  })+e(840,945,758,103,'#aaa856')+e(844,928,760,96,'#ffde90')
  +many(130,()=>e(300+rnd(1110),884+rnd(85),rnd(10)+2,3,'#ebba68'))
 const stream=p('M0 630Q453 529 730 587T1920 592 V1080 H0Z','river')
  +many(156,()=>at(rnd(1920),602+rnd(481),line('M0 0q19 -7 48 0t33 0',4,ivory),.53+rnd(.9),0,.55))
  +many(22,()=>at(rnd(1920),685+rnd(422),e(0,0,51,17,'#338668')+e(0,-4,51,15,'mint')+at(0,-13,bloom('#ff89ac')),.45+rnd(1.13)))
  +many(2,i=>at(180+1570*i,785,e(0,8,226,66,'#237574')+e(0,-13,198,66,'#787174',8)+e(0,-47,199,54,'#98bc4f',7)
     +many(20,()=>at(rnd(356)-178,rnd(23)-47,bloom(rose),.26+rnd(.45)))))
  +many(4,i=>at(290+i*440,1046,riverGrass(),.9+rnd(.3)))
 await backdrop('orchard','title',orchard); await backdrop('stream','river',stream)
}
function riverGrass(){return many(7,i=>at(0,85,leaf(i%2?'mint':'teal',ivory),1+rnd(.47),19*i-64))}
draw().catch(error=>{console.error(error);process.exitCode=1})
