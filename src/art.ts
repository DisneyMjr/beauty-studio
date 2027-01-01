import {clients,color,targets,type Run} from './model.ts'
const path=(d:string,f:string,extra='')=>'<path d="'+d+'" fill="'+f+'" '+extra+'/>'
const oval=(x:number,y:number,w:number,h:number,c:string,o=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+w+'" ry="'+h+'" fill="'+c+'" opacity="'+o+'"/>'
const line=(d:string,c:string,w:number)=>path(d,'none','stroke="'+c+'" stroke-width="'+w+'" stroke-linecap="round"')
const pair=(f:(n:number)=>string)=>f(0)+'<g transform="translate(400 0) scale(-1 1)">'+f(1)+'</g>'
const star=(x:number,y:number,s:number)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+path('M0 -13Q1 -1 11 0Q1 1 0 13Q-1 1 -11 0Q-1 -1 0 -13','white')+'</g>'
export function portrait(id:number,look:number[],r?:Run,stars=0,outfit=id%6,full=false){
 const [,skin,shade,dark,light,eye]=clients[id%6]
 const step=r?.step??8, hits=r?.hits||[]
 const [shadow,lip,cut]=look,h=step<7?-1:cut
 const grad=(name:string,a:string,b:string)=>'<radialGradient id="'+name+'" cx=".48" cy=".38" r=".63"><stop stop-color="'+a+'"/><stop offset="1" stop-color="'+b+'"/></radialGradient>'
 const hair='url(#mane)',face='url(#skin)',pink='#ff729e'
 const back=h===3?pair(()=>Array.from({length:11},(_,i)=>oval(78+29*Math.cos(i*.91),86+i*31,59,62,hair)).join('')):h===2?path('M53 167Q200 -94 347 167L366 346Q200 395 34 346Z',hair):h===0||h>=4?pair(()=>path(h===4?'M200 23Q62 4 52 196L30 471H203Z':'M201 28Q61 7 56 163C65 288 -2 296 42 353Q-12 419 71 438Q35 411 70 406Q92 470 201 456Z',hair)):''
 const buns=h===1?pair(()=>oval(86,84,68,68,hair)+line('M35 77Q46 29 98 32',light,7)+line('M98 23Q44 62 61 129',dark,4)):h<0?oval(200,61,82,55,hair):''
 const lips=step>6?color(1,lip):'#df726f'
 const gem=['#ec4888','#63e6d0','#c49bff','#799cff','#ff955f','#f65981'][id%6]
 const flower=(x:number,y:number,size:number)=>'<g transform="translate('+x+' '+y+') scale('+size+')">'+Array.from({length:5},(_,i)=>'<g transform="rotate('+i*72+')">'+oval(0,-11,8,12,'#fff9e8')+oval(0,-8,5,7,gem,.65)+'</g>').join('')+oval(0,0,7,7,'#ffbd43')+star(1,-2,.35)+'</g>'
 const clips=[
 flower(98,116,1)+flower(123,94,.55),
 pair(()=>line('M74 139l38 12m-30 -28l38 12','#ffd379',6)+star(108,135,.6)),
 path('M297 117Q247 78 261 130L296 127Q341 153 325 99Z',gem)+oval(295,121,10,10,'#ffebaa')+star(295,121,.6),
 pair(()=>flower(91,123,.88)),
 pair(()=>[0,1,2].map(j=>oval(78+j*8,148-j*16,7,7,'#ffd784')+star(76+j*8,146-j*16,.4)).join('')),
 flower(303,122,1.1)+star(272,117,.85)+star(317,95,.55)
 ][id%6]
 const necklace=stars>=9?line('M144 391Q200 433 256 391','#ffdb81',3)+
 (stars>=18?pair(()=>Array.from({length:7},(_,i)=>oval(149+i*7,395+i*4-i*i*.26,4,4,'#fff9e5')).join('')):'')+
 (stars>=27?path('M187 410L200 402L213 410L200 425Z',gem,'stroke="#ffdf91" stroke-width="3"')+star(198,410,.55):''):''
 const eyes=pair(i=>'<g class="eye">'+
 (step>5||step===5&&hits.includes(i)?path('M93 237Q123 169 181 233Q144 211 93 237',color(0,shadow))+star(129,214,.55)+star(118,219,.28):'')+
 path('M99 234Q145 193 179 244Q134 276 99 234','#fff9f6')+
 oval(141,237,23,24,'#331d33')+oval(141,239,20,21,'url(#iris)')+oval(142,234,13,17,'#251627')+
 oval(133,227,7,7,'white')+oval(151,245,3,3,'white')+star(137,251,.32)+
 path('M181 245Q152 203 107 236L115 247Q92 240 85 221L100 228L94 214L110 225L107 212L119 220Q159 202 181 245','#35182a')+
 line('M116 252Q127 262 151 260',dark,1.8)+'</g>'+
 path(id%2?'M95 202Q117 174 174 196Q179 205 165 202Q122 189 95 202':'M96 199Q123 174 173 196Q179 208 161 201Q128 187 96 199',dark)+
 oval(126,277,45,25,'url(#blush)',step>4?.85:.45)+line('M113 271l-3 5m11 -5l-3 6m11 -5l-3 5','#fff4da',2))
 const markers=r?targets(r).map(([x,y],j)=>{
 if(hits.includes(j))return step===0?'<g transform="translate('+x+' '+y+')">'+bubbles+'</g>':step===4?star(x,y,1):''
 let m=[path('M-20 5Q-27 -11 -9 -11Q-1 -25 15 -8Q32 8 9 14Q-8 20 -20 5','#90504088')+oval(19,-13,4,4,'#90504088'),bubbles,oval(0,0,17,17,'url(#red)')+oval(0,0,8,8,'#e9525b')+oval(-1,-2,4,4,'#ffdfb9'),line('M-12 4l-3 -9M-6 6l-2 -10M2 5v-11M9 5l4 -10',dark,2.7)+line('M0 -13v-20m-7 8l7 -8 7 8','white',3),path('M0 -19C-44 25 43 25 0 -19','#fffcf6')+oval(2,4,6,4,'#c7e9fa'),'','','<g class="arrow">'+line('M0 -14v42m-10 -10l10 10 10 -10','white',5)+'</g>'][step]
 return '<g transform="translate('+x+' '+y+')">'+m+'<circle class="pulse" r="'+(step===6?16:22)+'" fill="none" stroke="white" stroke-width="2" stroke-dasharray="5 5"/></g>'
 }).join(''):''
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 '+(full?810:460)+'"><defs>'+grad('skin',skin,shade)+grad('mane',light,dark)+grad('iris',dark,eye)+
 '<radialGradient id="blush"><stop stop-color="#ff526c"/><stop offset="1" stop-color="#ff526c" stop-opacity="0"/></radialGradient><radialGradient id="red"><stop stop-color="#ea304b"/><stop offset="1" stop-color="#ea304b" stop-opacity="0"/></radialGradient></defs>'+
 '<g class="classic">'+buns+back+oval(200,196,149,164,hair)+
 path('M158 335L152 389Q69 397 53 460H347Q331 397 248 389L242 335',face)+
 path('M157 356L155 388Q190 428 246 379L243 351',shade)+
 dress(outfit,skin,shade)+
 necklace+pair(()=>oval(77,262,25,36,face)+oval(73,262,12,20,shade))+
 path('M200 71C58 71 69 194 84 276Q92 339 170 379Q200 395 230 379Q308 339 316 276C331 194 342 71 200 71',face)+
 eyes+line('M192 291Q200 297 208 291',shade,3)+oval(198,281,5,3,'#fff6db',.6)+
 (id%3===0?pair(()=>oval(143,283,2,2,shade)+oval(157,279,2,2,shade)+oval(166,285,2,2,shade)):'')+
 '<g class="mouth">'+path('M161 319Q183 314 192 314L200 317L208 314Q219 314 239 319Q201 357 161 319',lips)+
 (step===6?hits.map(i=>path(i?'M200 317L208 314L239 319Q222 338 200 338':'M200 317L192 314L161 319Q178 338 200 338',color(1,lip))).join(''):'')+
 line('M163 319Q200 330 237 319','#952d47',2)+line('M193 331h13','#ffd4cf',3)+'</g>'+
 pair(()=>oval(72,291,9,9,'#ffd060')+oval(70,289,4,4,'white')+path('M72 298Q49 323 72 327Q95 323 72 298','#fff2bf')+star(71,311,.65))+
 (h<0?pair(()=>path('M200 95Q103 105 79 240Q18 87 200 44Z',hair))+line('M70 181C83 15 317 15 330 181','#ff98ae',26)+line('M67 178C83 9 317 9 333 178','#ffe5d9',6)+
 pair(()=>path('M200 62Q100 -10 135 78Q144 99 200 62','#ff6690'))+oval(200,62,19,16,'#ffe6ad'):
 h===2?path('M64 193Q35 16 201 26Q359 20 337 206L300 163L291 174L269 125L272 169Q202 183 119 163L127 124L104 164Z',hair)+line('M127 88Q179 57 259 85',light,9):
 pair(()=>path('M201 52Q94 5 57 131Q43 197 85 251Q69 180 112 151Q186 125 201 68',hair)+line('M82 142Q110 86 168 75',light,7)+line('M76 131Q92 93 126 78',light,3)+
 (h===0||h===5?path('M104 140C16 256 144 309 63 375Q138 354 88 243Q71 199 116 141',hair):'')))+
 (h===5?path('M142 95L127 33L171 61L200 14L229 61L273 33L258 95Z','#ffd16b')+oval(200,66,14,18,'#ff5e9d')+star(203,61,.8):'')+(h>=0?clips:'')+(stars>=36&&h>=0?pair(()=>star(50,187,1.4)+star(25,221,.65)+star(63,381,1)):'')+'</g>'+markers+'</svg>'
}
const bubbles=oval(-8,0,17,17,'#ddfaff',.88)+oval(9,-9,14,14,'#fff')+oval(8,9,13,13,'#c9ebff')+oval(4,5,5,4,'white')
export function tool(i:number){
 const gold='#ffcb67',ink='#672f5a',p='#ff6194'
 const body=['<rect x="13" y="26" width="38" height="34" rx="10" fill="#62dcca"/>'+line('M32 25V11H17v4M26 11h14',gold,7)+oval(32,43,13,11,'#fff9da')+oval(32,43,6,6,p),
 oval(31,38,26,21,'#bbeafa')+oval(29,32,25,21,'white')+oval(39,26,19,15,'#fffaf7'),
 line('M13 54L41 26',p,10)+'<circle cx="47" cy="19" r="10" stroke="'+gold+'" stroke-width="5" fill="none"/>',
 line('M12 53L50 12','#ffcd95',13)+line('M34 28L50 12','#56c7ac',15),
 '<rect x="7" y="22" width="50" height="34" rx="11" fill="#f891c6"/>'+line('M12 25H52','#9062d1',15)+line('M14 40H50','white',8),
 line('M12 55L42 24',p,8)+line('M33 34l9 -9',gold,10)+path('M34 20Q29 7 55 6Q64 38 43 30Z','#aa6cbe'),
 path('M21 37V14Q42 -8 43 14V37Z',p)+path('M17 30H47V58H17Z',ink)+line('M20 32H44',gold,7),
 line('M12 54L38 27',gold,10)+oval(41,22,18,22,p)+oval(41,22,13,17,'#ffb6d0')+Array.from({length:9},(_,j)=>oval(35+j%3*6,13+Math.floor(j/3)*8,2,2,ink)).join('')][i]
 return '<svg viewBox="0 0 64 64">'+body+star(15,16,.65)+'</svg>'
}
export const outfits=['Jardim','Galáxia','Sereia','Corações','Jardineira','Abelhinha']
export const colors=['#ef5187','#704dd4','#19b8ae','#d63358','#4283ce','#efa02a']
function dress(n:number,skin:string,shade:string){
 const base=colors[n],trim=['#fff3cc','#f3d2ff','#a4f7ee','#fff3ef','#cbe9ff','#633951'][n]
 const pale=['#ffb1cd','#c59bff','#95ece7','#ff969d','#91caff','#ffe78a'][n]
 const heart=path('M0 12C-34 -9 -10 -22 0 -10C10 -22 34 -9 0 12',trim)
 const motif=[Array.from({length:5},(_,i)=>'<g transform="rotate('+72*i+')">'+oval(0,-9,6,8,trim)+'</g>').join('')+oval(0,0,6,6,'#ffb829'),
 path('M0 -18L5 -6L18 -5L9 4L11 17L0 10L-11 17L-9 4L-18 -5L-5 -6Z',trim),
 path('M0 13Q-30 -5 -15 -12L-7 -8Q0 -23 7 -8L15 -12Q30 -5 0 13',trim),heart,
 path('M-13 -10H13V6L0 15L-13 6Z',pale)+line('M-9 -4H9',trim,2),
 oval(-8,-9,8,10,'white')+oval(8,-9,8,10,'white')+oval(0,1,16,10,trim)+line('M-4 -6V8M4 -6V8',pale,4)][n]
 const stamp=(x:number,y:number,s:number)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+motif+'</g>'
 return '<defs><linearGradient id="silk" x2="0.8" y2="1"><stop stop-color="'+pale+'"/><stop offset="1" stop-color="'+base+'"/></linearGradient></defs>'+
 oval(200,784,143,15,'#732553',.16)+
 pair(()=>path('M128 601H192L184 758H137Z',skin)+path('M134 693L187 693L184 758H137Z','#fff9f5')+line('M139 705H182',pale,7)+
 path('M137 742Q87 745 99 779Q139 793 190 782L184 742Z',base)+line('M101 778Q138 787 186 780',trim,7)+stamp(140,752,.68)+
 path('M62 459Q47 509 38 562C9 606 66 628 74 577L117 466Z',skin)+line('M42 558L72 567',shade,4))+
 path('M53 460Q53 414 124 393Q200 455 276 393Q347 414 347 460L293 489L278 531H122L107 489Z','url(#silk)')+
 pair(()=>path('M119 394Q42 389 39 473Q65 498 108 490L119 447',n===4?trim:base)+line('M44 474Q72 490 103 484',trim,6))+
 line('M122 396Q200 463 278 396',trim,9)+
 (n===4?pair(()=>line('M127 404L149 467',base,20)+oval(149,456,6,6,'#ffcd42'))+path('M130 448H270L279 540H121Z',base):'')+
 (n===4?path('M119 520H281L299 664H212L200 588L188 664H101Z','url(#silk)'):
 path(['M121 520Q44 544 31 649Q200 712 369 649Q356 544 279 520Z','M120 520L47 679Q197 731 353 679L280 520Z','M120 520Q82 582 119 634L51 681Q200 729 349 681L281 634Q318 582 280 520Z','M120 520L52 631Q71 675 117 653Q156 685 200 655Q245 684 283 653Q329 675 348 631L280 520Z','','M120 520Q-21 683 200 670Q421 683 280 520Z'][n],'url(#silk)'))+
 (n===5?line('M96 570Q200 589 304 570M93 621Q200 647 307 621',trim,19):pair(()=>line('M151 537L125 642',pale,8)+stamp(150,588,1)+stamp(112,621,.6)))+
 line('M120 522H280',trim,16)+pair(()=>path('M200 522Q144 482 157 543Q168 554 200 522',pale))+oval(200,522,12,12,trim)+stamp(200,469,1.8)+stamp(161,435,.54)+stamp(239,435,.54)
}

