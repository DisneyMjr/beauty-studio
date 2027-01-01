import type {Style} from './doll'
let active:ReturnType<typeof import('./stage').stage>|undefined
let last:Style|undefined,loading=false
const names=['Pôr do sol','Luz do dia','Neon','Clássico 2D']
let choice=0,preference=false
try{preference=!!localStorage.getItem('studio.light');choice=Number(localStorage.getItem('studio.light')||0)}catch{}
if(location.search.includes('3d')&&choice===3)choice=0
export function display(style:Style){
 last=style
 active?.draw(style)
}
export function lightingPanel(){
 return '<div class="lights">'+names.map((name,i)=>'<button data-a="scene'+i+'" class="'+(i===choice?'selected':'')+'"><i></i>'+name+'</button>').join('')+'</div>'
}
export async function setLight(index=choice,manual=false){
 choice=index
 if(manual)try{localStorage.setItem('studio.light',String(index))}catch{}
 if(index===3){active?.set(-1);return}
 if(loading)return
 const canvas=document.querySelector<HTMLCanvasElement>('#studio')!
 function fallback(){
  active?.set(-1);choice=3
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
  if(!manual&&software&&!preference&&!location.search.includes('3d')){choice=3;return}
  loading=true
  try{active=(await import('./stage')).stage(canvas,gl,fallback,software)}
  catch(e){console.warn('Modo clássico',e);return fallback()}
  finally{loading=false}
 }
 if(last)active.draw(last)
 active.set(choice===3?-1:choice)
}
