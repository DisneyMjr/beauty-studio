# Beauty Studio

[Jogar no navegador](https://disneymjr.github.io/beauty-studio/) · [APK de teste](https://github.com/DisneyMjr/beauty-studio/releases/latest)

Atenda seis clientes em 12 fases. Clique ou toque nos círculos, arraste para cima com a cera, massageie as gotas e penteie para baixo. A ferramenta já está selecionada. Cada fase dá 10 moedas por estrela e mais 25 na primeira conclusão. Combine dois pedidos para ganhar duas estrelas ou acerte os três para ganhar três. O modo livre guarda a criação no álbum em seis espaços separados, sem conceder moedas. Ao terminar uma criação livre, volte ao início para retomar o atendimento pausado.

A tela Fases mostra as recompensas automáticas. Com 9 estrelas você ganha um colar, com 18 ganha pérolas, com 27 ganha um pingente e com 36 libera brilhos. Cada cliente tem seu próprio acessório de cabelo. Os itens da loja são opcionais. É possível conquistar todas as estrelas com os itens iniciais.

O progresso fica no dispositivo, separado por navegador e aplicativo. O modo offline web exige uma primeira visita completa com internet. Limpar dados apaga o progresso.

## Desenvolvimento

Node 24. Execute npm install, npm run dev, npm test e npm run build. Para testar o pacote web, com o Google Chrome instalado, execute node smoke.mjs. A arte vetorial interativa é gerada em src/art.ts. O fundo do salão foi criado com geração de imagem. O áudio é sintetizado localmente.

## Android

Com JDK 21 e Android SDK, use npm run android na primeira configuração e depois npm run build e npx cap sync android. O projeto nativo é gerado. Rode ./gradlew assembleDebug bundleRelease na pasta android. O Actions publica o APK debug e mantém o AAB sem assinatura nos artefatos. As chaves de debug dos executores são temporárias.

O APK de desenvolvimento usa o vídeo premiado de teste do Google. Após a fase, um adulto pode confirmar a exibição opcional para receber 20 moedas. A solicitação usa tratamento infantil, classificação G e UMP. O manifesto remove AD_ID. O Gradle separa os identificadores do Google por tipo de build. Debug usa o aplicativo e o bloco de teste. Release usa o app Beauty Studio e o bloco premiado de produção cadastrados na conta AdMob. O pacote de distribuição não deve ser usado para testes de anúncios. Valide consentimento, políticas infantis, app-ads.txt e assinatura antes da distribuição. Não clique em anúncios reais para testar.

## Roupas e voz

Toque em Roupas, escolha o conjunto e confirme em Usar. Cada boneca guarda uma escolha. Os looks concluídos guardam uma cópia da roupa. Para conversar, toque em Falar, peça autorização a um adulto e toque novamente. Diga uma frase por vez, por exemplo “Quero a jardineira”, “Qual sua cor favorita?” ou “Conte uma história”. Toque em Parar para interromper a resposta. Alternar o som revoga a autorização da sessão.

O Chrome usa reconhecimento e síntese de voz do navegador. O Android abre o reconhecedor do sistema e usa TextToSpeech em pt-BR. Pode ser preciso instalar vozes ou usar internet. O serviço de fala do sistema pode processar áudio remotamente. O jogo não salva falas e não envia transcrição à NVIDIA. O serviço beauty-voz recebe quatro números (personagem, tema, roupa, tema anterior). O Worker usa o IP temporariamente para limite de chamadas por instância. A NVIDIA recebe apenas categorias do jogo. O modelo nvidia/nemotron-3-ultra-550b-a55b escolhe entre três estilos de resposta. Só frases locais previamente escritas podem ser faladas. Sem serviço, o jogo escolhe localmente.

O código do Worker está em voice-worker.js. Configure NVIDIA_API_KEY como segredo do Worker na Cloudflare. Não use variáveis VITE para chaves. Para uso público em escala, configure limites globais no provedor, revise consentimento parental, políticas infantis e tratamento de dados dos serviços de voz.

## Ateliê e histórias

Na etapa Sombra ou Batom, toque em Criar. Ajuste o tom, a intensidade e a luz. Usar aplica a escolha e salva as últimas oito cores no aparelho. A prévia não altera o álbum. Para criar sem seguir pedidos, escolha Modo livre.

Experimente "Minha cor favorita é azul", "Você lembra da minha cor?", "Me sugere uma roupa", "Sim", "Me conta uma história", "Barco", "Voar" ou "Me dá uma dica". Cada personagem tem memória temporária própria e perde as preferências ao dizer tchau ou encerrar o jogo. A voz depende do motor do aparelho, com preferência por vozes infantis disponíveis no navegador e ajustes de tom e ritmo. Nenhuma gravação infantil foi usada.

## Salão 3D

Toque no sol e escolha Automático, Pôr do sol, Luz do dia, Neon ou Clássico 2D. A escolha fica salva no aparelho. O [atalho 3D](https://disneymjr.github.io/beauty-studio/?3d) também permite experimentar o salão em máquinas com renderização por software. Sem WebGL 2, o jogo usa o desenho 2D.

Three.js desenha as bonecas e a penteadeira. Phaser mantém os efeitos da interação. O cenário usa geometria procedural, instâncias, materiais físicos e iluminação de ambiente gerada localmente. Os reflexos da bancada são limitados a objetos selecionados. A luz na pele, os feixes, a oclusão, o desfoque e o brilho usam aproximações para tempo real. A qualidade varia conforme o desempenho.

Para testar, troque a iluminação durante uma fase, confira os alvos no rosto, misture uma cor de batom, troque o penteado e abra o guarda-roupa. Recarregue para conferir a persistência e repita no modo clássico.

O modo Automático usa a hora do aparelho para manhã, dia, pôr do sol e noite. O clima visual é adaptado da previsão de Nova Serrana (MG) por [MET Norway](https://www.met.no/en), sob licença [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). O modo envia as coordenadas fixas da cidade ao serviço de previsão. Não consulta o GPS. A atualização normal é feita a cada hora. Quando a última previsão fica antiga ou o serviço está indisponível, a cena segue a hora local.
