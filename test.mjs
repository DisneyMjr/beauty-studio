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
