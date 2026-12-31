import {clients} from './model.ts'
import {outfits} from './art.ts'
export function understand(input:string,last=14){
 const t=input.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'')
 const item=[/jardim|flor|rosa/,/galaxia|estrela|roxo|lilas/,/sereia|verde|marinho/,/corac|vermelh/,/jardineira|jeans|azul/,/abelh|amarel/].findIndex(r=>r.test(t))
 const topic=[/\b(oi|ola|bom dia|tudo bem|boa tarde|boa noite)\b/,/roup|vestid|trocar|vestir|look|fantasia/,/\bcor\b|cores|colorir/,/cabelo|pentead|tranca|coque/,/batom|sombra|maquia|pincel/,/historia|conto|era uma vez/,/brinc|jog|adivinha/,/tchau|ate logo|adeus/,/lind|fofa|carinho|amig|amo|bonita/,/animal|bicho|gato|cachorr|coelho/,/\bsim\b|quero|vamos|claro|pode/,/\bnao\b|outra coisa/,/cant|music|danc/,/nome|quem e voce/]
 let index=[7,13,5,6,12,3,4,9,2,1,11,8,0,10].find(i=>topic[i].test(t))??14
 if(item>=0&&index!==2&&index!==5&&index!==11)index=1
 if(index===10)index=last===5?6:last===6?5:last===1?1:10
 const change=index===1&&!/\bnao\b/.test(t)&&(item>=0||/troc|outr|muda|vestir/.test(t))
 return {topic:index,item:change?item:-1,change}
}
export function answer(d:number,t:number,c:number,v:number){
 const name=clients[d][0],look=outfits[c],fav=['rosa','lilás','verde','vermelho','azul','amarelo'][d]
 const pet=['coelhinha','gatinha','tartaruguinha','borboleta','cachorrinha','abelhinha'][d]
 const a=[
 ['Oi! Eu sou a '+name+'! Vamos escolher uma roupa?', 'Oi! Hoje eu acordei com vontade de dançar. E você?', 'Olá! Quer ouvir uma história de faz de conta?'],
 ['Estou com o look '+look+'! Quer trocar? Diga o nome de outra roupa.', 'Adorei vestir '+look+'! Que tal escolher um penteado?', 'Com o look '+look+', já posso ir ao baile das nuvens! Vamos brincar?'],
 ['Adoro '+fav+'! Consegue achar essa cor por perto?', 'Minha cor favorita é '+fav+'. Qual cor vamos usar?', 'Se eu pintasse a lua de '+fav+', como ficaria o céu?'],
 ['Que tal dois coques de ursinho?', 'Eu gosto de cachos que pulam quando eu danço!', 'Vamos imaginar um laço feito de arco-íris?'],
 ['Vamos experimentar uma sombra colorida?', 'Gosto de misturar cores como uma pintora!', 'Meu pincel mágico faz estrelinhas no ar!'],
 ['Uma '+pet+' encontrou uma estrela no jardim. Soprou bem devagar e a estrela voltou pro céu! Vamos brincar?', 'Minha '+pet+' sonhou que era uma nuvem. Quando acordou, estava num travesseiro fofinho!', 'Era uma vez uma '+pet+' que plantou uma gotinha de chuva. Nasceu um arco-íris! Quer brincar?'],
 ['Vamos brincar de estátua? Um, dois, três! Parou!', 'Adivinha o que eu sou! Tenho asas coloridas e visito flores. Uma borboleta!', 'Vamos fingir que o chão é uma nuvem? Quer ouvir uma história?'],
 ['Tchau! Boa brincadeira!', 'Até a próxima aventura!', 'Tchauzinho! Até outro dia!'],
 ['Obrigada! Vamos inventar um look?', 'Eu adoro quando a gente cria coisas diferentes!', 'Que carinho! Vamos brincar de desfile?'],
 ['Vamos imitar uma '+pet+'?', 'Minha amiga de faz de conta é uma '+pet+'!', 'Imagine uma '+pet+' com uma coroa dourada!'],
 ['Legal! Diga uma roupa, como sereia ou abelhinha!', 'Oba! Quer ouvir uma história?', 'Então vamos brincar! Diga, brincar!'],
 ['Tudo bem. O que vamos fazer agora?', 'Podemos mudar de ideia. Que tal uma história?', 'Que tal falar de bichinhos?'],
 ['Vamos bater palmas? Uma, duas, três!', 'Eu adoro dançar na ponta dos pés!', 'Imagine uma festa onde as estrelas dançam!'],
 ['Eu sou a boneca '+name+'! Vamos brincar?', 'Meu nome é '+name+'. Eu adoro '+fav+'!', 'Sou a '+name+', do salão de faz de conta!'],
 ['Ainda não entendi. Pode dizer, trocar de roupa, ou, contar uma história.','Vamos falar de cores ou de bichinhos?', 'Experimente dizer, quero o vestido de sereia!']
 ]
 return a[t][v]
}