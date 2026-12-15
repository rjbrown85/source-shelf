// Small molded objects, drawn once at build time and embedded in both editions.
const colors={
 sea:['#adf7ff','#45baff','#146ada','#134195'],leaf:['#dbff8b','#8ae357','#38ad56','#16783f'],
 teal:['#bdfff1','#55e3cc','#14abac','#077181'],rose:['#ffb49e','#ff6d6d','#e53853','#ae2e55'],
 plum:['#f8d0ff','#d095ff','#9051d8','#693299'],gold:['#fff6ac','#ffcf48','#ff8d20','#bc5e25'],
 oak:['#ffdf9b','#f8b563','#d9843d','#9d542d'],cream:['#fff','#fff8e5','#f5d7b6','#cd9976'],
 navy:['#8caeff','#4677da','#234a99','#152b68'],slate:['#cce6f6','#7695c3','#384e82','#202d5a']
}
const fill=c=>c.startsWith('#')?c:'url(#'+c+')'
const rect=(x,y,w,h,r,c)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill(c)}"/>`
const ball=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill(c)}"/>`
const path=(d,c)=>`<path d="${d}" fill="${fill(c)}"/>`
const group=(transform,s)=>`<g transform="${transform}">${s}</g>`
const drop=s=>'<g filter="url(#shadow)">'+s+'</g>'
const star=(x,y,k)=>group('translate('+x+' '+y+') scale('+k+')',path('M-3-12Q0-18 3-12L6-7L13-6Q19-5 14 0L9 5L10 12Q11 18 5 15L0 12L-6 15Q-12 18-10 11L-9 5L-14 0Q-19-5-13-6L-6-7Z','gold'))
function svg(body,view='0 0 120 120'){
let defs=Object.entries(colors).map(([k,v])=>['','R','H'].map(t=>{
let tag=t==='R'?'radialGradient':'linearGradient',attrs=t==='R'?'cx="34%" cy="25%" r="79%"':t==='H'?'':'x1=".25" x2=".65" y2="1"'
return '<'+tag+' id="'+k+t+'" '+attrs+'>'+v.map((color,i)=>'<stop offset="'+[0,.34,.78,1][i]+'" stop-color="'+color+'"/>').join('')+'</'+tag+'>'}).join('')).join('')
return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="'+view+'"><defs>'+defs+'<filter id="shadow" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="1.2" dy="3" stdDeviation="2" flood-color="#220938" flood-opacity=".28"/></filter></defs>'+body+'</svg>'
}
const earth=group('rotate(14 60 58)',rect(55,84,11,23,5,'slateH')+'<path d="M61 7A48 48 0 1 1 12 55" fill="none" stroke="url(#gold)" stroke-width="7" stroke-linecap="round"/>'+ball(60,55,41,'seaR')+drop(path('M29 29Q36 20 47 19Q55 20 55 25Q56 31 46 32L44 39Q39 46 32 47Q28 49 32 53L43 56Q48 50 55 54L67 61Q74 66 66 72L60 76L56 85Q51 92 48 82L45 73Q35 68 37 60L29 57Q23 53 23 47Q22 39 29 29Z','leaf')+path('M73 21Q86 25 94 39L88 44L79 41L77 47L69 50Q63 51 65 43L70 36Q62 34 67 30Z','leaf')+path('M89 54Q99 56 96 65Q94 77 82 82L79 68Q72 66 75 61L80 55Z','leaf')))+rect(35,103,51,11,6,'navy')
const book=(y,c)=>rect(13,y,94,28,10,c)+rect(25,y+4,82,19,8,'cream')+rect(41,y+11,62,2,1,'#dcb894')+rect(15,y,95,6,3,c)+rect(15,y+21,95,7,3,c)+rect(12,y+1,16,25,7,c+'H')
const pile=group('rotate(5 60 90)',book(78,'sea'))+group('translate(5 0) rotate(-5 60 60)',book(50,'rose'))+group('rotate(4 60 37)',book(22,'gold')+path('M70 28L84 28L84 56L77 51L70 56Z','teal'))
const video=group('rotate(-8 60 60)',rect(11,30,100,70,21,'rose')+rect(12,25,97,70,21,'roseR')+drop(path('M49 44Q49 37 56 40L82 56Q89 60 82 65L56 80Q49 84 49 77Z','cream')))
const pencil=group('rotate(33 88 65)',rect(80,13,18,78,8,'goldH')+rect(80,11,18,16,6,'roseH')+rect(79,24,20,9,3,'slateH')+path('M80 84H98L91 104Q89 108 87 104Z','cream')+path('M85 98H93L91 104Q89 108 87 104Z','slate'))
const journal=group('rotate(-8 56 60)',rect(19,15,75,92,12,'plum')+rect(22,17,69,86,9,'cream')+rect(17,11,74,89,12,'plum')+rect(31,27,46,29,6,'cream')+rect(37,35,35,4,2,'plum')+rect(37,43,24,4,2,'plum')+[25,43,61,79].map(y=>rect(11,y,17,9,4,'slate')).join(''))+drop(pencil)
const spine=(x,y,h,w,c,r=0)=>group('translate('+x+' '+y+') rotate('+r+' '+w/2+' '+h+')',rect(0,0,w,h,7,c+'H')+rect(3,3,w-6,4,2,'#ffffff66')+rect(1,h-15,w-2,5,2,'#ffedb5cc')+rect(1,14,w-2,6,2,'#ffffffba')+rect(w*.35,27,w*.3,h*.25,w*.15,'#ffffff80'))
const plant=path('M50 96Q23 94 17 68Q38 63 50 91M53 95Q54 63 79 62Q81 84 53 95','leaf')+path('M48 89Q26 59 44 42Q64 57 51 89','leaf')+rect(28,86,42,40,15,'rose')+rect(24,83,50,13,6,'rose')+ball(42,102,2,'#582449')+ball(55,102,2,'#582449')+'<path d="M45 108Q49 113 53 108" fill="none" stroke="#582449" stroke-width="2" stroke-linecap="round"/>'
const row=spine(78,44,82,22,'gold')+spine(100,26,100,25,'sea')+spine(125,49,77,20,'plum')+spine(164,33,92,23,'teal',-13)
const shelf=drop(plant+row+group('translate(180 52) scale(.66)',book(82,'rose')+book(54,'gold'))+group('rotate(10 216 69)',star(216,69,1.1))+rect(7,124,263,18,9,'oak')+rect(14,125,245,4,2,'#ffe7af99'))+star(91,17,.46)+star(252,37,.52)+ball(65,32,4,'gold')+ball(195,24,3,'rose')
export const art={website:svg(drop(earth)),book:svg(drop(pile)),video:svg(drop(video)),other:svg(drop(journal)),shelf:svg(shelf,'0 0 278 155'),logo:svg(drop(row+rect(68,123,117,17,9,'oak')),'60 16 134 137')}

