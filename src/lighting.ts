import {clockLight,fetchWeather,type Weather} from './ambience'
import type {Style} from './doll'
let active:ReturnType<typeof import('./stage').stage>|undefined
let last:Style|undefined,loading=false,graphicsFailed=false
const names=['Pôr do sol','Luz do dia','Neon','Clássico 2D','Automático']
const phaseNames=['Pôr do sol','Dia','Neon','Noite','Amanhecer']
const weatherNames={clear:'Céu limpo',cloudy:'Nublado',rain:'Chuva'}
let weather:Weather|undefined, weatherAt=-Infinity, nextWeather=0
try {
 const saved=JSON.parse(localStorage.getItem('studio.forecast')||'null')
 if(saved && Object.hasOwn(weatherNames,saved.weather) && Number.isFinite(saved.at) && saved.at<=Date.now()){
  weather=saved.weather
  weatherAt=saved.at
  nextWeather=weatherAt+3600000
 }
}catch{}
let choice=4,preference=false
try{preference=!!localStorage.getItem('studio.light');choice=Number(localStorage.getItem('studio.light')||4)}catch{}
if(!Number.isInteger(choice)||choice<0||choice>4)choice=4
if(location.search.includes('3d')&&choice===3)choice=4
export function display(style:Style){
 last=style
 active?.draw(style)
}
export function lightingPanel(){
 return '<div class="lights">'+[4,0,1,2,3].map(i=>'<button data-a="scene'+i+'" class="'+(i===choice?'selected':'')+'"><i></i>'+names[i]+'</button>').join('')+'</div>'+
  '<p class="sky-status" aria-live="polite"></p><small>Hora do aparelho. Clima de Nova Serrana (MG) adaptado da previsão do MET Norway · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer">CC BY 4.0</a>.</small>'
}
export async function setLight(index=choice,manual=false){
 choice=index
 if(manual)try{localStorage.setItem('studio.light',String(index))}catch{}
 if(index===3){updateSky();return}
 if(loading)return
 graphicsFailed=false
 const canvas=document.querySelector<HTMLCanvasElement>('#studio')!
 function fallback(){
  graphicsFailed=true;active?.set(-1);updateSky()
  document.body.classList.remove('lit')
  if(manual){
   const out=document.querySelector('output')!
   out.textContent='3D indisponível neste aparelho'
   setTimeout(()=>out.textContent='',2200)
  }
 }
 if(!active){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:true,powerPreference:'low-power'})
  if(!gl)return fallback()
  const info=gl.getExtension('WEBGL_debug_renderer_info')
  const software=!!info&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(info.UNMASKED_RENDERER_WEBGL))
  if(!manual&&software&&!preference&&!location.search.includes('3d')){updateSky();return}
  loading=true
  try{active=(await import('./stage')).stage(canvas,gl,fallback,software)}
  catch(e){console.warn('Modo clássico',e);return fallback()}
  finally{loading=false}
 }
 if(last)active.draw(last)
 updateSky()
}

function updateSky(){
 const automatic=choice===4
 const date=new Date()
 const phase=automatic?clockLight(date):choice
 const current=automatic&&Date.now()-weatherAt<2*3600000?weather:undefined
 if(document.body.dataset.sky!==String(phase))document.body.dataset.sky=automatic?String(phase):''
 document.body.dataset.weather=current??''
 if(!graphicsFailed)active?.set(choice===3?-1:phase,current??'clear')
 const status=document.querySelector('.sky-status')
 if(status){
  const time=date.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})
  const label=current?weatherNames[current]:'Previsão indisponível. Seguindo o relógio.'
  status.textContent=automatic?time+' · '+phaseNames[phase]+' · '+label:names[choice]
 }
 if(automatic&&navigator.onLine&&Date.now()>=nextWeather&&!document.hidden){
  nextWeather=Date.now()+10*60000
  void fetchWeather().then(result=>{
   if(result){
    weather=result;weatherAt=Date.now();nextWeather=weatherAt+3600000
    try{localStorage.setItem('studio.forecast',JSON.stringify({weather,at:weatherAt}))}catch{}
   }
   updateSky()
  }).catch(()=>{})
 }
}

setInterval(()=>{if(!document.hidden)updateSky()},15000)
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateSky()})
window.addEventListener('online',updateSky)
export function refreshSky(){updateSky()}
