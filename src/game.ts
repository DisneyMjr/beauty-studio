import Phaser from 'phaser'
import './style.css'
import {beginSession,starCount,clients,options,dyes,steps,hints,fresh,request,price,buy,hit,finish,type Run} from './model.ts'
import {portrait,tool} from './art.ts'
import {sound} from './sound.ts'
import {enabled,reward} from './ads.ts'
import {Capacitor} from '@capacitor/core'
const el=(s:string)=>document.querySelector<HTMLElement>(s)!
const main=el('main'),ui=el('section'),face=el('#portrait'),overlay=el('aside'),toast=el('output')
const key='beauty.studio.v1'
let s=fresh(),page='home',id=0,notice=0,bonus=false,busy=false
try{const data=JSON.parse(localStorage.getItem(key)||'null');if(data&&Array.isArray(data.stars))s={...s,...data}}catch{}
id=s.run?.level??Math.max(0,s.stars.indexOf(0))
const coin='<span class="coin">★</span> '
function say(msg:string){toast.textContent=msg;clearTimeout(notice);notice=window.setTimeout(()=>toast.textContent='',1750)}
function save(){try{localStorage.setItem(key,JSON.stringify(s))}catch{say('Sem espaço para salvar neste aparelho')}}
const button=(a:string,t:string,c='',disabled=false)=>'<button data-a="'+a+'" class="'+c+'" '+(disabled?'disabled':'')+'>'+t+'</button>'
const grid=(items:string[])=>'<div class="grid">'+items.join('')+'</div>'
function modal(title:string,html:string){
 overlay.className='open'
 overlay.innerHTML='<div class="modal"><header><h2>'+title+'</h2>'+button('close','✕')+'</header>'+html+'</div>'
}
function close(){overlay.className='';overlay.innerHTML=''}
function header(home=false){
 return '<header>'+button(home?'sound':'home',home?(s.sound?'Som ✓':'Som ×'):'‹ Início')+button('shop',coin+s.coins+' ＋')+'</header>'
}
function draw(){
 const r=page==='game'?s.run:null
 const slot=page==='home'&&s.run?.free?id+12:id
 face.innerHTML=portrait(id,r?.look??s.album[slot]??request(id),r??undefined,starCount(s))
}
function home(){
 id=s.run?.level??(id%12)
 if(id>0&&!s.stars[id-1])id=Math.min(11,s.stars.filter(Boolean).length)
 page='home';close();draw()
 const n=s.run?.level??id
 ui.innerHTML=header(true)+'<h1>Beauty Studio</h1><div class="panel"><div class="row">'+button('prev','‹')+'<div style="min-width:205px"><small>'+(s.run?.free?'MODO LIVRE':'FASE '+(n+1)+' DE 12')+' • ★ '+starCount(s)+'/36</small><h2>'+clients[n%6][0]+'</h2></div>'+button('next','›')+'</div>'+
 button('play',s.run?'Continuar • '+steps[s.run.step]:'Jogar agora','primary')+'<nav>'+button('levels','Fases')+button('free','Modo livre')+button('album','Álbum')+button('shop','Loja')+'</nav></div>'
}
function collection(){
 const total=starCount(s)
 return '<div class="awards">'+['Colar','Pérolas','Pingente','Brilhos'].map((label,i)=>{
 const goal=(i+1)*9
 return '<div class="'+(total>=goal?'earned':'')+'">'+(total>=goal?'✓ ':goal+' ★<br>')+label+'</div>'
 }).join('')+'</div>'
}
function openLevels(mode:string){
 const free=mode==='free',album=mode==='album'
 if(album){
 const tiles=(offset:number,count:number)=>grid(Array.from({length:count},(_,i)=>{
 const n=offset+i
 return button('view'+n,(offset?'':(i+1)+' • ')+clients[i%6][0]+'<b>'+(s.album[n]?'Ver look':'Vazio')+'</b>','',!s.album[n])
 }))
 modal('Meu álbum','<h3>Campanha</h3>'+tiles(0,12)+'<h3>Modo livre</h3>'+tiles(12,6))
 return
 }
 modal(free?'Modo livre':'Escolha a fase',
 '<p>'+(free?'Crie um look sem precisar seguir pedidos.':'Ganhe até três estrelas por atendimento.')+'</p>'+
 (free?'':collection())+grid(s.stars.slice(0,free?6:12).map((a,n)=>button((free?'style':'level')+n,(n+1)+' • '+clients[n%6][0]+'<b>'+(free?'Criar':a?'★'.repeat(a):n&&!s.stars[n-1]?'Fechada':'Jogar')+'</b>','',!free&&n>0&&!s.stars[n-1])))+
 (s.run?'<p>'+(free&&!s.run.free?'Sua fase ficará pausada.':'Começar outra fase substitui a sessão atual.')+'</p>':''))
}
function shop(){
 modal('Minha loja',coin+s.coins+' moedas'+options.map((row,i)=>'<h3>'+steps[5+i]+'</h3>'+grid(row.slice(3).map((label,j)=>{
 const k=6*i+j+3
 return button('buy'+k,(i<2?'<span style="color:'+dyes[i][j+3]+'">● </span>':'')+label+'<b>'+(s.owned.includes(k)?'Seu ✓':coin+price(k))+'</b>','',s.owned.includes(k))
 }))).join(''))
}
function begin(n:number,free=false){
 id=n;beginSession(s,n,free);page='game';close();save();render()
}
function render(){
 const r=s.run!
 draw()
 const i=r.step,k=i-5,v=r.look[k],want=request(id)
 const palette=i<5?'':options[k].map((name,j)=>{
 const locked=j>=3&&!s.owned.includes(k*6+j)
 return k===2?button(locked?'shop':'pick'+j,locked?name+' ＋':name,v===j?'selected':''):
 '<button aria-label="'+name+'" data-a="'+(locked?'shop':'pick'+j)+'" class="swatch '+(v===j?'selected':'')+'" style="background:'+dyes[k][j]+';color:white">'+(locked?'＋':v===j?'✓':'')+'</button>'
 }).join('')
 ui.innerHTML=header()+'<div class="tag">'+clients[id%6][0]+' • '+(r.free?'Modo livre':(id>=6?'Gala • ':'')+clients[id%6][6])+'</div><div class="panel">'+
 '<progress max="'+(r.free?3:8)+'" value="'+(i+1-(r.free?5:0))+'"></progress>'+
 '<div class="row">'+(i<5?'<div class="tool">'+tool(i)+'</div>':'')+'<div><h2>'+steps[i]+(i>=5&&i<7?' • '+options[k][v]:'')+'</h2><p>'+hints[i]+'</p></div></div>'+
 (i<5?'<nav>'+steps.map((a,j)=>'<div style="width:36px;opacity:'+(i===j?1:.38)+'">'+(j<i?'✓':tool(j))+'</div>').join('')+'</nav>':
 '<div class="'+(i===7?'list':'row')+'">'+palette+'</div><small>'+(r.free?'Escolha o estilo que quiser':'Pedido de '+clients[id%6][0]+' • '+options[k][want[k]]+'  (+ bônus)')+'</small>')+'</div>'
}
function result(){
 const r=s.run!,before=starCount(s),score=finish(s)!
 if(r.free)id+=12
 if(Math.floor(starCount(s)/9)>Math.floor(before/9))say(['','Colar liberado!','Pérolas liberadas!','Pingente liberado!','Brilhos liberados!'][Math.floor(starCount(s)/9)])
 save();page='result';bonus=enabled&&!r.free;draw()
 const perfect=score.stars===3
 ui.innerHTML=header()+'<div class="tag">'+clients[id%6][0]+' • '+(r.free?'Modo livre':'Fase '+(id+1))+'</div><div class="panel"><h2>'+(r.free?'Look salvo no álbum':perfect?'Tudo como ela pediu!':'Look concluído!')+'</h2>'+
 (r.free?'':'<div class="row"><span class="stars">'+'★'.repeat(score.stars)+'☆'.repeat(3-score.stars)+'</span> +'+score.gain+' '+coin+'</div>')+
 '<small>'+r.look.map((a,i)=>options[i][a]).join(' • ')+'</small><div class="row">'+button('retry'+Number(r.free),'Refazer')+button(r.free||id===11?'home':'advance',r.free||id===11?'Início':'Próxima fase','primary')+'</div>'+(bonus?button('bonus','Ver anúncio de teste • +20'):'')+'</div>'
}
main.addEventListener('click',async e=>{
 const b=(e.target as Element).closest('button')
 if(!b||busy)return
 const a=b.dataset.a!,n=Number(a.match(/\d+$/)?.[0]||0),r=s.run
 if(s.sound&&a!=='sound')sound(8)
 if(a==='sound'){s.sound=!s.sound;save();home();if(s.sound)sound(9)}
 else if(a==='home'){id=r?.level??id;home()}
 else if(a==='close')close()
 else if(a==='shop')shop()
 else if(['levels','free','album'].includes(a))openLevels(a)
 else if(a==='next'||a==='prev'){
 if(r)return openLevels('levels')
 const total=Math.min(12,s.stars.filter(Boolean).length+1)
 if(total===1)return openLevels('levels')
 id=(id+total+(a==='next'?1:-1))%total;home()
 }
 else if(a==='play'){if(r){page='game';id=r.level;render()}else begin(id)}
 else if(a==='advance')begin(id+1)
 else if(a.startsWith('retry'))begin(id%12,!!n)
 else if(a.startsWith('style')||a.startsWith('level'))begin(n,a.startsWith('style'))
 else if(a.startsWith('view')){
 close();id=n;page='album';draw()
 ui.innerHTML=header()+'<div class="panel"><h2>'+clients[id%6][0]+'</h2><p>'+s.album[n].map((v,i)=>options[i][v]).join(' • ')+'</p>'+button('album','Voltar ao álbum','primary')+'</div>'
 }
 else if(a.startsWith('buy')){
 if(buy(s,n)){save();if(page==='home')home();else if(page==='game')render();else ui.querySelector('header button:last-child')!.innerHTML=coin+s.coins+' ＋';shop();say('Item desbloqueado!')}
 else say('Jogue mais fases para ganhar moedas')
 }
 else if(a.startsWith('pick')&&r){r.look[r.step-5]=n;r.hits=[];save();render()}
 else if(a==='bonus'&&bonus){
 busy=true
 try{if(await reward()){bonus=false;s.coins+=20;save();b.remove();ui.querySelector('header button:last-child')!.innerHTML=coin+s.coins+' ＋';say('Você ganhou 20 moedas!')}else say('Bônus indisponível')}catch{say('Anúncio indisponível')}finally{busy=false}
 }
})
class Salon extends Phaser.Scene{
 create(){
 const spark=this.add.graphics()
 spark.fillStyle(0xffffff).fillPoints([{x:8,y:0},{x:10,y:6},{x:16,y:8},{x:10,y:10},{x:8,y:16},{x:6,y:10},{x:0,y:8},{x:6,y:6}],true)
 spark.generateTexture('star',16,16);spark.destroy()
 const dust=this.add.particles(0,0,'star',{x:{min:20,max:380},y:{min:135,max:510},speedY:-22,frequency:360,lifespan:1750,alpha:{start:.9,end:0},scale:{start:.7,end:.15}})
 const burst=this.add.particles(0,0,'star',{emitting:false,speed:{min:55,max:150},gravityY:100,lifespan:550,scale:{start:1.25,end:0},tint:[0xffef90,0xffffff,0xff95c8]})
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)dust.stop()
 const cursor=document.createElement('div');cursor.className='float';main.append(cursor)
 let originX=0,origin=0,lastX=0,lastY=0,active=false
 const stop=()=>{active=false;cursor.innerHTML=''}
 const point=(p:Phaser.Input.Pointer)=>{
 const rect=this.game.canvas.getBoundingClientRect()
 const event=p.event as MouseEvent|TouchEvent
 const c='changedTouches' in event?event.changedTouches[0]:event
 return {x:(c.clientX-rect.left)*400/rect.width,y:(c.clientY-rect.top)*760/rect.height-105}
 }
 const move=(p:Phaser.Input.Pointer)=>{
 const r=s.run
 if(!active||!r||page!=='game'||overlay.className)return
 const {x,y}=point(p),step=r.step
 cursor.style.left=x+'px';cursor.style.top=(y+105)+'px'
 const distance=Math.hypot(x-lastX,y-lastY)
 const count=Math.min(100,Math.max(1,Math.ceil(distance/9)))
 for(let j=1;j<=count;j++){
 const dx=lastX+(x-lastX)*j/count,dy=lastY+(y-lastY)*j/count
 const drag=[3,4,7].includes(step)
 if(hit(r,drag?originX:dx,drag?origin:dy,dy-origin)){
 if(s.sound)sound(step)
 burst.explode(10,dx,dy+105)
 if(r.step!==step){
 stop()
 if(r.step===8){burst.explode(52,200,330);if(s.sound)sound(9);result()}
 else {save();render()}
 return
 }
 save();draw()
 if(drag){stop();return}
 }
 }
 lastX=x;lastY=y
 }
 this.input.on('pointerdown',(p:Phaser.Input.Pointer)=>{
 if(page!=='game'||!s.run||overlay.className)return
 origin=lastY=point(p).y;originX=lastX=point(p).x;active=true
 cursor.innerHTML=tool(s.run.step);move(p)
 })
 this.input.on('pointermove',move)
 this.input.on('pointerup',(p:Phaser.Input.Pointer)=>{move(p);stop()})
 this.input.on('pointerupoutside',stop)
 window.addEventListener('blur',stop)
 home()
 }
}
function resize(){
 const style=getComputedStyle(document.body)
 const top=parseFloat(style.paddingTop),bottom=parseFloat(style.paddingBottom)
 const scale=Math.min(innerWidth/400,(document.body.clientHeight-top-bottom)/760)
 main.style.top='calc(50% + '+((top-bottom)/2)+'px)'
 main.style.transform='scale('+scale+')'
}
resize();window.addEventListener('resize',resize)
new Phaser.Game({type:Phaser.CANVAS,width:400,height:760,transparent:true,parent:'fx',scene:Salon,audio:{noAudio:true},banner:false,fps:{target:60},input:{activePointers:1}})
if(import.meta.env.PROD&&!Capacitor.isNativePlatform()&&'serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>say('Conecte-se para ativar o modo offline'))
