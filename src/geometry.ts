import * as T from 'three'
export const p=(x:number,y:number,z:number)=>new T.Vector3(x,-y,z)
export const marble=new T.Color('#ffdfed')
export function rnd(seed:number){return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)}
export function noise(x:number,y:number){
 const f=(i:number,j:number)=>{const a=Math.sin(127.1*i+311.7*j)*43758.545;return a-Math.floor(a)}
 const i=Math.floor(x),j=Math.floor(y),smooth=(v:number)=>v*v*(3-2*v)
 const u=smooth(x-i),v=smooth(y-j),mix=T.MathUtils.lerp
 return mix(mix(f(i,j),f(i+1,j),u),mix(f(i,j+1),f(i+1,j+1),u),v)
}
export function fbm(x:number,y:number){
 let value=0
 for(let i=1;i<32;i*=2)value+=noise(i*x,i*y)*.5/i
 return value
}
// Tangent-space micro normals and a separate gloss variation for satin, stone and metal.
function surface(){
 const n=128,normal=new Uint8Array(n*n*4),rough=new Uint8Array(n*n*4),random=rnd(39)
 for(let i=0;i<n*n;i++){
  const x=i%n,y=i>>7,t=fbm(x/17,y/26)
  normal.set([128+36*(random()-.5),128+20*Math.sin(x*.6+t*14),252,255],i*4)
  rough.set([255,Math.round(135+t*119),255,255],i*4)
 }
 return [normal,rough].map(bytes=>{
  const map=new T.DataTexture(bytes,n,n)
  map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(3,2)
  map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.generateMipmaps=true;map.needsUpdate=true
  return map
 })
}
const [normalMap,roughnessMap]=surface()
export function paint(color:string,roughness=.55,metalness=0,grain=0){
 return new T.MeshStandardMaterial({color,metalness,roughness,...(grain?{normalMap,normalScale:new T.Vector2(grain,grain),roughnessMap}:{})})
}
export const basic=(color:string,intensity=1)=>new T.MeshBasicMaterial({color:new T.Color(color).multiplyScalar(intensity)})
export const silk=paint('#ffe4e6',.37,.13,.6),gold=paint('#ffc171',.29,.75,.24),ink=paint('#301328',.48),white=paint('#fff9f5',.32)
const sphere=new T.SphereGeometry(1,28,20),block=new T.BoxGeometry(),cylinder=new T.CylinderGeometry(1,1,1,32)
const shared=new Set([sphere,block,cylinder])
export function place(parent:T.Object3D,geo:T.BufferGeometry,mat:T.Material,x=0,y=0,z=0){
 const obj=new T.Mesh(geo,mat)
 obj.position.copy(p(x,y,z));parent.add(obj);obj.castShadow=obj.receiveShadow=mat instanceof T.MeshStandardMaterial
 return obj
}
export function oval(parent:T.Object3D,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
 const obj=place(parent,sphere,mat,x,y,z);obj.scale.set(w,h,d);return obj
}
export function box(parent:T.Object3D,mat:T.Material,x:number,y:number,z:number,w:number,h:number,d:number){
 const obj=place(parent,block,mat,x,y,z);obj.scale.set(w,h,d);return obj
}
export function tube(parent:T.Object3D,mat:T.Material,x:number,y:number,z:number,r:number,h:number){
 const obj=place(parent,cylinder,mat,x,y,z);obj.scale.set(r,h,r);return obj
}
export function strand(parent:T.Object3D,mat:T.Material,pts:number[][],r:number,aspect=1,taper=.03){
 const curve=new T.CatmullRomCurve3(pts.map(([x,y,z])=>p(x,y,z)))
 const g=new T.TubeGeometry(curve,24,r,12,false)
 const pos=g.attributes.position,v=new T.Vector3()
 for(let i=0;i<pos.count;i++){
  const t=Math.floor(i/13)/24,mid=curve.getPointAt(t)
  v.fromBufferAttribute(pos,i).sub(mid).multiplyScalar(Math.pow(Math.max(.001,Math.sin(t*Math.PI)),taper))
  v.z*=aspect;v.add(mid);pos.setXYZ(i,v.x,v.y,v.z)
 }
 g.computeVertexNormals();return place(parent,g,mat)
}
export function group(parent:T.Object3D,x=0,y=0,z=0){
 const g=new T.Group();parent.add(g);g.position.copy(p(x,y,z));return g
}
export function clear(parent:T.Group){
 const materials=new Set<T.Material>()
 parent.traverse(o=>{if(o instanceof T.Mesh){
  if(!shared.has(o.geometry))o.geometry.dispose()
  if(![gold,silk,ink,white].includes(o.material))materials.add(o.material)
 }})
 materials.forEach(m=>{if(m instanceof T.MeshBasicMaterial)m.map?.dispose();m.dispose()});parent.clear()
}
