const origins=['https://disneymjr.github.io','https://localhost']
const dolls=['Valentina','Maya','Yumi','Nina','Iara','Mel']
const topics=['saudação','roupa','cor','penteado','maquiagem','história','brincadeira','despedida','carinho','animal','sim','não','música','nome']
const clothes=['jardim','galáxia','mar','coração','jeans','mel']
const styles=['propor uma brincadeira','contar uma curiosidade da boneca','imaginar uma aventura']
const counters=new Map()
export default {
 async fetch(req,env){
  const origin=req.headers.get('origin')
  if(!origins.includes(origin))return new Response(null,{status:403})
  const headers={'Access-Control-Allow-Origin':origin,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'Content-Type','Vary':'Origin','Cache-Control':'no-store'}
  const reply=(status,payload={})=>Response.json(payload,{headers,status})
  if(req.method==='OPTIONS')return new Response(null,{headers,status:204})
  if(req.method!=='POST'||new URL(req.url).pathname!=='/voice')return reply(404)
  if(!env.NVIDIA_API_KEY)return reply(503)
  if(req.headers.get('content-type')!=='application/json'||Number(req.headers.get('content-length')||999)>80)return reply(400)
  const data=await req.json().catch(()=>null)
  if(!Array.isArray(data)||data.length!==4||!data.every((v,i)=>Number.isInteger(v)&&v>=0&&v<[6,14,6,15][i]))return reply(400)
  const [d,t,c,last]=data
  const minute=Math.floor(Date.now()/60000)
  const ip=req.headers.get('cf-connecting-ip')||'unknown'
  for(const [key,val] of counters)if(val.minute!==minute)counters.delete(key)
  for(const [key,limit] of [[ip,10],['all',45]]){
   const count=(counters.get(key)?.count||0)+1
   if(count>limit)return reply(429)
   counters.set(key,{minute,count})
  }
  try{
   const res=await fetch('https://integrate.api.nvidia.com/v1/chat/completions',{
    method:'POST',signal:AbortSignal.timeout(4800),
    headers:{Authorization:'Bearer '+env.NVIDIA_API_KEY,'Content-Type':'application/json'},
    body:JSON.stringify({model:'nvidia/nemotron-3-ultra-550b-a55b',temperature:0.8,max_tokens:48,chat_template_kwargs:{enable_thinking:false},
    messages:[{role:'system',content:'Escolha o tom da próxima fala de uma boneca em uma brincadeira infantil. Responda somente 0, 1 ou 2. Opções: '+styles.join(', ')+'.'},
    {role:'user',content:[dolls[d],topics[t],clothes[c],topics[last]||'início'].join(' / ')}]})
   })
   if(!res.ok)return reply(502)
   const answer=(await res.json()).choices?.[0]?.message?.content?.trim()
   return /^[012]$/.test(answer)?reply(200,{variant:Number(answer)}):reply(502)
  }catch{return reply(503)}
 }
}
