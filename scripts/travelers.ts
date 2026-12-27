/** Original profile rig for the forest paths. Run node --import tsx scripts/travelers.ts.
 * Each cel has a local pivot at its center. Preserve order in engine/Travelers.ts.
 */
import sharp from 'sharp'

const ink='#522d29', dark='#301c27', cream='#fff5d9', baby='#ffd391', gold='#ffcd4b'
const colors:Record<string,string[]> = {
  thigh:['#de8546','#c97239'],ankle:['#c97239','#ab5126'], tan:['#f6b66c','#bd622e'], ivory:['#fffbe8','#ffd99d'], chocolate:['#a25e38','#723223'],
  scarf:['#37cac5','#067282'], red:['#ff8565','#c4345c'], iris:['#492137','#a35126'],
  orange:['#ffbf47','#ef7425']
}
const defs=Object.entries(colors).map(([k,v])=>`<linearGradient id="${k}" x2="0%" y2="100%"><stop stop-color="${v[0]}"/><stop offset="1" stop-color="${v[1]}"/></linearGradient>`).join('')
const attr=(fill:string,w:number,s=ink)=>`fill="${colors[fill]?'url(#'+fill+')':fill}" stroke="${w?s:'none'}" stroke-width="${w}"`
const path=(d:string,c:string,w=0,s=ink)=>`<path d="${d}" ${attr(c,w,s)}/>`
const line=(d:string,w=6,c=ink)=>path(d,'none',w,c)
const oval=(x:number,y:number,rx:number,ry:number,c:string,w=0,s=ink)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" ${attr(c,w,s)}/>`
const dot=(x:number,y:number,r:number,c:string,w=0)=>oval(x,y,r,r,c,w)
const at=(x:number,y:number,content:string,rot=0,scale=1)=>`<g transform="translate(${x} ${y}) rotate(${rot}) scale(${scale})">${content}</g>`
function flower(c:string){
  return Array.from({length:8},(_,i)=>at(0,0,oval(0,-16,9,17,c),45*i)).join('')+dot(0,0,12,gold)+dot(-4,-4,4,'white')
}
const antlers='M-53 -93Q-102 -136 -82 -181 M-89 -145Q-117 -144 -135 -169 M50 -98Q79 -134 69 -183 M69 -145 Q103 -153 104 -184'
const head=line(antlers,19)+line(antlers,9,'#b2784a')
 +path('M62 -57 Q105 -148 150 -133 Q138 -51 62 -57','tan',7)
 +path('M86 -68 Q109 -113 134 -117 Q119 -73 86 -68','#ffc399')
 +path('M-122 7 C-124 -90 -86 -130 -8 -130 Q92 -133 106 -45 Q106 -12 136 5 C195 63 120 110 38 109 C-46 112 -126 89 -122 7Z','tan',7)
 +path('M-88 10 Q-90 -44 -29 -44 Q3 -44 15 8 Q25 20 48 10 Q52 -50 79 -44 Q96 -42 106 -3 Q111 6 139 15 C185 68 106 106 36 105 Q-74 109 -88 10','ivory')
 +path('M-65 -110 Q-93 -127 -79 -149 Q-56 -128 -38 -137 Q-58 -164 -39 -171 C-29 -148 13 -149 20 -119','tan',6)
 +oval(-84,19,20,10,'#ffab84')+oval(112,21,13,7,'#ffab84')
 +oval(47,53,69,48,'ivory')
 +[[-47,-89,7],[-21,-71,6],[1,-101,8],[14,-78,5],[41,-95,6]].map(([x,y,r])=>oval(x,y,r,r*1.45,cream)).join('')
const ear=path('M12 8 Q-73 40 -112 -51 Q-37 -70 12 8Z','tan',7)+path('M0 4 Q-62 19 -89 -39 Q-31 -42 0 4','#ffc399')
const eye=oval(0,0,30,36,cream,5)+oval(8,0,20,30,'iris',3)+oval(10,-3,17,22,dark)
 +dot(3,-15,8,'#eefcff')+dot(17,7,4,'white')+line('M-22 -46 Q-4 -62 15 -53',6)
const lids=line('M-23 5 Q0 -19 22 5 M-22 -35Q-8 -50 13 -43',6)
const eyes=(open:boolean)=>at(-30,-5,open?eye:lids)+at(76,-6,open?eye:lids,0,.8)
const nose=path('M-25 -1 C-28 -23 27 -21 25 -4 Q23 5 4 13 Q-3 16 -25 -1Z',dark,3)+oval(-8,-9,9,4,'#ac7062')
const smile=line('M-24 -6 Q-6 15 22 -6',6,dark)
const laugh=path('M-23 -10Q-3 -5 24 -11 C18 22 -17 28 -23 -10Z',dark,4,dark)+path('M-12 9Q-6 0 12 8Q0 20 -12 9','#ff8d85')
const body=path('M-173 -42 C-144 -100 -46 -77 42 -79 Q86 -80 106 -146 L179 -115 Q178 -12 165 30 C147 95 23 88 -58 74 Q-176 72 -173 -42Z','tan',7)
 +path('M-148 5 Q-66 53 5 43 Q90 42 114 -115 L173 -108 Q177 45 119 61 Q26 95 -94 64 Q-145 50 -148 5','ivory')
 +[[-143,-29,9],[-127,-51,8],[-108,-22,9],[-75,-55,8],[-86,8,9],[-62,-18,8],[-34,11,7],[-10,-11,9],[21,17,9],[49,-8,7],[57,-45,7]].map(([x,y,r])=>dot(x,y,r,cream)).join('')
 +path('M79 -91Q123 -58 185 -82L187 -56 Q142 -26 71 -62Z','red',6)
 +dot(166,-55,21,gold,5)+dot(166,-55,11,'#169793',4)
const tail=path('M0 11 Q-68 19 -91 -60 Q-30 -76 3 -16Z','tan',7)+path('M-84 -54Q-53 -8 -3 -5L-3 8Q-59 13 -84 -54',cream)
const thigh=path('M-25 -13 C-52 25 -24 43 -16 103 A16 16 0 0 0 16 103 C18 55 47 35 31 -10 Q5 -28 -13 -21','thigh',6)
const calf=path('M-16 0 Q-17 10 -12 55 Q-12 83 -14 91 L14 91 Q8 68 16 11 L16 0','ankle',6)
 +path('M-11 59L11 60L10 86L-10 86Z','ivory')
const hoof=path('M-15 -10 Q-1 -22 18 -10 Q38 4 31 16 Q16 23 -14 17 Q-24 11 -15 -10Z','chocolate',6)+line('M17 8 L19 17',4)
const cubHead=[-1,1].map(i=>dot(i*68,-56,39,baby,5)+dot(i*68,-56,25,'#e57a5c',4)).join('')
 +path('M-94 -3 Q-90 -83 -3 -80 Q82 -81 92 -7 C130 84 2 90 -50 71 Q-119 48 -94 -3',baby,6)
 +path('M-83 33 Q-49 -3 14 26 Q68 -4 95 21 C95 88 -73 95 -83 33','ivory')
 +oval(-62,23,18,8,'#ffaf8b')+oval(79,22,12,6,'#ffaf8b')
 +line('M-34 35L-95 29 M-33 43L-89 55 M62 36L101 30M63 44L99 54',3)
 +dot(-25,34,2,ink)+dot(-22,42,2,ink)+dot(54,35,2,ink)+dot(50,42,2,ink)
 +at(55,-62,flower('#f45c69'),-5,.9)+at(18,29,nose,0,.65)
const cubEyes=(open:boolean)=>at(-24,3,open?eye:lids,0,.7)+at(55,3,open?eye:lids,0,.58)
const cubBody=oval(0,0,61,68,baby,5)
 +path('M-58 -48 Q-4 3 54 -49L57 16L9 56L-61 13Z','scarf',5)+at(6,11,flower(gold),0,.58)
 +oval(-41,46,33,28,baby,5)+oval(-31,66,27,21,'ivory',5)+line('M-21 70Q-25 76 -21 85M-11 69Q-14 73 -11 78',3)
const arm=path('M-11 -6Q-31 11 -17 57Q4 75 17 53Q21 12 12 -5',baby,5)
 +oval(0,55,20,18,'ivory',4)+line('M6 61Q3 65 7 71M15 58Q13 63 15 65',3)
const curl='M0 0 C-85 10 -107 -95 -65 -85 Q-51 -79 -63 -62'
const cubTail=line(curl,32)+line(curl,22,'#ffac30')+line('M-39 -22L-50 -6M-62 -44L-80 -38 M-66 -72L-84 -78',10,dark)
const cels=[head,ear,eyes(true),eyes(false),nose,smile,laugh,body,tail,thigh,calf,hoof,cubHead,cubEyes(true),cubEyes(false),cubBody,arm,cubTail]
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="2000" height="1600" stroke-linecap="round" stroke-linejoin="round"><defs>${defs}</defs>${cels.map((c,i)=>at(200+400*(i%5),200+400*Math.floor(i/5),c)).join('')}</svg>`
await sharp(Buffer.from(svg)).png({palette:true,colors:256}).toFile('public/assets/props/travelPair.png')
