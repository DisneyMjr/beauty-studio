import * as T from 'three'
import type {Weather} from './ambience'
import {p,group,paint,place,gold,silk,basic,oval,tube,box,rnd,fbm,strand} from './geometry'
export function salon(scene:T.Scene,renderer:T.WebGLRenderer,high:boolean){
 const random=rnd(624),room=group(scene)
 const key=new T.DirectionalLight('#fff0db',1.95)
 key.position.copy(p(-330,-200,700));key.target.position.copy(p(0,330,110));scene.add(key,key.target)
 key.castShadow=high
 Object.assign(key.shadow.camera,{left:-480,right:480,top:500,bottom:-500,near:1,far:1600})
 key.shadow.camera.updateProjectionMatrix()
 key.shadow.mapSize.set(1024,1024);key.shadow.bias=-.00045;key.shadow.normalBias=1.2;key.shadow.radius=3
 const hemi=new T.HemisphereLight('#fff2f4','#fac6e2',1.34)
 const rim=new T.DirectionalLight('#ff98bb',2.2);rim.position.set(490,150,-400)
 scene.add(hemi,rim)
 // Procedural HDR studio panorama in linear space, including two bright softboxes.
 const data=new Uint16Array(256*128*4)
 for(let y=0;y<128;y++)for(let x=0;x<256;x++){
  const panel=(Math.abs(x-45)<12||Math.abs(x-164)<7)&&Math.abs(y-78)<20?6:0
  const light=.15+.36*y/128+panel
  data.set([light,light*.82,light*.86,1].map(v=>T.DataUtils.toHalfFloat(v)),(y*256+x)*4)
 }
 const env=new T.DataTexture(data,256,128,T.RGBAFormat,T.HalfFloatType)
 env.mapping=T.EquirectangularReflectionMapping;env.needsUpdate=true
 const pm=new T.PMREMGenerator(renderer),probe=pm.fromEquirectangular(env);env.dispose();pm.dispose()
 scene.environment=probe.texture;scene.environmentIntensity=.58
 const sky=new T.ShaderMaterial({uniforms:{zenith:{value:new T.Color()},horizon:{value:new T.Color()},cloud:{value:0},rain:{value:0},clock:{value:0},night:{value:0}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec2 v;
 uniform vec3 zenith,horizon;
 uniform float cloud,rain,clock,night;
 float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float noise(vec2 p){
  vec2 f=fract(p),i=floor(p);
  f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);
 }
 void main(){
  float t=smoothstep(.38,.89,v.y);
  vec2 sky=vec2(v.x*2.8,v.y);
  float sun=distance(sky,mix(vec2(.99,.59),vec2(1.65,.73),night));
  vec3 col=mix(horizon,zenith,t);
  col+=mix(vec3(1.,.7,.32),vec3(.7,.82,1.),night)*(.2*exp(-sun*7.)+1.4*(1.-smoothstep(.043,.049,sun)))*(1.-cloud*.92);
  vec2 uv=sky*vec2(9.,13.)+vec2(clock*.09,0.);
  float bank=smoothstep(.34,.8,.68*noise(uv)+.32*noise(uv*2.3))*cloud;
  col=mix(col,mix(vec3(.36,.42,.56),vec3(.14,.18,.32),night),bank*.86);
  vec2 drops=vec2(sky.x*160.+sky.y*51.,sky.y*13.+clock*11.);
  float line=step(fract(drops.x),.15)*smoothstep(.65,1.,fract(drops.y+hash(vec2(floor(drops.x),0.))));
  col+=vec3(.3,.52,.72)*line*rain*.52;
  gl_FragColor=vec4(col,1.);
 }`})
 place(room,new T.PlaneGeometry(3400,1220),sky,0,356,-1200)
 scene.fog=new T.Fog('#ffaeba',1270,2430)
 const terrain=paint('#955890',.9)
 for(let b=0;b<2;b++){
  const geo=new T.PlaneGeometry(3300,510,184,9),a=geo.attributes.position
  for(let i=0;i<a.count;i++){
   const x=a.getX(i),t=(a.getY(i)+255)/510
   a.setY(i,a.getY(i)+t*(fbm(x/234+10,b*3)-.5)*300)
   a.setZ(i,fbm(x/50,a.getY(i)/71)*44)
  }
  geo.computeVertexNormals();place(room,geo,terrain,0,489+65*b,-975+b*112)
 }
 const windows=basic('#ffe09a',2.1),tower=paint('#765287',.88),leaf=paint('#207b78',.73),stem=paint('#66344e')
 type Instance=[number,number,number,number,number,number]
 function repeat(geo:T.BufferGeometry,m:T.Material,items:Instance[]){
  const mesh=new T.InstancedMesh(geo,m,items.length),matrix=new T.Matrix4()
  items.forEach(([x,y,z,w,h,d],i)=>mesh.setMatrixAt(i,matrix.makeScale(w,h,d).setPosition(x,-y,z)))
  room.add(mesh)
 }
 const buildings:Instance[]=[],glass:Instance[]=[],trees:Instance[]=[],stems:Instance[]=[],lamps:Instance[]=[]
 for(let x=-1520;x<1520;x+=54){
  const h=80+random()*190,z=-671-random()*95
  buildings.push([x,488-h/2,z,51,h,41])
  for(let j=0;j<h-25;j+=19)for(let i=-1;i<=1;i++)if(random()<.56)glass.push([x+i*13,502-h+j,z+22,6,10,3])
  const size=20+random()*28
  trees.push([x,432-size*.4,-560,size*.81,size,23]);stems.push([x,463,-560,5,62,6])
  if(buildings.length%3===1){stems.push([x,422,-523,4,126,5]);lamps.push([x,358,-523,8,10,8])}
 }
 const cube=new T.BoxGeometry(),ball=new T.SphereGeometry(1,10,8)
 repeat(cube,tower,buildings);repeat(cube,windows,glass);repeat(ball,leaf,trees);repeat(cube,stem,stems);repeat(ball,windows,lamps)
 const rose=paint('#ce6c91',.48,.1,.32),rimMat=paint('#cf764c',.28,.64),porcelain=paint('#ffe6db',.27,.02,.36)
 const bulbs=basic('#ffeabf',3.1)
 const led=basic('#ff72b9',2.6)
 for(const side of [-1,1]){
  const x=(a:number)=>a*side
  for(let i=0;i<5;i++){
   const offset=x(460+234*i)
   box(room,rose,offset,340,-456,21,900,38)
   box(room,gold,offset-6,340,-432,4,900,7)
  }
  box(room,rose,x(202),241,-385,23,560,21)
  // Brass uprights anchor the floating shelves and form the window mullions.
  for(const pos of [275,429]){
   box(room,gold,x(pos),169,-316,5,365,7)
   for(const y of [181,352])oval(room,rimMat,x(pos),y,-263,6,6,5)
  }
  box(room,gold,x(200),261,-343,4,524,8)
  box(room,rose,x(158),540,-302,60,32,23)
  box(room,gold,x(190),238,-370,5,545,10)
  for(let j=0;j<7;j++){
   const xx=x(174),y=103+j*59
   oval(room,rimMat,xx,y,-365,15,15,12)
   oval(room,bulbs,xx,y,-351,10,10,10)
  }
  for(const y of [179,350]){
   box(room,rose,x(352),y,-264,183,17,85)
   box(room,gold,x(352),y-6,-212,185,4,6)
   box(room,led,x(352),y+9,-239,174,3,4)
  }
 }
 const arch=Array.from({length:23},(_,i)=>[195*Math.cos(i*Math.PI/22),168-157*Math.sin(i*Math.PI/22),-375])
 strand(room,gold,arch,8)
 strand(room,led,arch.map(([x,y,z])=>[x*.94,y+10,z+7]),3)
 // Fluted glass cosmetics, metal collars, dropper bottles and foliage.
 const glassMats=['#dd4985','#7a5cd0','#58cbcd','#ff9765'].map(c=>paint(c,.23,.26,.37))
 const props=group(room)
 function bottle(x:number,y:number,z:number,r:number,h:number,i:number){
  const m=glassMats[i%4]
  tube(props,m,x,y-h*.4,z,r,h*.78)
  oval(props,m,x,y-h*.78,z,r,r*.36,r)
  tube(props,gold,x,y-h*.86,z,r*.68,h*.16)
  tube(props,i%2?silk:rimMat,x,y-h*1.03,z,r*.59,h*.21)
  tube(props,gold,x,y-3,z,r*1.014,4)
  oval(props,porcelain,x,y-h*.41,z+r,r*.55,r*.55,1.6)
  oval(props,gold,x,y-h*.41,z+r+2,r*.28,r*.28,1.8)
 }
 for(const s of [-1,1]){
  for(let i=0;i<4;i++)bottle(s*(293+i*39),170,-240,12+i%2*3,42+random()*52,i)
  for(let j=0;j<3;j++)bottle(s*(284+j*54),341,-240,19,58+random()*54,j+2)
  for(let i=0;i<4;i++)bottle(s*(174+i*55),501,-152,17+i*2,47+random()*55,i+1)
  oval(props,porcelain,410*s,460,-114,50,55,53)
  for(let j=0;j<9;j++){
   const x=(410+random()*118-59)*s,y=305+random()*90
   strand(props,leaf,[[410*s,440,-114],[x,y,-103]],2.2)
   oval(props,j%3?leaf:glassMats[2],x,y,-96+j,17,51,8).rotation.z=-(x-410*s)/56
  }
 }
 // Orthographic reflection of the vanity across its tilted polished surface.
 const counter=new T.Group();scene.add(counter)
 const tilt=Math.atan(.27),origin=p(0,501,-152)
 const mirror=group(scene)
 const reflection=new T.Matrix4().makeRotationX(tilt).multiply(new T.Matrix4().makeScale(1,-1,1)).multiply(new T.Matrix4().makeRotationX(-tilt))
 reflection.setPosition(origin.clone().sub(origin.clone().applyMatrix4(reflection)))
 mirror.matrixAutoUpdate=false;mirror.matrix.copy(reflection)
 const copy=props.clone();mirror.add(copy)
 const mirrorMaterials=new Map<T.Material,T.Material>()
 copy.traverse(o=>{if(o instanceof T.Mesh){
  o.castShadow=false;o.receiveShadow=false
  if(!mirrorMaterials.has(o.material)){
   const m=o.material.clone();m.color.lerp(new T.Color('#ffc4d1'),.65);m.metalness=.05;mirrorMaterials.set(o.material,m)
  }
  o.material=mirrorMaterials.get(o.material)
 }})
 const top=paint('#f7bfce',.25,.14,.55)
 top.transparent=true;top.opacity=.68;top.depthWrite=false
 const plane=place(counter,new T.PlaneGeometry(3500,428),top,0,510,-119);plane.rotation.x=tilt-Math.PI/2;plane.castShadow=false
 // Opaque base below the reflected props.
 box(counter,rose,0,740,-509,3400,566,7)
 box(counter,gold,0,564,72,3500,8,13)
 box(counter,led,0,573,72,3500,5,9)
 box(counter,rose,0,715,69,3500,278,6)
 const lacquer=paint('#e792af',.43,.14,.45)
 for(const sign of [-1,1]){
  for(let k=0;k<4;k++){
   const x=sign*(355+314*k)
   for(const y of [623,723]){
    box(counter,lacquer,x,y+3,83,304,92,16)
    for(const i of [-1,1]){
     box(counter,gold,x+140*i,y,96,2,68,3)
     box(counter,gold,x,y+34*i,96,281,2,3)
    }
    oval(counter,rimMat,x,y+1,99,35,10,6)
    box(counter,gold,x,y,109,73,8,10)
    for(const i of [-1,1])oval(counter,gold,x+36*i,y,109,5,5,5)
   }
  }
 }
 const stars:Instance[]=[]
 for(let i=0;i<100;i++){
  const r=random()*1.3+.5
  stars.push([random()*1900-950,random()*245,-1120,r,r,r])
 }
 const starlight=basic('#fffbff',3)
 repeat(ball,starlight,stars)
 return {
 tick(time:number){sky.uniforms.clock.value=time},
 light(mode:number,weather:Weather){
  const night=mode===2||mode===3
  const cloudy=weather!=='clear'
  const rain=weather==='rain'
  starlight.visible=night&&!cloudy
  sky.uniforms.night.value=Number(night)
  sky.uniforms.cloud.value=rain?1:cloudy?.76:0
  sky.uniforms.rain.value=Number(rain)
  sky.uniforms.zenith.value.set(['#ae85ed','#77ccff','#332062','#142450','#777dd3'][mode])
  sky.uniforms.horizon.value.set(['#ffd5a4','#fff5e2','#ff70a2','#56639f','#ffd7b7'][mode])
  ;(scene.fog as T.Fog).color.set(['#ffc2bb','#dfeafe','#7541a2','#505d92','#e8abc0'][mode])
  key.color.set(['#fff1df','#fffaff','#ffdcf4','#e5edff','#fff0e1'][mode]);key.intensity=[1.88,2.08,1.68,1.55,1.81][mode]
  rim.color.set(['#ffc9a5','#aaf7ff','#53efff','#a8b8ff','#ffc7c4'][mode]);rim.intensity=[2.0,1.75,3.55,2.05,1.95][mode]
  hemi.color.set(['#ffeded','#f4faff','#e2cbff','#bfcbea','#f0dbef'][mode])
  hemi.intensity=[1.33,1.44,1.04,1.11,1.27][mode]
  windows.color.set('#ffda99').multiplyScalar([2,.47,5,3.6,1.65][mode])
  bulbs.color.set('#ffeac4').multiplyScalar([2.6,1.35,4,3.75,2.35][mode])
   if(cloudy){
   sky.uniforms.zenith.value.lerp(new T.Color(night?'#313f5f':'#8b9aaf'),rain?.73:.52)
   sky.uniforms.horizon.value.lerp(new T.Color(night?'#56648a':'#c4ccdc'),rain?.76:.58)
   key.intensity*=rain?.76:.88
   hemi.intensity*=.96
  }
 }
 }
}
