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
function trunk(night:boolean,wide=false){
  const bark=night?'#3b2a49':'bark', rim=night?'#251f3f':'#673633'
  return g(`scale(${wide?1.3:1},1)`,
    p('M-100 0 H370 C235 200 279 294 477 44 L587 -40 H739 Q535 263 331 321 C221 391 268 679 430 735 Q425 747 341 737 Q260 712 214 665 Q228 743 275 782 Q219 797 131 718 Q118 773 30 789 L46 690 L-88 773 Z',bark,6,rim)
    +many(8,i=>at(i*28,0,line('M78 8 C-43 258 26 431 23 522 Q20 656 66 714',5+rnd(11),rim),1,0,.38))
    +line('M445 720 C214 609 261 345 341 300 Q463 238 567 96 M195 686 Q155 561 208 368',9,night?'#674365':'#c58b56')
    +many(7,i=>{
      const x=320+44*i,y=310-i*33,len=54+rnd(214)
      return at(x,y,line(`M0 0 Q-16 53 2 ${len}`,5,rim)+many(6,j=>at(1,len-24*j,leaf(j%2?'#28715d':'#509653','#99ba60'),.43,j%2?126:-136)))
    }))
}
function bamboo(x:number,y:number,scale:number,angle:number,light:boolean){
  return at(x,y,many(8,i=>at(0,-145*i,
    p('M-19 5 Q-14 -83 -20 -145 H20 Q14 -75 19 5 Z',light?'#9fb755':'#438955',3,'#3f713e')+
    line('M-10 -125 L-10 -6',4,'#c4d257')+line('M-20 -3 L19 -3',8,'#355f3e')+
    line('M-21 -8 L23 -8',4,'#d1c851')+(i%3===1?spray(0,0,.8):''))),scale,angle)
}
function landscape(id:string){
  if(id==="courtyard")return potteryYard()
  const night=id==='hollow', festival=id==='glade',river=id==='river',grove=id==='finale'
  const bg=night?'night':grove||id==='title'?'dawn':'sky'
  let art=p('M0 0H1920V1080H0Z',bg)
  const sx=night?1320:grove?930:1220
  art+=at(sx,266,many(5,i=>g('',o(0,0,112+i*45,ivory),.12))+o(0,0,106,ivory)+(night?o(-36,-23,98,'#343776'):''))
  if(night) art+=many(120,()=>at(rnd(1920),rnd(545),spark,.12+rnd(.45)))
  else art+=many(10,()=>at(rnd(1920),rnd(329)+90,p('M-164 10 Q-162 -20 -93 -17 Q-65 -90 -13 -51 Q34 -132 82 -28 Q145 -25 157 10Z',ivory)+line('M-92 23H81',6,ivory),rnd(.9)+.6,0,.55))
  art+=p('M0 430 Q320 192 600 415 Q770 307 942 434 Q1234 230 1448 395 Q1732 170 1920 420 V780 H0Z',night?'#505489':'#94c2a2')
  art+=p('M0 420 Q325 352 674 544 Q887 385 1170 491 Q1440 361 1920 425 V740 H0Z',night?'#3a437c':'#6bb29c')
  for(let j=0;j<2;j++){
    const c=(night?['#394673','#27385f']:['#57a493','#388971'])[j]!
    art+=many(21,i=>{
      const x=i*100, y=520+j*86+rnd(51)-Math.abs(x-960)*.17
      return line(`M${x} ${y}v242`,15,c)+treeTop(x,y,.38+rnd(.53),c,night?'#7b83a5':'#89c788')
    })
    art+=p(`M0 ${520+j*60}Q960 ${670+j*57} 1920 ${520+j*60} V820H0Z`,c)
  }
  art+=p('M0 629 Q386 657 916 630 T1920 640 V1080 H0Z',night?'shade':'lawn')
  art+=many(320,()=>at(rnd(1920),666+rnd(399),e(0,0,14,2,night?'#72959c':'#fbef9e'),rnd(1.7)+.3,0,.42))
  if(id==='map'||id==='title')art+=p('M960 622 Q1217 667 1012 716 T1160 832 Q1543 889 1342 1080 H491 Q1025 924 739 831 T863 695 Q1104 643 960 622','#fce19b')+(id==='map'?p('M950 792 Q469 714 195 620 L269 614 Q570 700 936 731 L1590 619 H1660 Q1323 727 950 792','#fce19b'):'')
  if(river){
    art+=p('M0 609 Q513 677 975 621 T1920 617 V1080 H0Z','river')
    art+=many(162,()=>at(rnd(1920),665+rnd(410),line('M0 0 q13 -6 30 0 t30 0',3,ivory),rnd(1.9)+.25,0,.45))
    art+=many(15,()=>at(rnd(1920),660+rnd(400),e(0,0,63,17,'#38836b')+e(2,-5,64,15,'#8abb58')+at(0,-12,bloom('#ff9691')),rnd(1.25)+.43))
  }
  art+=many(15,i=>spray((i%2?1920:0)+(i%2?-1:1)*rnd(482),604+rnd(84),1+rnd(.7),night))
  if(grove) art+=many(34,i=>bamboo(i%2?rnd(621)-50:1980-rnd(616),669+rnd(220),.84+rnd(.8),rnd(27)-13,i%3===0))
  else art+=trunk(night,id==='title')+g('translate(1920 0) scale(-.79 1)',trunk(night))
  art+=many(26,i=>treeTop(i*80,-126+Math.pow(Math.abs(i-12)/12,3)*206+rnd(58),1.15+rnd(.77),night?'#182e4a':i%2?'#20685b':'#24584b',night?'#30626a':'#80b35f'))
  if(festival)art+=many(4,i=>at(480*i,66,
    line('M0 0 Q240 205 480 0',5,ink)+many(12,j=>at(j*40+20,410*((j+.5)/12)*(1-(j+.5)/12),p('M-21 0H21 L0 72Z',pick([gold,'#ff795b','#ec4086','#1cb8af']),3,ivory)+o(0,18,7,ivory),1,37-7*j))))
  art+=many(13,i=>spray(i*162,1143+rnd(51),1.55+rnd(1.43),night))
  art+=many(27,i=>spray(i%2?rnd(330):1920-rnd(330),741+rnd(364),1.27+rnd(1.58),night))
  art+=many(48,i=>at(i%2?rnd(354):1920-rnd(354),729+rnd(343),bloom(pick(night?['#adb8eb','#c483ac']:['#ffa446','#ef6753','#ffecad'])),.43+rnd(.85),rnd(90)))
  art+=many(44,()=>at(rnd(1920),215+rnd(775),night?g('',o(0,0,20,gold),.17)+o(0,0,6,ivory):spark,.24+rnd(.75),0,.35+rnd(.59)))
  return art
}
async function backgrounds(){
  mkdirSync('public/assets/backgrounds',{recursive:true})
  for(const name of process.env.YARD_ONLY?['courtyard']:['title','map','river','glade','hollow','finale','courtyard']){
    const raw=await sharp(svg(landscape(name),1920,1080)).removeAlpha().raw().toBuffer()
    // Fine paper grain, plus mottled washes in the larger flat shapes.
    for(let i=0;i<raw.length;i+=3){
      const x=i/3%1920,y=Math.floor(i/5760)
      const v=rnd(8)-4+2*Math.sin(.042*x+.023*y)+2*Math.cos(.032*y-.014*x)
      for(let j=0;j<3;j++)raw[i+j]=Math.max(0,Math.min(255,raw[i+j]!+v))
    }
    await sharp(raw,{raw:{width:1920,height:1080,channels:3}}).png({palette:true,dither:0,effort:4}).toFile('public/assets/backgrounds/'+name+'.png')
  }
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
function tiger(cub=false){
  const coat=cub?'#ffd391':'tangerine'
  const tail='M393 517 C556 567 579 396 529 418 C484 437 530 471 535 427'
  const body=line(tail,52)+line(tail,36,'#fc9f33')+line('M502 492 l32 19 M447 506 l8 34 M526 418 l-8 23',18,dark)
    +seated(coat,'cream','cream')
    +mirror(p('M175 435 l49 9 -54 16ZM162 475 l39 3 -37 17Z',dark))
    +(cub?p('M181 339 Q300 425 425 338 L440 456 L331 528 Q315 539 295 537 L172 463 Z','teal',7)+at(310,464,bloom(gold,8),1.5):collar)
  const head=roundEar(coat,'#e57a5c')+face(coat)
    +mirror(p('M173 254 Q233 244 300 296 V381 Q194 386 143 334 Q118 279 173 254','cream'))
    +e(300,328,89,52,'cream')
    +(cub?at(411,123,bloom('#f45c69',8),2.38):mirror(p('M123 198 Q139 206 171 210 L120 232 Z M111 250 Q133 268 166 270 L107 284 Z M241 101 L266 91 L268 148Z',dark))+p('M278 89 L322 89 Q320 130 300 163 Q280 130 278 89',dark))
    +blush+whiskers+nose
  return {body,head}
}
function deer(){
  const body=seated('tan','cream','chocolate')+collar+mirror(o(200,437,12,ivory)+o(183,465,8,ivory)+o(210,468,7,ivory))
  const head=mirror(
    line('M241 160Q128 89 178 21 M174 90Q121 86 106 46',27)
    +line('M241 160Q128 89 178 21 M174 90Q121 86 106 46',14,'#ae794e')
    +p('M175 218 Q25 236 26 96 Q171 97 175 218','tan',9)
    +p('M150 199 Q76 202 56 127 Q137 142 150 199','#ffc399'))
    +face('tan')+p('M256 116 Q200 81 220 56Q246 85 280 76Q258 40 286 32Q300 67 349 83 Q372 92 380 118','tan',7)
    +mirror(p('M147 236 Q163 158 272 187 Q265 256 300 276 L300 387 Q149 373 147 236','cream')
    +e(251,142,10,16,ivory)+e(283,166,8,12,ivory))
    +o(300,127,12,ivory)+e(300,316,95,66,'cream')+blush+nose
  return {body,head}
}
function monkey(){
  const tail='M403 531C570 592 611 348 513 377C472 389 478 439 519 430'
  const body=line(tail,47)+line(tail,30,'#a05830')+seated('chocolate','face','face')+collar
  const head=mirror(o(111,248,87,'chocolate',9)+o(108,250,57,'face',6)+line('M71 244 Q86 207 108 238 Q86 229 93 267',7))
    +face('chocolate')+p('M201 109 Q241 94 216 50 Q247 54 271 71 Q297 18 353 45 Q317 46 322 79 Q365 65 395 111','chocolate',8)
    +p('M300 184 C213 80 90 211 158 286 C114 366 261 383 300 381 C340 383 486 366 442 286 C510 211 387 80 300 184Z','face',6)
    +blush+mirror(e(288,286,7,9,ink))
  return {body,head}
}
function pandit(){
  const body=mirror(at(211,514,e(0,0,133,55,'straw',9),1,16))
    +e(300,432,156,115,'tangerine',9)+p('M410 340L197 494Q215 532 249 536L455 395Z','sari',6)
    +mirror(at(168,438,e(0,0,46,77,'tangerine',8)+o(0,59,43,'face',8),1,25))
    +many(13,i=>o(184+i*19,381+95*Math.sin(i*Math.PI/12),11,'chocolate',4))+o(300,488,19,gold,6)
  const head=mirror(o(127,251,45,'face',8)+o(109,296,15,gold,6))+face('face')
    +p('M122 220Q180 307 300 308Q420 307 478 220Q515 286 474 335Q470 401 408 398Q359 451 289 436Q248 433 195 389Q144 397 128 341Q90 303 122 220Z','white',8)
    +mirror(p('M289 282Q224 268 194 319Q224 311 258 323L300 303Z','white',5)
    +line('M181 182 Q212 148 250 171',19,ivory))
    +e(300,281,32,24,'#e4935d',6)
    +line('M289 140 V175 Q300 197 311 175 V140',8,ivory)+line('M300 147V174',6,'#db4931')
    +p('M103 195 Q66 131 136 106 C136 1 417 -32 459 83 Q554 122 485 191 Q278 105 103 195Z','tangerine',9)
    +p('M119 112Q307 43 490 176 Q339 42 215 33Q172 47 119 112Z','straw',6)
    +p('M112 164 Q339 86 420 45 Q465 50 471 94 Q231 111 112 164Z','sari',5)
    +o(393,92,29,gold,6)+o(393,92,17,'teal',4)
  return {body,head,glasses:mirror(o(221,241,54,'none',6)+line('M165 233L126 219',6))+line('M275 233Q300 211 325 233',6)}
}
function croc(){
  const forest='#27553d'
  const body=p('M253 437 Q481 520 562 376 Q620 566 368 549Z','mint',9,forest)
    +many(5,i=>at(433+i*31,461-i*i*4,p('M-17 0L0 -30L20 1Z','#479451',6,forest),1,-5-i*14))
    +seated('mint','cream','mint')
    +line('M234 464H366 M244 494H356 M264 524H336',6,'#d6974d')
  const head=mirror(e(218,212,102,104,'mint',8,forest))+p('M165 243Q300 177 435 243L450 325H150Z','#91d55a')
    +e(300,313,225,85,'cream',9,forest)+e(300,243,92,20,'#91d55a')
    +p('M75 321C15 232 214 248 300 273 C386 248 585 232 525 321 Q428 351 300 331 Q172 351 75 321Z','mint',8,forest)
    +mirror(e(174,287,15,10,forest)+p('M150 338 L196 340 Q176 394 150 338Z',ivory,6,forest)+line('M195 170Q226 146 246 169',8,forest))
  return {body,head}
}
function bird(owl:boolean){
  const c=owl?'chocolate':'blue'
  const tail=owl?'':many(17,i=>at(300,388,p('M0 0 Q-95 -175 -31 -242 Q0 -286 31 -242 Q95 -175 0 0','teal',6,'#104d58')
    +e(0,-220,31,42,'#97d047',3,'#1d755c')+e(0,-217,23,30,gold)+e(0,-212,18,24,'#237ba1')+o(0,-208,13,'#273878')+line('M0 -183V-31',4,'#93c858'),1.03,-113+i*14.125))
  const body=tail+mirror(many(3,i=>at(227+i*22,550,e(0,0,15,28,'straw',6),1,i*20-35)))
    +e(300,435,146,124,c,9)+e(300,449,109,98,owl?'cream':'teal')
    +many(3,i=>many(3,j=>at(253+j*47,435+i*33,line('M-14 0Q0 23 14 0',6,owl?'#bf7244':'#7cf6d2'))))
    +mirror(at(167,429,e(0,0,49,95,c,8)+line('M-21 12Q-3 49 22 14 M-15 44Q0 65 16 43',6,owl?'#e89d62':'#75d5fe'),1,22))
  const head=(owl?mirror(p('M138 211 Q94 169 102 64 Q208 109 237 155Z',c,9))
    :many(3,i=>at(300,133,line('M0 0V-90',8,'#12396a')+o(0,-92,23,'teal',6)+o(0,-90,11,gold),1,i*31-31)))
    +face(c)+mirror(e(217,251,95,112,'cream',5)+e(222,235,65,76,owl?'#ebac49':'#53bad4')+e(222,235,54,65,ivory))
    +p('M270 284 Q300 257 330 284 L300 309Z','straw',6)
    +mirror(line('M156 144Q217 124 259 163',10,owl?'#f9b463':'#9de6f2')+e(195,321,19,11,rose))
  return {body,head}
}
const characters:Record<string,{head:string,body:string,glasses?:string}>={
  jackal:jackal(),tiger:tiger(),baby:tiger(true),deer:deer(),monkey:monkey(),pandit:pandit(),croc:croc(),peacock:bird(false),owl:bird(true)
}
async function puppets(){
  for(const [id,drawing] of Object.entries(characters)){
    const saveLayer=(name:string,art:string)=>save('assets/characters/'+id+'/'+name,art,600)
    await saveLayer('head',drawing.head)
    await saveLayer('body',drawing.body)
    await saveLayer('eyes_open',mirror(eye)+(drawing.glasses??''))
    await saveLayer('eyes_closed',mirror(shut)+(drawing.glasses??''))
    for(const [i,key] of [...'ABCDEFGHX'].entries()){
      const w=[31,42,41,35,24,18,33,30,39][i]!
      const h=[6,11,19,24,16,19,10,15,0][i]!
      const smile=key==='X'?line('M-39 -7 Q0 30 39 -7',8,dark)
        :e(0,4,w,h,dark,5,dark)+e(0,4+h*.59,w*.65,h*.39,'#ff8175')
          +(key==='B'||key==='G'?e(0,-1,w*.69,5,ivory):'')
      await saveLayer('mouth_'+key,at(300,id==='croc'?340:id==='pandit'?342:329,smile))
    }
  }
  for(const dim of [180,512]){
    const icon=p('M0 0H600V600H0Z','teal')+o(300,300,270,gold)
      +at(-60,14,characters.tiger!.head+mirror(eye)+line('M261 322Q300 359 339 322',8,dark),1.2)
    await save(dim===180?'apple-touch-icon':'icon-512',at(0,0,icon,dim/600),dim)
  }
}
if (!process.env.TRAIL_ONLY) puppets()
// Props occupy a consistent 400-unit box; the fan and pot take runtime tints.
const frog=mirror(e(93,290,64,49,'mint',9)+e(88,332,62,19,'mint',8),200)
  +e(200,265,124,87,'mint',9)+e(200,279,92,66,'cream')
  +mirror(o(122,118,74,'mint',9),200)+e(200,186,166,88,'mint',9)
  +mirror(o(121,119,50,ivory,7)+o(126,122,33,dark)+o(113,107,12,ivory)+e(93,193,24,13,rose)+e(146,344,53,21,'mint',8),200)
  +line('M134 193 Q200 249 266 193',11)
const flower=at(200,186,
  mirror(at(0,108,leaf('#209560','#acd857'),1.2,-71),0)
  +many(9,i=>at(0,0,e(0,-86,43,89,'sari',7),1,40*i))
  +many(9,i=>at(0,0,e(0,-58,22,55,'#ffc184'),1,40*i+20))
  +o(0,0,66,gold,8)+o(-18,-21,14,ivory)
  +line('M-23 17Q0 36 23 17',6))
const butterfly=mirror(p('M187 223C-38 -10 -2 381 135 344Q189 319 187 223Z','teal',11,dark)
  +o(118,278,31,ivory)+o(118,278,20,'#326cb1')
  +p('M191 206C96 -45 -123 14 112 205Q145 225 191 229Z','tangerine',12,dark)
  +at(118,138,e(0,0,23,64,'#cd3947'),1,-46)
  +o(65,93,19,ivory)+o(99,75,10,ivory)+o(110,177,10,gold)
  +line('M192 141Q187 69 145 73',7)+o(145,73,11,ink),200)
  +e(200,232,23,97,ink)+o(200,160,34,dark)+o(191,149,8,ivory)
const basket=line('M68 183C84 -2 316 -2 332 183',32)+line('M68 183C84 -2 316 -2 332 183',17,gold)
  +p('M24 165H376L326 324Q200 386 74 324Z','straw',11)
  +many(8,i=>line(`M${56+41*i} 199 L${100+i*29} ${320+15*Math.sin(i*3.14/7)}`,10,'#92532f'))
  +many(3,i=>line(`M${55+i*13} ${224+i*40} q${145-i*13} 69 ${290-i*26} 0`,20,'#955632')
    +line(`M${55+i*13} ${221+i*40}q${145-i*13} 69 ${290-i*26} 0`,11,'#ffda73'))
  +e(200,166,182,46,'straw',10)+e(200,160,163,29,'chocolate',7)
function fruit(x:number,y:number,rotation:number){
  return at(x,y,e(0,0,82,96,'jamun',11,'#371d4f')+at(-39,-42,e(0,0,14,28,'#e4bbff'),1,23)+o(-49,3,8,ivory),1,rotation)
}
const stem=line('M180 180Q241 72 212 26',18,'#4d4d29')
  +at(211,86,leaf('#49aa5c','#195a45'),1.3,-76)
  +at(210,108,leaf('#aed957','#316642'),1.44,64)
const berry1=stem+fruit(202,194,7)
const berry2=stem+fruit(127,194,22)+fruit(277,193,-22)
const berry=berry2+fruit(214,281,12)
const fan=at(200,356,many(9,i=>at(0,0,p('M-8 0 Q-70 -278 0 -261 Q70 -278 8 0Z','white',6,'#473e4b'),i===4?1.29:1.27-Math.abs(i-4)*.14,12*i-48))
  +o(0,-172,109,'#fff',5,'#9cb4bb')+o(0,-13,29,'white',6,'#473e4b'))
const pot=p('M94 110 C103 194 32 174 35 251 Q41 364 200 364Q359 364 365 251 C368 174 297 194 306 110Z','white',11,dark)
  +line('M51 217Q200 279 349 217 M66 309Q200 361 334 309',10,'#7896a5')
  +many(7,i=>o(66+45*i,259+30*Math.sin(i*Math.PI/6),12,'#90aeba'))
  +e(200,113,140,59,'white',11,dark)+e(200,103,117,39,'#7a8b9c',7,dark)+e(200,117,96,24,'#fff')
  +line('M130 137V188Q150 213 168 182V143 M188 144V164Q198 181 208 161V144',12,'#fff')
const bun=p('M25 237 C19 13 373 13 375 237 Q363 332 197 332 Q37 330 25 237Z','straw',11)
  +line('M44 246 Q200 311 356 246',21,'#ffcd80')
  +many(3,i=>at(112+i*81,126-(i%2)*23,line('M27 0Q-16 44 -17 83',22,'#9b5027')+line('M17 1Q-19 38 -24 70',14,ivory)))
  +many(9,i=>at(82+i*30,227+i%2*18,e(0,0,4,8,ivory),1,i%2?32:-30))
const bee=at(200,224,
  line('M-87 0L-178 0',12,dark)+at(-61,-95,e(0,0,47,104,'white',9),1,-48)
  +at(6,-90,e(0,0,45,108,'white',9),1,4)
  +e(-31,0,130,96,'straw',10,dark)
  +line('M-99 -75Q-137 0 -99 75 M-25 -82Q-60 0 -25 82',32,dark)
  +line('M77 -80Q73 -132 63 -130 M127 -80Q148 -125 176 -117',7,dark)+o(61,-131,13,dark)+o(170,-119,13,dark)
  +o(82,-10,91,'straw',10,dark)+o(71,-30,19,dark)+o(143,-30,15,dark)
  +o(65,-36,7,ivory)+o(139,-35,6,ivory)+e(45,6,15,9,rose)+line('M85 8Q104 32 127 8',7),.92,-12)
const shell=p('M160 341 Q-5 236 26 170 Q20 131 64 122 Q69 75 125 79 Q140 35 200 61 Q260 35 275 79 Q331 75 336 122 Q380 131 374 170 Q405 236 240 341Z','sari',11)
  +mirror(line('M167 321Q95 231 60 146 M186 315Q157 217 132 102',14,'#ffbf9f'),200)
  +line('M200 312V90',16,'#ffbf9f')+e(200,336,62,19,'cream',8)
const jar=p('M102 97Q102 132 63 157L63 331Q64 369 113 369H287Q336 369 337 331L337 157Q298 132 298 97Z','white',12)
  +p('M85 183Q176 151 315 183V327Q315 348 287 348H113Q85 348 85 327Z','jamun')
  +p('M78 48Q80 35 98 35H302Q320 35 322 48V94Q308 109 78 94Z','sari',10)
  +many(8,i=>line(`M${103+27*i} 54v24`,8,'#ffb48a'))
  +e(200,264,92,68,ivory,6)+at(115,184,berry,.42)
const sun=at(200,200,many(12,i=>at(0,0,p('M-26 -116L0 -180L26 -116Z',gold,8),1,i*30))
  +o(0,0,117,'straw',9)+mirror(o(44,-12,18,dark)+o(41,-18,7,ivory)+e(72,21,19,12,rose),0)
  +line('M-30 24Q0 57 30 24',9))
const tree=mirror(o(113,186,87,'mint',9),200)+o(200,115,95,'mint',9)
  +p('M175 193 Q200 154 225 193Q215 314 273 362Q217 379 127 362Q185 314 175 193Z','tan',9)
  +line('M200 255L117 191 M200 243L273 151',16)
  +o(89,155,18,rose,5)+o(226,79,18,rose,5)+o(292,202,18,rose,5)
const bell=at(200,200,o(0,-135,42,'straw',10)+o(0,-135,21,ivory,6)+o(0,116,51,'sari',10)
  +p('M-158 98 C-93 34 -144 -117 0 -117C144 -117 93 34 158 98Z','straw',11)
  +line('M-71 -3Q-68 -61 -32 -65',19,ivory)
  +e(0,92,166,32,'straw',11),.96,15)
const star=p('M200 26 L256 134 L376 153 L289 240 L310 358 L200 302 L90 358 L111 240 L24 153 L144 134Z','straw',16)
  +line('M78 172L163 158L196 95',13,ivory)+o(157,203,16,dark)+o(243,203,16,dark)+line('M176 232 Q200 255 224 232',8)
const sign=p('M19 27L122 12L258 25L365 11L384 43L376 192L390 343L366 386L190 377L34 391L11 341L21 175Z','wood',11)
  +line('M27 48Q183 31 370 45 M24 347Q139 366 370 342',8,'#c1803f')
  +line('M50 66Q190 50 365 73 M55 321Q270 347 365 307',5,'#ffe4a3')
  +mirror(o(42,91,10,ink)+o(38,87,4,ivory),200)
function potteryYard(){
 const adobe='#ca623e', tile='#9b482d'
 const arch=p('M-201 679V406C-205 284 0 257 0 211C0 257 205 284 201 406V679Z','#ffdb91',10,tile)
 +p('M-175 679V420C-175 310 0 288 0 247C0 288 175 310 175 420V679Z','#853b37',7,'#fff4b6')
 +many(3,i=>line('M-175 '+(463+96*i)+'h350',13,adobe)+many(4,j=>at(-166+j*82,388+i*96,pot,.19)))
 return p('M0 0H1920V1080H0Z','sky')+o(943,173,120,ivory)
 +many(12,i=>treeTop(i*175,210+rnd(100),1,'#48776a','#b5ce70'))
 +p('M0 178H1920V770H0Z','#e98d53')+many(4,i=>at(260+468*i,0,arch))
 +p('M0 598H1920V1080H0Z','#f6bc7a')
 +many(8,i=>line('M0 '+(610+i*i*9)+'H1920',4,'#dc985d'))
 +many(20,i=>line('M'+(i*115-130)+' 1080L'+(360+i*64)+' 602',4,'#dc985d'))
 +p('M0 149H1920V212H0Z',tile)+many(42,i=>at(46*i,134,p('M-22 -54H22L26 54Q0 73 -26 54Z',i%2?adobe:'#e68452',4,tile)))
 +many(5,i=>at(24+468*i,605,p('M-26 -392L26 -392L37 0H-37Z','#ffcf85',7,tile)+many(5,j=>p('M-43 '+(-j*88)+'h86v-16h-86Z',adobe,4,tile))))
 +many(12,i=>at(130+rnd(1720),600+rnd(460),spark,.35+rnd(.46),0,.66))
 +many(12,i=>spray(i%2?rnd(76):1920-rnd(68),805+rnd(358),1.4,false))
 +many(15,i=>treeTop(i*145,-90+rnd(120),.98,'#175b52','#94c65e'))
}
function jackal(){
 const coat='#4855b3',mid='#7886ef'
 return {body:p('M397 521 Q600 483 559 244 Q448 321 421 397Z',coat,9)+p('M559 244 Q500 289 483 321 Q524 314 557 354Z',ivory,7)
 +seated('tan',ivory,coat)+collar+o(423,477,25,mid)+o(388,438,11,coat),
 head:mirror(p('M137 220Q59 94 116 29Q219 65 226 137Z',coat,8)+p('M136 165Q100 93 128 57L200 144Z','#ff997a',5))
 +face('tan')+p('M117 215 C125 50 474 47 482 214 Q446 248 422 201 Q411 299 384 208 Q361 158 316 227 Q264 260 285 163 Q224 150 184 177 Q185 236 155 193Z',coat,5)
 +mirror(p('M300 313Q205 254 91 272Q153 375 300 397Z',ivory))+e(300,334,91,57,ivory)+nose+blush+o(355,148,24,mid)+o(395,156,10,mid)+o(175,312,17,coat)+o(203,323,7,mid)}
}
const scarf=p('M35 135Q123 51 221 136T369 122L369 278Q279 338 188 268T35 281Z','white',9)
 +many(9,i=>line('M38 '+(145+i*16)+'l-29 9M366 '+(135+i*16)+'l27 -9',7))
 +many(4,i=>at(79+i*80,190+(i<2?-20:20),p('M-25 0L0 -34L25 0L0 34Z','none',8,'#562d49')))
const wheel=e(200,297,109,32,'tan',10)+p('M146 167H254V294Q200 327 146 294Z','tan',8)
 +e(200,197,184,89,'chocolate',9)+e(200,169,187,92,'straw',9)+e(200,169,138,66,'none',7)
 +at(105,15,pot,.47)
const vat=p('M38 115H362L311 323Q200 381 89 323Z','blue',9)+e(200,115,165,65,'cream',9)+e(200,117,137,49,'jamun',5)+many(5,i=>o(104+i*43,119+(i%2)*18,17-i,'#b6abf9'))
const pigeon=p('M141 317L32 244L152 230Z','#55567f',9)+e(213,249,134,87,'#9badcd',9)
 +e(172,250,81,54,'#7880af',7)+o(290,169,74,'#a2bbcf',9)+p('M344 166L393 190L342 206Z',gold,6)+line('M260 175Q285 194 306 173',9)
const marigolds=line('M0 68Q200 276 400 68',11,'#387c45')+many(13,i=>at(18+i*30,87+83*Math.sin(i*Math.PI/12),bloom(i%2?gold:'#ff8d19',10),1.55))
 +at(133,196,bell,.34)

const props={scarf,wheel,vat,pigeon,marigolds,frog,flower,butterfly,basket,berry,berry1,berry2,fan,pot,bun,bee,shell,jar,sun,tree,bell,star,sign}
async function renderProps(){
  for(const [id,content] of Object.entries(props))await save('assets/props/'+id,content,400)
}
if (!process.env.TRAIL_ONLY) renderProps()

if (!process.env.TRAIL_ONLY && !process.env.SKIP_FORESTS) backgrounds()

// Separate planes allow the forest to scroll at different speeds as the pair walks.
async function trailArt(){
  seed=761
  const layer=(name:string,art:string,w:number,h:number)=>sharp(svg(art,w,h)).resize({width:2016,withoutEnlargement:true}).png({palette:true,dither:0}).toFile('public/assets/backgrounds/trail-'+name+'.png')
  const hill=(y:number,c:string)=>p('M0 '+y+many(7,()=>`q188 ${-125-rnd(225)} 388 0`)+'v700H0Z',c)
  const dome=(x:number,y:number,size:number)=>at(x,y,
    p('M-64 190V0H64V190Z','#e5aa72')+p('M-79 0 Q-78 -43 0 -83 Q78 -43 79 0Z','#cf7863')+
    line('M-84 2H84',10,'#ffe695')+line('M0 -76v-43',6,'#94514b')+
    p('M0 -122q19 17 55 7Q28 -88 0 -98Z','#d95139')+
    many(3,i=>at(38*i-38,20,p('M-11 60V13Q-11 3 0 0Q11 3 11 13V60Z','#9f6150'))),size)
  const sky=p('M0 0H2520V1080H0Z','sky')+
    many(8,i=>g('',o(1680,293,110+30*i,ivory),.094))+o(1680,293,102,ivory)+
    many(12,i=>at(i*225,210+rnd(174),p('M-164 10 Q-162 -20 -93 -17 Q-65 -90 -13 -51 Q34 -132 82 -28 Q145 -25 157 10Z',ivory),.5+rnd(.65),0,.65))+
    hill(499,'#96c9ad')+hill(553,'#6cb198')+dome(1110,462,.59)+dome(1290,475,.61)+dome(1200,425,.85)+
    many(29,i=>treeTop(i*94,558+rnd(45),.36+rnd(.41),'#398d77','#87c06c'))+
    p('M0 555H2520V1080H0Z','river')+many(140,()=>e(rnd(2520),560+rnd(139),9+rnd(65),2+rnd(4),'#bce3b1'))
  await layer('hills',sky,2520,1080)
  const road=p('M0 58H1920V500H0Z','lawn')+many(80,i=>e(24*i,58,27+rnd(40),12+rnd(22),'#9bb957'))+
    many(110,i=>at(18*i,74+rnd(34),spray(0,0,.19+rnd(.35))))+
    p('M0 126Q470 167 960 126T1920 126V398Q1470 353 960 398T0 398Z','cream')+
    many(166,()=>e(rnd(1920),157+rnd(207),3+rnd(24),2+rnd(5),pick(['#e7bf79','#fff5ce','#f6d38a'])))+
    many(72,()=>at(rnd(1920),80+rnd(41),bloom(pick([rose,ivory,gold])),.3+rnd(.55)))
  await layer('path',road,1920,500)
  const canopy= many(12,i=>treeTop(i*130,36+rnd(54),1.15,'#216b55','#92bc57'))+
    many(19,i=>at(i*81,95+rnd(24),leaf('#438842','#adc15d'),.55+rnd(.76),120+rnd(102)))
  await layer('boughs',canopy,1440,300)
  await layer('tree',at(96,-5,trunk(false),.94)+many(9,i=>spray(70+48*i,750,.58+rnd(.58)))+
    many(10,i=>treeTop(i*86,14+rnd(65),1,'#266748','#85b24e')),900,790)
  await layer('flowers',many(25,i=>spray(i*58,233,.79+rnd(1.14)))+
    many(30,i=>at(57*i,110+rnd(109),bloom(pick([ivory,gold,rose,'#ee6041'])),.55+rnd(1.2))),1440,240)
}
if(!process.env.SKIP_FORESTS) void trailArt()
