import {preview} from 'vite'
import {chromium} from 'playwright'
import {targets,start} from './src/model.ts'
const server=await preview({preview:{port:4173,host:'127.0.0.1'}})
const browser=await chromium.launch({channel:'chrome'})
try{
for(const w of [400,360,1280]){
const page=await browser.newPage({viewport:{width:w,height:w===400?760:720},hasTouch:w===360})
const errors=[];page.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
page.on('requestfailed',r=>console.warn(r.url(),r.failure()))
page.setDefaultTimeout(4500)
await page.goto(server.resolvedUrls.local[0])
const touch=w===360?await page.context().newCDPSession(page):null
const click=async t=>page.getByText(t,{exact:true}).click()
await click('Jogar agora')
const b=await page.locator('main').boundingBox()
const scale=b.width/400
for(let step=0;step<8;step++){
 console.log(w,step,await page.locator('section').innerText())
 if(step===6)await page.getByLabel('Coral').click()
 if(step===7)await click('Coques')
 for(const [x,y] of targets({...start(0),step})){
 const a=b.x+x*scale,c=b.y+(105+y)*scale
 if(touch&&[3,4,7].includes(step)){
 const send=(type,y)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:a,y}]})
 await send('touchStart',c)
 for(let j=1;j<=4;j++)await send('touchMove',c+(step===3?-12:15)*scale*j)
 await send('touchEnd',c)
 await page.waitForTimeout(70)
 }
 else if(touch)await page.touchscreen.tap(a,c)
 else{
 await page.mouse.move(a,c)
 await page.mouse.down()
 if([3,4,7].includes(step))await page.mouse.move(a,c+(step===3?-45:60)*scale,{steps:6})
 await page.mouse.up()
 }
 }
 if(step===2){
 await page.getByText('Depilação',{exact:true}).waitFor()
 await page.evaluate(()=>navigator.serviceWorker.ready.then(()=>true))
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await page.context().setOffline(true);await page.reload()
 await click('Continuar • Depilação')
 }
}
await page.getByText('Tudo como ela pediu!').waitFor()
await click('Próxima fase')
await page.getByText(/Maya •/).waitFor()
await click('‹ Início')
await click('Loja')
const action=async name=>page.locator('[data-a="'+name+'"]').click()
await action('buy3')
await page.locator('[data-a="buy3"]:disabled').waitFor()
await action('close')
await click('Modo livre')
await action('style0')
await action('pick3')
for(const step of [5,6,7]){
 for(const [x,y] of targets({...start(0),step})){
 const left=b.x+x*scale,top=b.y+(105+y)*scale
 await page.mouse.move(left,top);await page.mouse.down()
 if(step===7)await page.mouse.move(left,top+60*scale,{steps:5})
 await page.mouse.up()
 }
}
await page.getByText('Look salvo no álbum').waitFor()
await click('Início')
await click('Álbum')
await action('view12')
await page.getByText(/Dourado • Rosa • Ondas/).waitFor()
await click('‹ Início')
await click('Continuar • Sabonete')
await page.getByText(/Maya •/).waitFor()
await action('closet')
await action('cloth5')
await action('wear')
await page.reload()
await action('closet')
await page.locator('[data-a="cloth5"].selected').waitFor()
await action('close')
await page.evaluate(()=>{
 window.SpeechRecognition=class {
 start(){this.onresult({results:[[{transcript:'Quero o vestido de sereia'}]]})}
 abort(){}
 }
 Object.defineProperty(window,'speechSynthesis',{configurable:true,value:{cancel(){},getVoices(){return []},speak(u){window.spoken=u.text;u.onend()}}})
})
await action('mic')
await action('allow')
await action('mic')
await page.waitForFunction(()=>window.spoken?.includes('Sereia'))
await action('closet')
await page.locator('[data-a="cloth2"].selected').waitFor()
await action('close')
await action('free')
await action('style1')
await action('mix')
await page.locator('.hue').fill('240')
await page.locator('.sat').fill('100')
await page.locator('.light').fill('50')
await action('useMix')
await page.reload()
await action('play')
await action('mix')
await page.getByLabel('Cor salva 1').click()
await page.waitForFunction(()=>document.querySelector('.sample').style.background==='rgb(0, 0, 255)')
await action('cancelMix')
if(await page.locator('[data-a="bonus"]').count())throw Error('Anúncio na web')
if(errors.length)throw Error(errors.join('; '))
await page.close()
}
}finally{await browser.close();server.httpServer.close()}