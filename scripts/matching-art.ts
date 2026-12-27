/** Forest of Friends. Self-contained SVG illustrations rendered to local PNGs.
 *  Coordinates are deliberately shared across all puppet layers. */
import sharp from 'sharp'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

const ink='#522d29', ivory='#fff5d9', gold='#ffcd4b', rose='#ff8266', dark='#301c27'
const grades:Record<string,string[]> = {
  sky:['#82dcca','#ffedaf','#ffcf88'],night:['#182558','#4c4d96','#f5a889'],
  dawn:['#ffbb85','#ffe396','#ffeba5'],river:['#51aeab','#8edfc5','#348f9c'],
  lawn:['#9bb957','#dfda76','#9bb657'],shade:['#43528a','#506599','#344774'],
  bark:['#ae6940','#723b31'], foliage:['#258277','#174949'], straw:['#ffda71','#c06b25'],
  tan:['#efa866','#b55d30'],tangerine:['#ffba41','#f77b26'],cream:['#fffbe8','#ffd99d'],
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
const pick=(colors:string[])=>colors[Math.floor(rnd(colors.length))]!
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
const spark=p('M0 -21 Q2 -2 15 0 Q2 3 0 21 Q-2 2 -15 0 Q-2 -3 0 -21',ivory)
function spray(x:number,y:number,scale:number,night=false){
  return at(x,y,many(8,i=>at(0,0,leaf(pick(night?['#324571','#22616b','#317577']:['#19665d','#37854c','#5ba650','#208573','#8cbe4a']),night?'#509894':'#aec85f'),.6+rnd(.68),i*23-91)),scale)
}
function treeTop(x:number,y:number,scale:number,c:string,lights:string){
  return at(x,y,e(0,8,121,89,c)+many(13,i=>{
    const t=i*2*Math.PI/13
    return o(110*Math.cos(t),74*Math.sin(t),29+rnd(23),c)
  })+many(29,()=>at(rnd(220)-110,rnd(141)-77,e(0,0,5,15,lights),.6+rnd(.45),rnd(120)-60,.45)),scale)
}
const eye=e(222,234,34,42,ivory,6,dark)+e(226,237,28,36,'#804222')+e(227,232,26,32,dark)+o(218,217,10,'white')+o(239,244,5,ivory)+line('M190 219Q184 220 177 211',6,dark)
const shut=line('M189 240 Q218 211 251 240 M192 238L182 234',10,dark)
const paws=(c:string)=>mirror(e(198,531,55,43,c,8)+line('M171 555 Q167 535 177 532 M193 564 Q186 539 199 538',5))
const roundEar=(c:string,center:string)=>mirror(o(148,133,73,c,9)+o(148,133,48,center,5))
const blush=mirror(g('',e(180,282,31,16,'#ff765c'),.57)+line('M195 175 Q220 158 239 172',8))
const collar= p('M195 357 Q300 435 405 357 L393 399 Q300 461 207 399Z','sari',7)+o(300,435,25,gold,6)+o(300,435,13,'#32aa94',4)
const whiskers=mirror(line('M204 312 L107 300 M199 329 L116 343',4)+o(219,318,4,ink)+o(235,332,4,ink)+o(238,311,4,ink))
const nose=p('M269 283 C268 264 332 264 331 283 Q330 296 300 306 Q270 296 269 283Z',dark,4)+e(290,281,12,5,'#a66c5f')
function seated(c:string,chest:string,hand=c){
  return mirror(e(176,498,72,64,c,9))+e(300,441,139,122,c,9)+e(300,469,89,83,chest)
    +mirror(at(207,454,e(0,0,37,78,c,7),1,15))+paws(hand)
}
const face=(c:string)=>p('M118 214 C122 47 478 47 482 214 C482 252 518 277 482 331 C421 422 179 422 118 331 C82 277 118 252 118 214Z',c,9)
// Storybook characters use the same registration points as the original cast.
const tortoise={
  body:e(300,392,221,154,'#2b8470',10)+e(300,388,206,143,'#407149',7)
    +many(10,i=>at(300,399,p('M-48 -95L-38 -130L0 -148L38 -130L48 -95L0 -73Z','#97bf42',7,'#274734'),1,i*36))
    +e(300,449,139,117,'straw',7)+line('M189 441Q300 480 411 441 M193 497Q300 535 407 497',6,'#b5642e')
    +mirror(at(151,435,e(0,0,56,85,'mint',8)+e(-24,13,14,20,'#438441'),1,29))
    +paws('mint')+collar,
  head:face('mint')+p('M116 268Q211 309 300 267 Q389 309 484 268 C540 426 60 426 116 268','cream')
    +mirror(e(282,284,6,8,ink)+o(158,227,9,'#6a9d3b')+o(145,250,6,'#67993b'))
    +at(300,127,bloom('#ffd151',5),1.08)+blush
}
const swan={
  body:e(300,472,168,88,'white',7)+mirror(p('M240 504Q112 577 61 424 Q8 346 50 257Q133 370 262 402Z','white',8)
    +line('M58 331Q80 382 124 409 M71 394Q95 443 139 451',9,'#8bb4ba'))
    +p('M242 304Q272 392 226 483 Q300 565 374 483Q328 392 358 304','white',7)
    +at(300,459,bloom('#fe7956',7),1.65),
  head:e(300,224,162,144,'white',8)
    +p('M274 115Q248 64 270 47Q275 73 299 76 Q285 44 328 23 Q311 57 352 95','white',8)
    +p('M222 304Q300 240 378 304Q300 420 222 304','tangerine',7)+blush
}
const rabbit={
  body:seated('white','cream')+collar,
  head:mirror(at(205,153,e(0,0,54,167,'white',9)+e(0,0,30,136,'#ffb2a7'),.96,-24))
    +g('translate(30 79) scale(.9 .82)',face('white'))+blush
    +mirror(line('M210 306L128 298 M210 328L131 343',6))
    +p('M276 287Q300 264 324 287Q300 328 276 287','#ff9276',6)
    +at(402,124,bloom('#fe576e',7),1.85)
}
const lion={
  body:seated('tangerine','cream','straw')+collar,
  head:o(300,249,231,'chocolate',9)+many(14,i=>at(300,249,o(0,-193,52,'#a24c29',7),1,i*360/14))
    +o(300,249,211,'#a24c29')+roundEar('straw','#e78c4e')+face('straw')
    +mirror(e(253,311,66,53,'cream'))+whiskers+nose
    +p('M241 121 Q246 60 304 74Q280 56 294 41Q354 45 368 97Q353 130 307 135L319 108Q292 132 241 121','chocolate',7)+blush
}
async function drawCast(){
  for(const [id,drawing] of Object.entries({tortoise,swan,rabbit,lion})){
    const put=(piece:string,value:string)=>save('assets/characters/'+id+'/'+piece,value,600)
    await put('body',drawing.body)
    await put('head',drawing.head)
    await put('eyes_open',id==='lion'?mirror(line('M189 230 Q220 261 251 230 M197 235L186 241',10,dark)):mirror(eye))
    await put('eyes_closed',mirror(shut))
    for(const [i,key] of [...'ABCDEFGHX'].entries()){
      const w=[31,42,41,35,24,18,33,30,39][i]!
      const h=[6,11,19,24,16,19,10,15,0][i]!
      const smile=key==='X'?line('M-39 -7 Q0 30 39 -7',8,dark)
        :e(0,4,w,h,dark,5,dark)+e(0,4+h*.59,w*.65,h*.39,'#ff8175')
          +(key==='B'||key==='G'?e(0,-1,w*.69,5,ivory):'')
      await put('mouth_'+key,at(300,id==='swan'?314:329,smile))
    }
  }
}
const mango=at(200,181,p('M-100 -24C-88 -118 89 -131 101 5C123 174 -47 206 -122 121C-79 104 -135 42 -100 -24Z','straw',11)
  +line('M46 -30 Q103 52 23 113',14,'#fff599')
  +line('M-4 -92L-14 -151',15)
  +at(-4,-104,leaf('#519a43','#c8ed64'),1.43,88),1,-13)
const lotusPad=at(200,240,p('M-189 -24A189 127 0 1 1 -157 63L0 0Z','#237a5a',7,'#185e4d')
  +p('M-189 -44A189 127 0 1 1 -157 43L0 -20Z','mint',7,'#276132')
  +many(9,i=>{const t=(i-4)*.63;return line('M0 -20L'+(164*Math.cos(t))+' '+(-20+104*Math.sin(t)),4,'#d2e471')})
  +o(110,25,12,'#edfff6')+o(127,4,6,'#edfff6'))
function petal(c:string,edge:string){
  return p('M0 0Q-138 -100 0 -226Q138 -100 0 0Z',c,8,edge)
    +line('M0 -29Q-43 -87 -8 -170',6,'#fff9da')
}
const bud=(base:string,edge:string)=>at(200,322,
  at(0,0,petal(base,edge),1.22)
  +mirror(at(0,0,petal(base,edge),.97,-28),0)
  +at(0,0,petal(base,edge),.8)
  +mirror(at(0,0,leaf('#197856','#a5da5d'),1.03,-83),0))
const lotusBloom=at(200,200,many(12,i=>at(0,0,petal(i%2?'#ff97b8':'#ffe6f5','#bb5266'),.86,i*30))
  +o(0,0,131,ivory,9,'#ffb963'))
const canopyLeaf=at(200,204,
  p('M0 -153C208 -153 206 73 0 183C-206 73 -208 -153 0 -153Z','mint',10,'#285639')
  +line('M0 -193Q-6 -130 0 145',11,'#235e40')
  +mirror(line('M-1 -92Q-38 -91 -88 -91 M-1 -23 Q-40 -5 -116 -17 M-1 36 Q-34 68 -92 54 M-1 93Q-12 105 -45 112',7,'#237449'),0)
  +mirror(line('M-4 -138Q-116 -135 -128 -40',8,'#effd85'),0))
const canopyFlip=at(200,204,
  p('M0 -153C208 -153 206 73 0 183C-206 73 -208 -153 0 -153Z','cream',10,'#285639')
  +line('M0 -193L0 -155',11,'#235e40')+o(0,-11,102,'#fff9d4',5,'#f2ca60'))
const dragonfly=at(200,182,
  mirror(at(-76,-23,e(0,0,114,38,'white',8,'#256475')+line('M-81 4H110',5,'#70bdca'),1,32)
    +at(-82,52,e(0,0,92,30,'white',8,'#256475'),1,-17),0)
  +many(6,i=>o(0,24+i*26,26-i*2,'teal',7))
  +mirror(o(23,-18,25,'white',7)+o(27,-18,13,dark),0),.95,-18)
const koi=at(200,200,
  p('M59 14 Q125 -80 171 -69Q164 -20 139 5Q189 18 190 77Q87 72 59 14Z','tangerine',9)
  +e(-34,3,120,80,'white',9)
  +p('M-136 -39Q-90 -95 -26 -67 Q-13 -38 -65 -27Z M16 -58 Q104 1 34 49Q-5 10 16 -58Z','#ef683e')
  +o(-99,-9,16,dark)+o(-94,-14,6,ivory)+line('M-142 20Q-133 39 -116 29',7)
  +at(-20,38,e(0,0,31,52,'tangerine',8),1,-50),.97,-25)
const pondReed=at(200,350,mirror(at(0,0,leaf('#256342','#8cbc53'),1.9,-43),0)
  +line('M0 0Q-9 -125 35 -223',13,'#287558')+at(38,-240,e(0,0,21,83,'chocolate',8),1,19)
  +line('M-139 -2Q0 22 150 -2',11,'#d7ffff'))
const leafBowl=at(200,213,e(0,-18,176,75,'#285639',9)
  +p('M-177 -19Q0 87 177 -19Q140 149 0 145Q-140 149 -177 -19Z','mint',9,'#1b503e')
  +line('M-149 10Q0 92 149 10 M0 36V123 M-37 36Q-60 61 -108 64 M37 36Q60 61 108 64',8,'#eeef6f'))
const canopyBug=at(200,226,o(0,0,128,'sari',12)+line('M0 -95V121',12)
  +mirror(o(-65,30,20,dark)+o(-48,-26,22,dark)+line('M-36 -119L-74 -169',8)+o(-75,-170,13,dark),0)
  +e(0,-88,78,56,dark)+mirror(o(-33,-86,20,'#fff')+o(-26,-83,10,dark),0),1,27)
const canopyRoots=many(3,i=>at(105+i*80,0,
  line('M0 0C-32 129 68 173 0 287Q-9 322 39 336',19,'#6c4030')
  +line('M0 0C-32 129 68 173 0 287Q-9 322 39 336',8,'#c68a55')
  +at(19,170,leaf('#418948','#dbeb86'),.76,135),1-i*.12))
const canopyParrot=at(200,193,p('M-82 37Q-116 111 -91 192Q-40 162 -10 94','teal',10)
  +e(0,21,99,130,'mint',9)+e(7,-65,100,90,'mint',9)
  +p('M41 -43Q155 -78 120 14L42 -1Z','sari',9)
  +o(28,-81,31,ivory,7)+o(35,-84,19,dark)+o(42,-89,7,ivory)
  +at(-56,47,e(0,0,46,81,'teal',8),1,30)
  +line('M-62 -3Q-13 26 42 9',13,'#cc4545'))
const lionTail=line('M43 353C227 359 270 282 220 141',39)
  +line('M43 353C227 359 270 282 220 141',23,'#ffbe46')
  +p('M219 185Q137 75 251 21Q304 161 219 185Z','chocolate',10)
const props={fruitMatch:mango,lotusPad,lotusPink:bud('#ffabc8','#ac4367'),lotusWhite:bud('white','#438395'),
  lotusBloom,canopyLeaf,canopyFlip,pondDragonfly:dragonfly,pondKoi:koi,pondReed,leafBowl,canopyBug,canopyRoots,canopyParrot,lionTail}
async function drawProps(){
  for(const [id,content] of Object.entries(props)) await save('assets/props/'+id,content,400)
}

function landscape(pond:boolean){
  const bark=(d:string)=>line(d,127,'#59362f')+line(d,114,'#80432c')+line(d,54,'#a86136')
  let a=p('M0 0H1920V1080H0Z',pond?'sky':'dawn')
  a+=at(1280,220,o(0,0,94,ivory)+many(6,i=>g('',o(0,0,100+i*45,ivory),.09)))
  a+=p('M0 400Q449 52 660 340 Q843 143 1052 346 Q1508 4 1920 316V1080H0Z','#8ac2a0')
  for(let row=0;row<2;row++){
    const col=row?'#28776b':'#499a80'
    a+=many(26,i=>treeTop(i*80,315+rnd(81)+row*42,.45+rnd(.4),col,'#b4d164'))
    a+=p('M0 375H1920V1080H0Z',col)
  }
  if(pond){
    a+=p('M0 400Q400 439 940 391T1920 368V1080H0Z','river')
    a+=many(280,()=>at(rnd(1920),417+rnd(660),e(0,0,24,2,ivory),.55+rnd(2),0,.35+rnd(.4)))
    a+=many(27,()=>at(rnd(1920),431+rnd(160),e(0,0,58,15,'#337856')+at(0,-14,bloom('#ffbad6')),rnd(.73)+.25))
    a+=many(12,i=>at(i%2?1844+rnd(96):rnd(141),620+rnd(480),e(0,0,78,23,'#1a7959')+e(0,-5,79,22,'#6eac5f'),1+rnd(1.2)))
    a+=many(4,i=>at(58+51*i,506,leaf('#286649','#87b953'),1+rnd(.6),rnd(100)-40))
  } else {
    a+=p('M0 817 Q402 781 910 834 T1920 836V1080H0Z','lawn')
    a+=many(70,()=>at(rnd(1920),850+rnd(219),e(0,0,15,3,'#fff29a'),.8+rnd(),0,.54))
    a+=bark('M64 994Q-67 78 820 -114')+bark('M1823 1060Q2018 418 1699 -98')
    a+=bark('M-56 188Q509 236 969 172T1929 203')
    a+=bark('M-68 411Q193 490 490 440')
    a+=many(11,i=>at(i*195,172+rnd(36),line('M0 0V72',5,ink)+at(0,40,leaf('#268854','#9fc465'),.92,82)+at(-36,42,mango,.18)))
    a+=many(6,i=>at(i<3?rnd(416):rnd(183)+1721,211,canopyRoots,.35+rnd(.55)))
    a+=many(50,i=>at(i%2?rnd(181):1740+rnd(185),760+rnd(300),bloom(i%3?gold:rose),.51+rnd(.41)))
  }
  a+=many(22,i=>treeTop(i*96,-107+Math.abs(i-10)*10+rnd(54),1.05+rnd(.45),i%2?'#12565b':'#177662','#81b853'))
  a+=many(16,i=>spray(i*130,1199+rnd(87),1.5+rnd(.7)))
  a+=many(12,i=>spray(i%2?rnd(140):1836+rnd(104),899+rnd(260),1.5+rnd(.6)))
  a+=many(56,()=>at(rnd(1920),220+rnd(845),spark,.25+rnd(.46),0,.68))
  return a
}
async function drawBackgrounds(){
  mkdirSync('public/assets/backgrounds',{recursive:true})
  for(const name of ['pond','canopy']){
    const raw=await sharp(svg(landscape(name==='pond'),1920,1080)).removeAlpha().raw().toBuffer()
    for(let i=0;i<raw.length;i+=3){
      const x=i/3%1920,y=Math.floor(i/5760)
      const wash=rnd(6)-3+2*Math.sin(.032*x+.023*y)+3*Math.cos(.016*y-.016*x)
      for(let j=0;j<3;j++)raw[i+j]=Math.max(0,Math.min(255,raw[i+j]!+wash))
    }
    await sharp(raw,{raw:{width:1920,height:1080,channels:3}})
      .png({palette:true,colours:155,effort:4,dither:0}).toFile('public/assets/backgrounds/'+name+'.png')
  }
}
await Promise.all([drawCast(),drawProps(),drawBackgrounds()])
