import {Capacitor,registerPlugin} from '@capacitor/core'
import {intent,memory,profiles,respond} from './companion.ts'
const minds=profiles.map(memory)
export function forget(){minds.forEach(m=>Object.assign(m,memory()))}
const native=Capacitor.isNativePlatform()
const plugin=registerPlugin<{listen():Promise<{text:string}>,speak(data:{text:string,pitch:number,rate:number}):Promise<void>,stop():Promise<void>}>('DollVoice')
let seq=0,recognition:any,timer=0,controller:AbortController|undefined,turn=0
export function stopVoice(){
 seq++
 clearTimeout(timer)
 controller?.abort()
 recognition?.abort()
 recognition=null
 if(native)void plugin.stop().catch(()=>{})
 else window.speechSynthesis?.cancel()
 document.body.classList.remove('talking')
}
export function listen(d:number,c:number,setOutfit:(c:number)=>void,status:(msg:string)=>void,step:number,level:number,free:boolean){
 stopVoice()
 const token=seq
 const mind=minds[d]
 const fail=()=>{if(token===seq){stopVoice();status('Confira o microfone e a voz em português')}}
 const done=()=>{if(token===seq){clearTimeout(timer);document.body.classList.remove('talking');status('')}} 
 async function handle(input:string){
 if(token!==seq)return
 clearTimeout(timer)
 recognition=null
 const action=intent(input,mind),{topic,item,change}=action
 if(change){c=item<0?(c+1)%6:item;setOutfit(c)}
 status('Pensando…')
 let v=turn++%3
 if(topic!==14&&navigator.onLine){
 const ctrl=controller=new AbortController()
 const timeout=setTimeout(()=>ctrl.abort(),5200)
 try{
 const res=await fetch('https://beauty-voz.disneymjr.workers.dev/voice',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify([d,topic,c,mind.topic]),credentials:'omit',referrerPolicy:'no-referrer',signal:ctrl.signal})
 if(res.ok){const value=(await res.json()).variant;if([0,1,2].includes(value))v=value}
 }catch{}finally{clearTimeout(timeout)}
 }
 if(token!==seq)return
 const text=respond(d,c,mind,action,v,step,level,free),{pitch,rate}=profiles[d]
 status('Falando…')
 document.body.classList.add('talking')
 timer=window.setTimeout(()=>{if(token===seq){stopVoice();status('')}},17000)
 try{
 if(native){await plugin.speak({text,pitch,rate});done();return}
 const u=new SpeechSynthesisUtterance(text)
 u.lang='pt-BR';u.pitch=pitch;u.rate=rate
 const voices=speechSynthesis.getVoices().filter(x=>/^pt[-_]BR/i.test(x.lang)&&x.localService)
 const child=voices.find(x=>/infantil|child|kid|menina/i.test(x.name))
 if(child){u.voice=child;u.pitch=1+(pitch-1.35)*.6}
 else if(voices.length)u.voice=voices.find(x=>/maria|francisca|luciana|helena|female/i.test(x.name))??voices[0]
 u.onend=done;u.onerror=fail;speechSynthesis.speak(u)
 }catch{fail()}
 }
 status('Ouvindo…')
 if(native){void plugin.listen().then(r=>handle(r.text)).catch(fail);return}
 const API=(window as any).SpeechRecognition||(window as any).webkitSpeechRecognition
 if(!API||!window.speechSynthesis){status('Use o Chrome ou o aplicativo Android');return}
 try{
 const r=recognition=new API()
 r.lang='pt-BR';r.continuous=false;r.interimResults=false
 r.onresult=(e:any)=>{if(recognition===r)void handle(e.results[0][0].transcript)}
 r.onerror=()=>{if(recognition===r)fail()}
 r.onend=()=>{if(recognition===r){stopVoice();status('Toque para tentar novamente')}}
 r.start()
 timer=window.setTimeout(()=>{if(recognition===r){stopVoice();status('')}},12000)
 }catch{fail()}
}