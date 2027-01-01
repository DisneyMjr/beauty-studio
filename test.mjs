import test from 'node:test'
import assert from 'node:assert/strict'
import {beginSession,starCount,fresh,start,request,finish,targets,hit,buy} from './src/model.ts'
import {portrait} from './src/art.ts'
for(let n=0;n<12;n++)test('Atendimento '+(n+1),()=>{
 let s=fresh();s.run=start(n);s.run.look=request(n)
 for(let i=0;i<8;i++){
 const r=s.run
 assert.equal(r.step,i)
 assert.ok(!portrait(n,r.look,r).includes('undefined'))
 assert.equal(hit(r,0,0,0),false)
 for(const [x,y] of targets(r)){
 if([3,4,7].includes(i))assert.equal(hit(r,x,y,0),false)
 assert.ok(hit(r,x,y,i===3?-42:55))
 }
 s=JSON.parse(JSON.stringify(s))
 }
 assert.deepEqual(finish(s),{stars:3,gain:55})
 assert.equal(finish(s),undefined)
 assert.equal(buy(s,4),false)
 assert.equal(buy(s,3),true)
 assert.equal(buy(s,3),false)
 assert.equal(s.coins,15)
})
test('Modo livre sem moedas',()=>{const s=fresh();s.run=start(1,true);s.run.step=8;assert.equal(finish(s).gain,0)})
test('O modo livre preserva o álbum e a fase pausada',()=>{
 let s=fresh()
 s.album[0]=[2,1,0]
 beginSession(s,2)
 hit(s.run,...targets(s.run)[0],0)
 const campaign=structuredClone(s.run)
 beginSession(s,1,true)
 beginSession(s,0,true)
 s=JSON.parse(JSON.stringify(s))
 s.run.step=8
 assert.equal(finish(s).gain,0)
 assert.deepEqual(s.run,campaign)
 assert.deepEqual(s.album[0],[2,1,0])
 assert.deepEqual(s.album[12],[0,0,0])
 assert.equal(starCount(s),0)
})
test('Repetir melhora a nota sem repetir o bônus de estreia',()=>{
 const s=fresh()
 for(let n=0;n<12;n++){
 beginSession(s,n)
 s.run.step=8;s.run.look=[5,5,5]
 assert.deepEqual(finish(s),{stars:1,gain:35})
 beginSession(s,n)
 s.run.step=8;s.run.look=request(n)
 assert.deepEqual(finish(s),{stars:3,gain:30})
 }
 assert.equal(starCount(s),36)
 for(const n of [3,4,5,9,10,11,15,16,17])assert.equal(buy(s,n),true)
 assert.equal(s.coins,60)
 for(let n=0;n<6;n++)for(let i=0;i<6;i++)assert.doesNotMatch(portrait(n,[i,i,i],undefined,36),/undefined|NaN/)
})
test('Espuma permanece no local tocado',()=>{
 const r=start(0)
 hit(r,148,149,0)
 assert.ok(portrait(0,r.look,r).includes('translate(148 149)"><ellipse'))
})

import {understand,answer} from './src/dialogue.ts'
import service from './voice-worker.js'
test('Falas e roupas das seis bonecas',()=>{
 assert.equal(understand('Quero o vestido de sereia').item,2)
 assert.equal(understand('Não quero a jardineira').change,false)
 assert.equal(understand('Me conta uma história').topic,5)
 assert.equal(understand('Como é o seu nome?').topic,13)
 for(let d=0;d<6;d++){
 for(let t=0;t<15;t++)for(let v=0;v<3;v++)assert.ok(answer(d,t,d,v).length>6)
 for(let c=0;c<6;c++)assert.doesNotMatch(portrait(d,[0,0,1],undefined,36,c,true),/undefined|NaN/)
 }
})
test('Serviço de voz recusa texto livre e origens externas',async()=>{
 const call=(data,origin='https://disneymjr.github.io',env={NVIDIA_API_KEY:'mock'})=>{
 const body=JSON.stringify(data)
 return service.fetch(new Request('https://example.org/voice',{method:'POST',headers:{origin,'Content-Type':'application/json','Content-Length':String(body.length)},body}),env)
 }
 assert.equal((await call(['oi',1,1,1])).status,400)
 assert.equal((await call([0,1,1,1],'https://example.org')).status,403)
 assert.equal((await call([0,1,1,1],undefined,{})).status,503)
})

import {memory,intent,respond} from './src/companion.ts'
import {pigment,color,remember} from './src/model.ts'
test('Mistura preservada no álbum sem depender da lista de favoritas',()=>{
 const s=fresh()
 const blue=pigment(240,100,50)
 assert.equal(color(0,blue),'#0000ff')
 assert.equal(color(1,pigment(20,0,0)),'#000000')
 s.run=start(0,true);s.run.look=[blue,blue,0];s.run.step=8;finish(s)
 for(let i=0;i<12;i++)s.favorites=remember(s.favorites,pigment(i*10,70,50))
 assert.equal(s.favorites.length,8)
 assert.ok(portrait(0,s.album[12]).includes('#0000ff'))
})
test('Memória, sugestão, confirmação, história e despedida',()=>{
 const m=memory()
 const talk=t=>respond(0,0,m,intent(t,m),0)
 talk('Minha cor favorita é azul')
 assert.match(talk('Você lembra da minha cor?'),/azul/)
 assert.match(talk('Sim'),/Posso vestir/)
 assert.equal(intent('sim',m).change,true)
 assert.match(talk('Uma história'),/ponte/)
 assert.match(talk('barco'),/velas/)
 assert.match(talk('voar'),/Fim/)
 talk('Tchau');assert.equal(m.favorite,-1)
})
