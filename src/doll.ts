import * as T from 'three'
import {clients,color,type Run} from './model'
import {colors} from './art'
import {p,group,place,paint,oval,strand,gold,silk,ink,white,basic,tube} from './geometry'
export interface Style {id:number;look:number[];run?:Run;stars:number;outfit:number;full:boolean}
const sq=(a:number)=>a*a
export function doll(root:T.Group,style:Style){
 const {id,look,run,stars,outfit,full}=style
 const d=id%6,[,skin,shadow,hair,highlight,iris]=clients[d]
 const step=run?.step??8,cut=step<7?-1:look[2]
 const girl=group(root,0,full?94:105,150);girl.scale.setScalar(full?.56:1)
 const head=group(girl,0,226,0),g=group(head,0,-226,0)
 const skinMat=paint(skin,.62),blush=paint(shadow),mane=paint(hair,.42,.05,.47)
 const lock=paint(new T.Color(hair).lerp(new T.Color(highlight),.26).getStyle(),.4,.06,.44)
 const shine=paint(highlight,.38,.14),gem=paint(colors[outfit],.36,.12,.46),catchlight=basic('#fffdf2',1.8)
 const eyeGroups:T.Group[]=[]
 // Sculpt a rounded forehead, eye sockets, cheekbones, nose bridge, cupid's bow and jaw.
 const sculpt=new T.SphereGeometry(1,112,88),pos=sculpt.attributes.position
 const shades=new Float32Array(pos.count*3)
 const base=new T.Color(skin),warm=base.clone().lerp(new T.Color('#e64055'),.56)
 for(let i=0;i<pos.count;i++){
  const y=226-pos.getY(i)*159,x=pos.getX(i)*130*(1-.13*T.MathUtils.smoothstep(y,260,365))
  let z=pos.getZ(i)*117
  const tint=base.clone()
  if(z>0){
   const fall=(a:number,b:number,u:number,v:number)=>Math.exp(-sq((Math.abs(x)-a)/u)-sq((y-b)/v))
   z+=11*fall(63,278,34,32)-9*fall(56,230,38,24)+12*fall(0,260,15,39)+20*fall(0,284,16,12)+14*fall(0,326,59,37)+7*fall(0,359,32,17)
   tint.lerp(warm,fall(77,279,35,21)*(step>4?.82:.38)+.35*fall(0,285,20,14))
   tint.multiplyScalar(1-.18*fall(55,220,38,23)-.14*fall(0,294,15,6))
  }
  pos.setXYZ(i,x,-y,z);tint.toArray(shades,3*i)
 }
 sculpt.setAttribute('color',new T.BufferAttribute(shades,3));sculpt.computeVertexNormals()
 const complexion=paint('#ffffff',.68,0,.09);complexion.vertexColors=true
 // Warm wrap light approximates shallow scattering on the shadow side.
 complexion.onBeforeCompile=shader=>{
  shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',
   'outgoingLight+=diffuseColor.rgb*vec3(0.29,0.115,0.085)*pow(1.0-abs(normal.z),1.6);\n#include <opaque_fragment>')
 }
 place(g,sculpt,complexion)
 const irisMat=paint(iris,.22,.08),darkIris=paint('#351b35',.23)
 const shadowMat=paint(color(0,look[0]),.32,.16,.5),freckle=paint(shadow)
 for(const s of [-1,1]){
  const ear=oval(g,skinMat,s*125,259,0,23,34,21);ear.rotation.z=-s*.32
  oval(g,blush,s*132,257,17,10,18,5)
  oval(g,gold,s*131,288,24,10,10,9);oval(g,silk,s*132,307,23,10,14,9)
  if(d%3===0)for(const [x,y,z] of [[46,281,104],[56,286,98],[65,280,97]])oval(g,freckle,s*x,y,z,1.65,1.45,1.8)
  oval(g,blush,s*7,292,128,3.1,1.5,2)
  const eye=group(g,s*57,237,99);eyeGroups.push(eye)
  eye.rotation.y=s*.39
  if(step>5||step===5&&run?.hits.includes(s<0?0:1)){
   oval(eye,shadowMat,0,-13,1,43,23,12)
   for(let j=0;j<4;j++)oval(eye,catchlight,s*(6+j*7),-29+j%2*3,13,1.25,1.25,1)
  }
  oval(eye,white,0,0,2,41,26,16)
  oval(eye,darkIris,-s*3,0,13,24,25,8)
  oval(eye,irisMat,-s*3,2,16,21,21,8)
  oval(eye,ink,-s*4,-2,21,14,16,5)
  oval(eye,catchlight,-s*4-8,-10,27,6.6,6.6,2)
  oval(eye,catchlight,-s*3+9,9,25,3,3,2)
  strand(eye,ink,[[-s*39,3,10],[-s*23,-18,16],[0,-24,19],[s*27,-18,16],[s*50,-17,12]],4.9,1,.42)
  for(let j=0;j<3;j++)strand(eye,ink,[[s*(20+j*7),-17,15],[s*(27+j*7),-21,15],[s*(31+j*8),-30+j*3,16]],2.6,1,.58)
  strand(g,mane,[[s*26,194,115],[s*53,185,106],[s*74,184,94],[s*96,193,76]],5.4,1,.39)
 }
 const mouth=group(g,0,323,102)
 const inner=paint('#8b3044')
 oval(mouth,inner,0,2,4,28,6,4)
 const rose=paint('#dc6a70',.4),lip=paint(color(1,look[1]),.25,.04)
 for(const s of [-1,1]){
  const m=step>6||step===6&&run?.hits.includes(s<0?0:1)?lip:rose
  strand(mouth,m,[[-s*4,-2,4],[s*9,-4,4],[s*23,-2,2],[s*37,-6,-5]],5.8,1,.28)
  strand(mouth,m,[[-s*7,7,4],[s*11,7,4],[s*25,2,1],[s*37,-6,-5]],7.2,1,.24)
 }
 strand(mouth,paint('#80203b'),[[-35,-5,-3],[-16,1,9],[0,2,10],[16,1,9],[35,-5,-3]],1.7,1,.35)
 oval(mouth,catchlight,-5,8,12,5,1,1)
 oval(g,mane,0,190,-56,151,163,121)
 const gemColor=paint(['#ff689e','#65e3e1','#b49bff','#f9897c','#8d9dff','#ffba44'][d],.3,.14)
 for(const s of [-1,1]){
  if(cut===1||cut<0&&s===1){
   const x=cut<0?0:s*111,y=cut<0?65:77
   oval(g,mane,x,y,-47,65,59,63)
   for(let j=-1;j<2;j++)oval(g,lock,x+j*21,y,-19,34,55,33).rotation.z=-.55
  }
  if(cut===3)for(let j=0;j<11;j++)oval(g,j%2?lock:mane,s*(124+14*Math.sin(j*4)),120+27*j,-39,53,49,54)
  if([0,2,4,5].includes(cut)){
   const end=[426,0,342,0,505,449][cut]
   for(let j=0;j<4;j++)strand(g,j%2?lock:mane,[[s*98,118,-45],[s*(110+7*j),211,-50],[s*(87+13*j),end-56,-65],[s*(60+j*27),end,-62]],41,1,cut===2?.04:.26)
  }
  // Layered swept fringe and separate face-framing curls.
  for(let j=0;j<4;j++){
   const k=j*8
   strand(g,j%2?mane:lock,[[s*2,65+k,50],[s*57,65+k,65],[s*114,109+k,63],[s*136,170+k,39],[s*124,239+k,26]],28,.95,.25)
  }
  for(let j=0;j<3;j++)strand(g,j===0?shine:lock,[[s*25,78+j*8,87],[s*76,90+j*9,95],[s*106,121+j*10,87],[s*124,161+j*10,69]],j?2:3.4,.7,.47)
  if(cut===0||cut===5)strand(g,lock,[[s*136,176,47],[s*125,258,45],[s*149,338,39],[s*118,395,58]],19,1,.53)
  if(cut<0)oval(g,gemColor,s*30,72,104,37,23,16).rotation.z=s*.38
  else if(s===(d%2?1:-1)||d===3){
   const flower=group(g,s*99,126,101)
   for(let i=0;i<5;i++){const a=i*1.25664;oval(flower,silk,Math.cos(a)*14,Math.sin(a)*14,0,12,8,7).rotation.z=-a}
   oval(flower,gold,0,0,8,10,10,7)
  }
 }
 if(cut===2)for(let i=-3;i<=3;i++)oval(g,i%2?mane:lock,i*27,116,97,26,55-i*i,23)
 if(cut<0){
  strand(g,gemColor,[[-147,180,46],[-103,92,91],[0,64,93],[103,92,91],[147,180,46]],13)
  oval(g,gold,0,76,117,15,15,12)
 }
 if(cut===5)for(let i=-2;i<=2;i++){oval(g,gold,i*24,69,117,16,36-Math.abs(i)*6,8);oval(g,gemColor,i*24,63,125,6,8,5)}
 tube(girl,skinMat,0,382,0,42,104)
 oval(girl,gem,0,474,-2,103,81,62)
 for(const s of [-1,1]){
  oval(girl,skinMat,105*s,529,-4,24,87,28).rotation.z=-s*.32
  oval(girl,skinMat,s*131,599,3,22,28,23)
  oval(girl,outfit===4?silk:gem,s*99,445,-2,43,44,43)
  oval(girl,silk,s*41,415,40,43,16,16).rotation.z=s*.28
  if(full){
   tube(girl,skinMat,s*48,689,0,24,124)
   tube(girl,white,s*48,726,0,25,59)
   oval(girl,gem,s*54,763,9,42,23,48)
   oval(girl,gold,s*54,759,54,11,7,4)
  }
 }
 if(stars>=9)strand(girl,gold,[[-50,397,39],[0,431,69],[50,397,39]],3)
 if(stars>=18)for(let i=-4;i<=4;i++)oval(girl,silk,i*10,432-i*i*1.6,71-i*i,5,5,4)
 if(stars>=27)oval(girl,gemColor,0,440,76,9,12,8)
 if(stars>=36)for(let i=-1;i<=1;i++)oval(girl,catchlight,i*11,442,84,2,2,1)
 if(full){
  const canvas=document.createElement('canvas');canvas.width=128;canvas.height=64
  const ctx=canvas.getContext('2d')!
  ctx.scale(2,1)
  const shade=ctx.createRadialGradient(32,32,4,32,32,32)
  shade.addColorStop(0,'rgba(74,14,60,.47)');shade.addColorStop(1,'rgba(74,14,60,0)')
  ctx.fillStyle=shade;ctx.fillRect(0,0,64,64)
  const contact=new T.MeshBasicMaterial({map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false})
  const blob=place(girl,new T.PlaneGeometry(300,50),contact,0,781,-95)
  blob.renderOrder=2
  if(outfit===4)for(const s of [-1,1])oval(girl,gem,50*s,583,0,52,96,63)
  else{
   const hem=[150,142,119,152,105,128][outfit]
   const skirt=new T.CylinderGeometry(86,hem,150,64,16)
   const a=skirt.attributes.position
   for(let i=0;i<a.count;i++){
    const t=(75-a.getY(i))/150,theta=Math.atan2(a.getX(i),a.getZ(i))
    const radius=1+.05*t*Math.sin(14*theta)+(outfit===5?.24:outfit===2?-.16:.06)*Math.sin(t*Math.PI)
    a.setXYZ(i,a.getX(i)*radius,a.getY(i)+3*t*Math.cos(14*theta),a.getZ(i)*radius*.72)
   }
   skirt.computeVertexNormals();place(girl,skirt,gem,0,594,0)
  }
  tube(girl,gold,0,522,0,92,16).scale.z=65
  for(let i=-2;i<=2;i++)oval(girl,silk,i*39,627+Math.cos(i)*6,108-i*i*5,6,6,5)
  if(outfit===4)for(const s of [-1,1]){
   strand(girl,gem,[[s*63,409,57],[s*53,451,64],[s*49,480,64]],11)
   oval(girl,gold,s*49,481,73,8,8,5)
  }
  if(outfit===5)for(const y of [570,614])oval(girl,ink,0,y,4,132,12,105)
  if(outfit===0)for(const s of [-1,1]){
   for(let j=0;j<5;j++)oval(girl,silk,s*63+13*Math.cos(j*1.257),588+13*Math.sin(j*1.257),97,9,9,6)
   oval(girl,gold,s*63,588,103,10,10,5)
  }
  for(const s of [-1,1])oval(girl,silk,s*23,524,73,24,14,11).rotation.z=s*.28
  oval(girl,gold,0,524,84,11,11,8)
 }
 return {head,mouth,eyeGroups,girl,shadowMat,lip}
}
