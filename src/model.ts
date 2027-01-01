export const clients=[
 ['Valentina','#ffcca9','#dc806e','#793345','#ea8656','#509790','Ensaio no jardim'],
 ['Maya','#ac6247','#6d3330','#321c38','#904359','#a86d38','Noite de estreia'],
 ['Yumi','#ffdec3','#e99a82','#232044','#6655aa','#655291','Show de verão'],
 ['Nina','#e8a173','#ae5645','#77214d','#ed5b8b','#679055','Baile das flores'],
 ['Iara','#7f422f','#4d212c','#271529','#82504a','#577da5','Festival de luzes'],
 ['Mel','#ffe0bb','#e69676','#9b4b32','#ffcf78','#3685a1','Capa de revista']]
export const options=[
 ['Pêssego','Lavanda','Menta','Dourado','Oceano','Orquídea'],
 ['Rosa','Coral','Cereja','Vinho','Malva','Pitaya'],
 ['Ondas','Coques','Chanel','Cachos','Longo','Conto de fadas']]
export const dyes=[['#ff966c','#9964df','#42c8ad','#f7bb32','#388cef','#ec49ab'],['#f55287','#ff684e','#c61543','#8e214d','#af508b','#eb1468']]
export const steps=['Sabonete','Algodão','Espinhas','Depilação','Hidratação','Sombra','Batom','Penteado']
export const hints=['Espalhe o sabonete nas manchas','Passe o algodão nas bolhas','Toque nas espinhas para tirá-las','Aplique a cera e puxe para cima','Massageie as gotas com o dedo','Escolha a cor e pinte os dois olhos','Escolha o batom e deslize nos lábios','Escolha o estilo e penteie para baixo']
export const fresh=()=>({favorites:[] as number[],outfits:[0,1,2,3,4,5],albumClothes:{} as Record<number,number>,coins:0,stars:Array<number>(12).fill(0),owned:[] as number[],sound:true,paused:null as Run|null,album:{} as Record<number,number[]>,run:null as Run|null})
export type Run={level:number,step:number,hits:number[],look:number[],free:boolean}
export const start=(level:number,free=false):Run=>({level,step:free?5:0,hits:[],look:[0,0,level%3],free})
export const request=(n:number)=>[n%3,(n+1+Math.floor(n/6))%3,(Math.floor(n/2)+1)%3]
export const price=(i:number)=>i%6<3?0:(i%6-2)*40
export function buy(s:ReturnType<typeof fresh>,i:number){
 if(i<0||i>=18||!price(i)||s.owned.includes(i)||s.coins<price(i))return false
 s.coins-=price(i);s.owned.push(i);return true
}
export function finish(s:ReturnType<typeof fresh>){
 const r=s.run
 if(!r||r.step!==8)return
 const n=r.level
 const matches=request(n).filter((v,i)=>v===r.look[i]).length
 const stars=r.free?0:1+Number(matches>=2)+Number(matches===3)
 const gain=r.free?0:10*stars+(s.stars[n]?0:25)
 s.coins+=gain;s.stars[n]=Math.max(s.stars[n],stars);s.albumClothes[r.free?12+n:n]=s.outfits[n%6];s.album[r.free?12+n:n]=r.look.slice();s.run=r.free?s.paused:null
 s.paused=null
 return {stars,gain}
}
export function beginSession(s:ReturnType<typeof fresh>,n:number,free=false){
 if(free&&s.run&&!s.run.free)s.paused=s.run
 if(!free)s.paused=null
 s.run=start(n,free)
}
export function starCount(s:ReturnType<typeof fresh>){return s.stars.reduce((a,b)=>a+b,0)}
export function targets(r:Run):number[][]{
 let a=[[148,149],[277,286],[126,300],[238,135],[211,342],[193,184],[288,173],[105,185]]
 if(r.step===2)a=[[245,168],[113,280],[210,357],[165,141],[264,301],[145,319],[195,175],[283,269]]
 if(r.step<3)return a.slice(0,4+Math.floor(r.level/3)).map(([x,y])=>[r.level%2?400-x:x,y])
 return [[[200,206],[172,301],[228,301]],[[200,153],[127,275],[275,275],[200,355]],[[144,233],[256,233]],[[178,323],[222,323]],[[76,165],[324,165]]][r.step-3]||[]
}
export function hit(r:Run,x:number,y:number,dy:number){
 const i=targets(r).findIndex(([a,b],j)=>!r.hits.includes(j)&&Math.hypot(a-x,b-y)<(r.step===7?54:28))
 if(i<0||r.step===3&&dy> -24||r.step===7&&dy<38||r.step===4&&Math.abs(dy)<12)return false
 r.hits.push(i)
 if(r.hits.length===targets(r).length){r.step++;r.hits=[]}
 return true
}
export function pigment(h:number,s:number,l:number){
 const a=s/100*Math.min(l/100,1-l/100)
 const byte=(n:number)=>{
 const k=(n+h/30)%12
 return Math.round(255*(l/100-a*Math.max(-1,Math.min(k-3,9-k,1))))
 }
 return 6+byte(0)*65536+byte(8)*256+byte(4)
}
export const custom=(v:number)=>Number.isInteger(v)&&v>=6&&v<=16777221
export function color(k:number,v:number){
 return custom(v)?'#'+(v-6).toString(16).padStart(6,'0'):dyes[k][v]
}
export function label(k:number,v:number){return custom(v)?'Minha cor':options[k][v]}
export function remember(list:number[],v:number){
 return [v,...list.filter(x=>custom(x)&&x!==v)].slice(0,8)
}