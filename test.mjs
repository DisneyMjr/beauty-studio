import test from 'node:test'
import assert from 'node:assert/strict'
import {fresh,start,request,finish,targets,hit,buy} from './src/model.ts'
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