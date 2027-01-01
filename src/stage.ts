import type {Weather} from './ambience'
import * as T from 'three'
import {doll,type Style} from './doll'
import {clear,group} from './geometry'
import {color} from './model'
import {salon} from './room'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'

function batch(parent:T.Group){
 parent.updateMatrixWorld()
 const byMaterial=new Map<T.Material,T.Mesh[]>()
 parent.traverse(obj=>{
  if(!(obj instanceof T.Mesh)||obj instanceof T.InstancedMesh||obj.material.transparent)return
  if(!byMaterial.has(obj.material))byMaterial.set(obj.material,[])
  byMaterial.get(obj.material)!.push(obj)
 })
 byMaterial.forEach((items,m)=>{
  if(items.length<4)return
  const geos=items.map(o=>o.geometry.clone().applyMatrix4(o.matrixWorld))
  const g=mergeGeometries(geos)
  geos.forEach(x=>x.dispose())
  if(g){
   const obj=new T.Mesh(g,m)
   obj.castShadow=items[0].castShadow;obj.receiveShadow=items[0].receiveShadow
   items.forEach(o=>o.removeFromParent());parent.add(obj)
  }
 })
}
export function stage(canvas:HTMLCanvasElement,gl:WebGL2RenderingContext,bad:()=>void,software=false){
 let strong=!software&&!!gl.getExtension('EXT_color_buffer_float')&&navigator.hardwareConcurrency>=4
 const reduced=software||matchMedia('(prefers-reduced-motion: reduce)').matches
 const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:!software,alpha:false})
 renderer.shadowMap.enabled=strong;renderer.shadowMap.type=T.PCFSoftShadowMap
 renderer.debug.onShaderError=(_g,program,vs,fs)=>{
  console.error('Beauty Studio',gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs));bad()
 }
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-200,200,0,-760,1,2600)
 camera.position.z=820
 const atmosphere=salon(scene,renderer,strong)
 const room=scene.children.find(x=>x.type==='Group') as T.Group
 batch(room)
 const root=group(scene)
 const frame=new T.WebGLRenderTarget(4,4,{type:strong?T.HalfFloatType:T.UnsignedByteType,depthTexture:new T.DepthTexture(4,4),samples:strong&&gl.getParameter(gl.MAX_SAMPLES)>=2?2:0})
 const finish=new T.Scene(),quadCam=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const effects=new T.ShaderMaterial({
 uniforms:{image:{value:frame.texture},depth:{value:frame.depthTexture},px:{value:new T.Vector2()},mode:{value:0},speed:{value:0},clock:{value:0},wide:{value:1}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 varying vec2 v;
 uniform sampler2D image,depth;
 uniform vec2 px;
 uniform float mode,speed,clock,wide;
 void main(){
  float d=texture2D(depth,v).r;
  vec3 base=texture2D(image,v).rgb,blur=vec3(0.),shine=vec3(0.);
  float occlusion=0.,focus=smoothstep(.36,.67,d),soft=1.5+focus*6.;
  for(int i=0;i<10;i++){
   float t=float(i)+.5,a=t*2.4;
   vec2 dir=vec2(cos(a),sin(a))*sqrt(t*.1)*px;
   float diff=d-texture2D(depth,v+dir*9.).r;
   occlusion+=smoothstep(.001,.018,diff)*(1.-smoothstep(.025,.105,diff));
   blur+=texture2D(image,v+dir*soft+vec2(speed*(t-5.)*px.x,0.)).rgb;
   shine+=max(texture2D(image,v+dir*22.).rgb-1.25,0.);
  }
  vec3 col=mix(base,blur*.1,max(focus*.8,min(abs(speed)*.38,.4)));
  col*=1.-occlusion*.028;
  col+=shine*.038;
  vec2 q=vec2((v.x-.5)*wide,v.y);
  float ray=q.x-.46*v.y+.75+sin(clock*.29)*.024;
  float volume=0.;
  for(int i=0;i<6;i++){
   float z=float(i)*.008;
   volume+=exp(-pow(abs(ray+z)*21.,2.))+.44*exp(-pow(abs(ray+z-.17)*34.,2.));
  }
  col+=vec3(.98,.72,.42)*volume*.018*smoothstep(.25,.55,d)*step(mode,1.);
  col*=mix(vec3(1.03,.995,.99),vec3(.99,.98,1.08),mode*.5);
  col*=1.-.22*smoothstep(.2,1.25,length(q-vec2(0.,.55)));
  col=col/(1.+.19*col);
  gl_FragColor=vec4(col,1.);
  #include <colorspace_fragment>
 }`})
 finish.add(new T.Mesh(new T.PlaneGeometry(2,2),effects))
 let width=400,enabled=false,actor:ReturnType<typeof doll>|null=null,key='',mode=0,raf=0,last=0,lastAngle=0,look=0
 let previousTime=0,delay=0
 let pending:Style|null=null,playing=false,slow=0,dirty=true,blinked=false,spoken=false
 function resize(){
  const b=document.querySelector('main')!.getBoundingClientRect()
  const scale=b.width/400
  width=innerWidth/scale
  const h=innerHeight/scale,top=b.top/scale
  camera.left=-width/2;camera.right=width/2;camera.top=top;camera.bottom=top-h;camera.updateProjectionMatrix()
  const ratio=Math.min(software?.83:strong?1.5:1,devicePixelRatio,Math.sqrt((software?340000:strong?1250000:680000)/(innerWidth*innerHeight)))
  const w=Math.max(1,Math.round(innerWidth*ratio)),height=Math.max(1,Math.round(innerHeight*ratio))
  renderer.setSize(w,height,false);if(strong)frame.setSize(w,height);else frame.dispose()
  effects.uniforms.px.value.set(1/w,1/height);effects.uniforms.wide.value=width/760
  dirty=true
 }
 let skyWeather:Weather="clear"
 function render(time:number){
  if(!enabled)return
  raf=requestAnimationFrame(render)
  if(document.hidden)return
  const talking=document.body.classList.contains('talking')
  const t=time/1000,blink=!reduced&&t%4.7<.14
  const moving=!reduced&&(!playing||talking||blink||blinked||spoken||skyWeather==="rain")
  if(!dirty&&!moving&&!pending||time-last<(strong?32:55)&&!dirty)return
  if(strong&&previousTime&&time-previousTime>79&&time-previousTime<1000&&++delay>=7){
   strong=false;renderer.shadowMap.enabled=false;resize()
  }
  previousTime=moving?time:0
  last=time
  if(pending){
   const style=pending;pending=null
   const next=JSON.stringify([style.id,style.look[2],style.run?.step,style.run&&style.run.step>=5?style.run.hits:null,style.stars,style.outfit,style.full])
   playing=!!style.run
   if(next!==key){clear(root);actor=doll(root,style);key=next;dirty=true}
   else if(actor){
    actor.shadowMat.color.set(color(0,style.look[0]))
    actor.lip.color.set(color(1,style.look[1]))
   }
  }
  if(!actor)return
  const angle=reduced||playing?0:.064*Math.sin(t*.78)+look*.14
  actor.head.rotation.y=angle
  actor.head.rotation.z=playing||reduced?0:Math.sin(t*.7)*.017
  actor.mouth.scale.y=talking&&!reduced?1.06+.4*Math.sin(t*22):1
  actor.eyeGroups.forEach(x=>x.scale.y=blink?Math.max(.05,Math.abs(t%4.7-.07)/.07):1)
  blinked=blink;spoken=talking
  effects.uniforms.speed.value=dirty?0:(angle-lastAngle)*25;lastAngle=angle
  effects.uniforms.clock.value=t
  atmosphere.tick(reduced?0:t)
  const start=performance.now()
  try{
   renderer.setRenderTarget(strong?frame:null);renderer.render(scene,camera)
   if(strong){renderer.setRenderTarget(null);renderer.render(finish,quadCam)}
   if(enabled)document.body.classList.add('lit')
  }catch(e){console.error(e);bad();return}
  if(!dirty&&strong&&performance.now()-start>50&&++slow>=5){strong=false;renderer.shadowMap.enabled=false;resize()}
  dirty=false
 }
 window.addEventListener('pointermove',e=>{look=T.MathUtils.clamp((e.clientX-innerWidth/2)/260,-1,1)},{passive:true})
 window.addEventListener('resize',resize)
 canvas.addEventListener('webglcontextlost',bad)
 return {
  draw(style:Style){pending=style;dirty=true},
  set(n:number,weather:Weather="clear"){
   if(n===mode&&enabled===(n>=0)&&weather===skyWeather)return
   const wasEnabled=enabled
   mode=n;skyWeather=weather;enabled=n>=0
   if(enabled){
    atmosphere.light(mode,weather)
    effects.uniforms.mode.value=mode===3?2:mode===4?0:mode
    dirty=true
    if(!wasEnabled){resize();raf=requestAnimationFrame(render)}
   }
   else {cancelAnimationFrame(raf);document.body.classList.remove('lit')}
  }
 }
}
