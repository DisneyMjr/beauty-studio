import {answer,understand} from './dialogue.ts'
import {clients,hints,options,request} from './model.ts'
import {outfits} from './art.ts'

export const profiles=[
 {pitch:1.43,rate:1.02,pet:'coelhinha',place:'jardim das fitas'},
 {pitch:1.30,rate:.94,pet:'gatinha',place:'teatro da lua'},
 {pitch:1.51,rate:1.06,pet:'tartaruguinha',place:'ilha das conchas'},
 {pitch:1.37,rate:.98,pet:'borboleta',place:'bosque das flores'},
 {pitch:1.27,rate:1.01,pet:'cachorrinha',place:'lago das lanternas'},
 {pitch:1.46,rate:.96,pet:'abelhinha',place:'castelo de mel'}
]
export const memory=()=>({favorite:-1,pending:'',story:0,variant:-1,topic:14,previous:-1,lastVariant:-1})
type Memory=ReturnType<typeof memory>
const paint=['rosa','lilás','verde','vermelho','azul','amarelo']
const normalize=(t:string)=>t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
export function intent(input:string,m:Memory){
 const t=normalize(input)
 const pick=[/rosa|pink/,/lilas|roxo|violeta/,/verde/,/vermelh/,/azul/,/amarel/].findIndex(re=>re.test(t))
 const basic=understand(input,m.topic)
 const mode=(topic:number,kind:string)=>({topic,kind,change:false,item:-1,pick})
 if(/\b(tchau|ate logo|parar|chega)\b/.test(t))return mode(7,'end')
 if(/ajuda|dica|como (jog|faz)|o que (eu )?faco|qual o pedido/.test(t))return mode(6,'help')
 if(/minha cor|lembra|favorita|preferida/.test(t)&&pick<0&&!/sua/.test(t))return mode(2,'recall')
 if(pick>=0&&(/gosto|amo|prefiro|minha cor|favorit|preferid/.test(t)||m.pending==='color')&&!/vest|roup|troca|nao/.test(t))return mode(2,'color')
 if(/combina|sugest|escolh.*mim|recomenda|qual look|me surpreend/.test(t)||m.pending==='suggest'&&/sim|quero|claro/.test(t))return mode(1,'suggest')
 if(/\b(nao|outra ideia)\b/.test(t))return mode(11,'no')
 if(m.pending==='wear'&&/sim|pode|quero|vamos|claro/.test(t)&&basic.item<0&&!/historia|brincar/.test(t))return {...mode(1,'wear'),change:true,item:m.previous}
 if(m.pending==='story'&&/ponte|barco|voar|nadar|continua|depois|sim/.test(t))return mode(5,/ponte|voar/.test(t)?'bridge':/barco|nadar/.test(t)?'boat':'continue')
 if(/historia|conto|era uma vez/.test(t))return mode(5,'story')
 if(/sombra|batom|maquiagem/.test(t))return mode(4,'makeup')
 if(/\bcor(es)?\b/.test(t)&&!/corac|roup|vestido/.test(t))return mode(2,'ask')
 return {...basic,kind:'base',pick}
}
export function respond(d:number,c:number,m:Memory,action:ReturnType<typeof intent>,variant:number,step=-1,level=d,free=false){
 let v=variant
 if(action.topic===m.topic&&v===m.lastVariant)v=(v+1)%3
 m.topic=action.topic;m.lastVariant=v;m.pending=''
 const {pet,place}=profiles[d]
 const name=clients[d][0]
 switch(action.kind){
 case 'end':Object.assign(m,memory());return 'Tchauzinho! Até a próxima brincadeira!'
 case 'help':
  if(step<0)return 'Toque em Roupas para me vestir, ou escolha o modo livre para inventar uma maquiagem!'
  if(step>=5&&!free)return 'Meu pedido é '+options[step-5][request(level)[step-5]]+'. '+hints[step]+'.'
  return hints[step]+'. '+(step===3?'Comece no círculo e arraste para cima.':step===4?'Deslize um pouquinho para cima ou para baixo.':'Você consegue!')
 case 'color':m.pending='suggest';m.favorite=action.pick;return 'Que legal! Vou lembrar do '+paint[m.favorite]+' enquanto a gente brinca. Quer uma sugestão de roupa?'
 case 'recall':
  m.pending='suggest'
  if(m.favorite>=0)return 'Você me contou que gosta de '+paint[m.favorite]+'! Quer que eu sugira um look?'
  m.pending='color';return 'Ainda não sei. Você gosta de rosa, lilás, verde, vermelho, azul ou amarelo?'
 case 'ask':m.pending='color';return 'Eu sou a '+name+' e adoro '+paint[d]+'. E você, qual dessas cores prefere? Rosa, lilás, verde, vermelho, azul ou amarelo?'
 case 'suggest':{
  const base=m.favorite>=0?m.favorite:d
  let choice=[base,(base+2)%6,(base+4)%6][v]
  if(choice===c)choice=(choice+1)%6
  m.previous=choice;m.pending='wear'
  return ['Para um desfile','Para brincar com a minha '+pet,'Para uma aventura no '+place][v]+', eu escolheria '+outfits[choice]+' com sombra '+options[0][choice%3]+'. Posso vestir?'
 }
 case 'wear':return 'Prontinho! Vesti '+outfits[c]+'. Agora posso desfilar!'
 case 'no':return 'Tudo bem! Podemos mudar de brincadeira.'
 case 'makeup':return 'Na sombra ou no batom, toque em Criar. '+['Misture um pouco de luz para deixar a cor clarinha!','Deslize o tom para descobrir outra cor!','Experimente mudar a intensidade!'][v]
 case 'story':{
  m.story=1;m.variant=v;m.pending='story'
  return 'No '+place+', uma '+pet+' achou '+['um mapa dourado','uma chave de cristal','uma carta da lua'][v]+'. Para cruzar o rio, escolhemos a ponte ou o barco?'
 }
 case 'bridge':case 'boat':case 'continue':
  if(m.story===1){
   m.story=2;m.pending='story'
   const bridge=action.kind==='bridge'||action.kind==='continue'&&v===0
   return (bridge?'A ponte tocava uma nota a cada passo!':'O barco tinha velas de arco-íris!')+' Do outro lado, '+['o mapa mostrou uma estrela','a chave abriu um baú','a carta virou um passarinho'][m.variant]+'. E agora, vamos voar ou nadar?'
  }
  m.story=0
  return (action.kind==='bridge'?'Voamos acima das nuvens':'Mergulhamos entre os peixinhos')+' e encontramos a festa da '+pet+'! '+['Dançamos até a lua sorrir.','Cada convidado ganhou uma flor.','Voltamos para casa de balão.'][v]+' Fim!'
 }
 if(action.change)return 'Vesti '+outfits[c]+'! '+['Vamos brincar de desfile?','Qual é a sua cor favorita?','Quer ouvir uma história?'][v]
 return answer(d,action.topic,c,v)
}