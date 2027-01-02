# FF JOGOS

- `index.html`: ecrã da TV. `telefone.html`: câmara ou comando (abre pelo QR ou pelo código de 6 letras).
- `detetor.js`: reconhece até 6 pessoas, dentro do telefone. `motor.js`: pontuação, saltos e agachamentos.
- `jogos.js` e `jogos2.js`: os 26 jogos e as 5 categorias. Para criar outro: juntar uma entrada em `J`, o nome em `cats` e a explicação em `passos.js`.
- `fatos.js`: os 21 corpos sorteados (com o Pálankis, a Rainha Njinga, a Zungueira, a Galinha-do-mato, o General e o Herói do 4 de Fevereiro) e o apresentador FF. `voz/`: frases gravadas do FF (`lista.json` diz qual é qual).
- `cenarios.js`: cenários e bonecos. `som.js`: batida, efeitos e voz. `musicas.js`: lê `../fundo/lista.json` e a lista do ffk-musicas.
- `lib/`: bibliotecas e modelo guardados aqui, para não depender de outros sites.

Ligação TV-telefone: primeiro directa (PeerJS). Se não abrir em 4 s, por `relevo.js`, através de `/canais/` na base Firebase
(precisa das regras `canais` publicadas). As mensagens apagam-se ao serem lidas.
A câmara precisa de https (o GitHub Pages já tem) ou localhost.

- `corpos/` e `corpos.js`: os 15 corpos feitos com imagens, cortados em partes. `corpos.json` guarda as articulações (quadrículas de 64 px).
- `apresentador/` e `apresentador.js`: o FF animado, recortado de um vídeo em fundo verde com quatro FF (boca, olhos, braço, pernas), e as regras que escolhem o gesto pelo texto que ele diz. `corpo.webp` é a base; `cara.webp` tem 11 bocas e 6 pares de olhos; `braco.webp` os movimentos do braço livre; `andaE.webp` e `andaD.webp` um passo completo (30 quadros) para a esquerda e para a direita, com três bocas; `ff.json` diz onde está cada recorte. `aponta.webp` é a imagem fixa usada no telefone.

## Preparação (um só telefone)

Só o ADM lê o QR; um segundo telefone é avisado de que já há um. No telefone está tudo num só ecrã: quantos jogam, jogos de cada modalidade (`plano` e `quais`), rosto e nome, registo do corpo, e música e opções fechadas em baixo; o botão grande (`seguinte`) faz sempre o que falta. Com o telefone ligado a TV nunca abre o menu dos jogos (`menu` em `tv.js`); as provas são sorteadas em `sorteia`, pelo plano do ADM, alternando as modalidades. O telefone segue quatro passos (`vai` em `telefone.html`) e a TV acompanha na fase `montar` (`monta` e `pintaMontar` em `tv.js`): `num` quantos jogam, `foto` selfie e nome de cada um, `camara` telefone deitado, `contar` botão "Contagem de registo". O FF conta 3, 2, 1, 0, chama um de cada vez (`comecaRegisto`) e abre o jogo. Todas as contagens para começar são 3, 2, 1, 0 (`entraFoco`). Antes de o telefone ligar, o FF explica tudo na página do QR (`GUIA`).

## Abertura

`lugares.js` tem seis lugares de Angola e as três chegadas do FF (paraquedas, candongueiro, carro de mão). A abertura começa sozinha quando acaba o registo dos corpos: lugar, chegada, apresentação do FF, concorrentes e primeira prova. Também há o botão "Apresentação do FF".

A boca do FF é escolhida em `Som.boca`, pela letra que está a ser dita e pelo volume da voz.

Cada lugar tem em `i` a lista de factos `[frase, título]` (mais de 30 segundos de voz por lugar). Frases novas têm de ser gravadas em `voz/`. O FF muda de lado de dois em dois factos, a andar.

## Entre provas

`mostraTabela` em `tv.js` (fase `tabela`): tabela de pontos, "Mantenham-se nos vossos lugares…", logotipo a crescer do centro e nome do próximo jogo. Andar de lado: `anda0..3.webp` (tronco) e `pernas.webp` (perna articulada); risos: `ri*.webp` e `gargalhada.webp`.

Símbolo do FF JOGOS: pasta `marca/` (logotipo da mão com o microfone, ícones e `app.webmanifest`).

Fotografias: `fotos.js` (ligações ao Wikimedia Commons, com autor e licença) e a lista em `fotos.html`. Quem passa no cenário: `passam.js`. Chegadas: `Lugares.chegada` (o veículo deixa o FF no sítio dele e sai do ecrã; canoa nos lugares com mar). Mudança de cenário: `mudaCena` e `pintaLogo` em `tv.js`.

O FF dança com `Apresentador.danca` (a imagem é cortada em tiras inclinadas). Durante a história dos lugares a fotografia aparece numa tela à parte (`telaFoto`), sem tapar o cenário, e quem passa tem o tamanho do FF.

Página de abertura: `quebra.js` (tripé, microfone e quebra-cabeças que vira cenário), chamado por `pintaEntrada` em `tv.js`.

## Músicas próprias

Estão em `musica/`. `Musicas.abertura` toca em ciclo na página do QR, baixa enquanto o FF fala e apaga-se (`Som.some`) quando o ADM liga. `Musicas.contas` toca nos jogos de Matemática, a não ser que o ADM escolha música ou playlist (`E.minha`). Os outros jogos usam `Musicas.roda` (`ff1` a `ff5`), uma por jogo, à vez (`rodaMus` em `tv.js`); a apresentação do lugar também leva uma da roda. Todas estão a -15 LUFS. A da abertura e a da Matemática são, por agora, o mesmo ficheiro, `oooiee.mp3`; para pôr outra na Matemática, basta juntar o ficheiro e mudar `CONTAS` em `musicas.js`.

## Voz

Todas as falas do FF são recortes das gravações enviadas pelo dono (voz «Carlos»): ficheiros `f*.mp3` e `g*.mp3` em `voz/`. Os ficheiros só com números são do Pálankis. `lista.json` liga cada frase (sem acentos) ao ficheiro e à duração. Uma frase sem gravação passa calada, só com a legenda (`S.partes` em `som.js`); os nomes das pessoas são ditos pela gravação delas ou pela voz do aparelho. Ainda sem gravação: números e contas, explicações de Força e corrida, Verdade ou mentira, O que vem a seguir, e os avisos de posição (afaste-se, aproxime-se, um passo para…). Na apresentação dos concorrentes o FF só se ri (`risos/`).

`risos/` tem 14 risadas curtas (`Som.risada`): ouvem-se nas quedas do puzzle, na dança dos concorrentes, quando o FF se ri e, às vezes, quando alguém perde pontos.


## Pálankis

Quem apresenta a zona turística é o super-herói Pálankis (`palankis.js`, imagens em `palankis/`). O FF chega e chama-o; passa o filme (da Floresta do Maiombe, onde ele mora, até ao FF, com a música `musica/palankis.mp3` em karaoke e o salvamento dos animais), que anda ao tempo da música (`Som.tempo`). O FF sai, o Pálankis explica o lugar, despede-se e voa; o FF volta para chamar os concorrentes. "Saltar o filme" passa só o filme. O logotipo fica escondido em toda esta parte. A letra e os tempos estão em `LETRA`, as cenas em `CENAS`.

## Explicação na página de abertura

Enquanto o FF diz as frases de `GUIA` (`tv.js`), três personagens sorteadas mostram na tela o que ele está a dizer (`exemplo.js`): jogar em frente à TV, o telefone principal, ler o código QR, escolher pessoas e jogos, foto e nome, telefone deitado, contagem de registo. `MIN` é a duração mínima de cada passo. Antes e depois passa o logotipo e volta o quebra-cabeças.

## Telefone do ADM e passagem entre provas

- Ao guardar a última selfie e ao carregar em «Começar os jogos» o telefone passa a ecrã inteiro na horizontal (`deitar`). Onde o navegador não deixa virar (iPhone), vira-se só o que está escrito (classes `roda` e `rodb`).
- Na selfie escolhe-se a personagem (`txPers`, miniaturas em `corpos/mini/`); na TV é o comando `fato`. Uma personagem com dono não se repete.
- O telefone já não tem música nem tipo de boneco: tocam as músicas do FF e joga-se sempre com as personagens.
- Entre provas a tabela fica `ENTRE` segundos (5) e a seguinte abre sozinha. Quem falta na imagem não trava o jogo: 12 s de espera na primeira prova, 2 s nas outras.
- «Sair» (telefone e TV, com segundo toque para confirmar) apaga selfies, nomes e pontos, larga o telefone e volta à página de abertura: `sair` em `tv.js`, `saiu` em `telefone.html`.

## Estórias do Pálankis

`estorias.html` é o cantinho das estórias (botão no canto da página de abertura, no menu da TV sem telefone e no telefone). São seis, com «Ver» e «Ler». Cada `estorias/<id>.mp3` já traz vozes (feitas por computador), música e sons (sintetizados); `estorias-dados.js` tem o texto e os tempos das falas e `estorias.js` desenha as cenas a seguir o tempo do áudio.

As poses do Pálankis (p), do Caçador Sombra (v), dos capangas (c) e as caras do caçador (f) estão em `elenco/` e desenham-se com `Elenco.pinta` (`elenco.js`). O filme da zona turística, a aterragem (`Palankis.chega`) e a despedida (`Palankis.parte`) usam as mesmas poses.

## A entrada do Pálankis
Quando o FF o chama, `entrada.js` mostra a entrada (14,6 s) antes do filme: o imbondeiro abre-se, planos das pernas, braço, capa, peito e rosto com zoom, e corpo inteiro com o nome. Imagens em `entrada/`, som em `musica/entrada.mp3` (é ele que marca o tempo). «Saltar a entrada» passa ao filme.

Cada estória abre com `estorias-abre.js`: a entrada do Pálankis no Morro do Môco com a música dele (`estorias/abre.mp3`, 12,6 s) e o resumo do capítulo anterior (`estorias/r_<id>.mp3`; na primeira é «Como tudo começou»). «Saltar a entrada» e «Saltar o resumo» passam à frente.

Série «O Guardião do Rio Kwanza» (5 capítulos): `kwanza-gente.js` (personagens desenhadas: Kito, Bia, Zola, Vítor Malanga, guardas, Mama Nzinga e cria), `kwanza-cena.js` (cenários, bichos e efeitos) e um ficheiro por capítulo (`kwanza1.js`), com som em `estorias/kw1.mp3` e resumo em `estorias/r_kw1.mp3`.

A estória 1 («A floresta chama») foi refeita em `estoria1.js`, com os cenários de `kwanza-cena.js`.

Ao publicar: subir `?v=N` em todos os html/js, o `V=` do primeiro script de index/telefone/estorias e o número em `versao.txt` (todos iguais). As páginas antigas guardadas no aparelho recarregam sozinhas.

Série «O Nelo e a Flor Dourada» (5 capítulos, Luanda): cenas em `escola.js`, cenários em `escola-cena.js`, personagens em `kwanza-gente.js`, som em `estorias/me1..5.mp3` e `estorias/r_me1..5.mp3`.

## Página das estórias
- `estorias.html` mostra só os títulos (`SR`); cada título abre os capítulos (`#s-gn`, `#s-gk`, `#s-gr`).

## Estórias 2 a 6 redesenhadas (v42)
- `angola-cena.js` (`AC`): aldeia, savana, Serra da Leba, Kalandula, Namibe, animais (macaco, pangolim, tartaruga, boi, girafa), Kianda, Fumacão, Tronco-Frio, tambor, marimba, lusona, jaula, jipe.
- `estorias26.js`: as cenas das cinco estórias; substitui as antigas de `estorias.js`.
- `estorias.html`: `ritmo()` baixa a resolução do desenho (até 800 px) se o aparelho for lento.

## Kianda, a Princesa do Mar (v44)
- `mar-cena.js` (`MC`): mar (dia, tarde, temporal, noite), recife, mangal, Mussulo, praia, barcos, convés, mercado, aquário, golfinho, baleia, pinguim, urso polar, raia, peixe dourado, escama, e `agua()` (a pessoa a virar água).
- `kianda.js`: os quatro capítulos (`ki1`..`ki4`, `serie: 'kianda'`), com textos e tempos dentro de `DADOS`. Sons em `estorias/ki*.mp3` e `estorias/r_ki*.mp3`.

## Registo por número e comandos com o corpo (v45)
- `telefone.html`: passo `quem` (escolher o número do concorrente; os já registados saem dos números) e passo `foto` (foto, nome, personagem, «Próximo»). Botão «Virar a câmara» também com a câmara deitada.
- `gestos.js`: reconhece 3 saltos, 3 palmas por cima da cabeça, mãos na cabeça e braços no ar. `tv.js` (`regras`, `passoGestos`) diz o que cada gesto faz em cada altura; manda o concorrente 1. Liga-se e desliga-se no telefone, em Mais opções.

## Entrada do Pálankis nas estórias (v46)
A entrada (`abre.mp3`) só passa no capítulo 1 de cada estória. Os outros capítulos começam no resumo, que mostra o número e o título do capítulo.

## FF FIGHT (até 6 telemóveis)
Plataforma à parte: `fight.html` na TV e `fight-telefone.html` em cada telemóvel. O primeiro a entrar é o ADM.
- `fight-base.js`: ligação, sala, regras, pódio, robôs que completam a mesa, desenho comum. Cada jogo faz `Fight.jogos.push({k, t, sub, min, mesa, joga})`.
- `fight-tabuleiro.js` (dado, boxe, esquiva bombas, perguntas, castigos), `fight-bidom.js`, `fight-stop.js`, `fight-garrafinha.js`.
- `fight-dados.js`: perguntas (a primeira resposta é a certa), castigos, sortes, listas do STOP e a correcção. `fight-palavras.js`: listas grandes, só para corrigir. Letras ao calhas, palavra de outra categoria e país que não existe valem 0; palavra desconhecida fica em dúvida. Só o ADM confirma os erros e as dúvidas, no telemóvel dele (2 minutos; o que ele não marcar como certo vale 0). Cada decisão aparece logo na TV e nos telemóveis dos outros. O STOP tem nove colunas. Uma palavra certa vale 10; se vários escreverem a mesma, dividem os 10 (2 → 5, 3 → 3, 4 ou 5 → 2, 6 → 1).

## Página de entrada
`index.html` é a entrada: Jogos das Câmaras (`camaras.html`, antes `index.html`), Jogos FF FIGHT (`fight.html`) e Estórias do Pálankis (`estorias.html`). Todas voltam a ela.
- Aplicação do concorrente: `android-fight/` (janela que mostra `fight-telefone.html`, com câmara e botão de virar). O GitHub monta o APK em `.github/workflows/apk-fight.yml` e publica-o em Releases, `fight-apk`. Só é preciso montar de novo se mudar `android-fight/`; o jogo actualiza-se pela página. `fight-app.html` ensina a instalar (Android e iPhone).

## TV Directo
`directo.html` na TV, `directo-telefone.html` no telemóvel (aplicação em `android-directo/`, APK em Releases `directo-apk`, instalação em `directo-app.html`).
- Dois telemóveis (jornalista e entrevistado, ou dois jornalistas, em que o segundo ocupa o lugar da direita: tela dividida, manda o jornalista) ou um só a filmar os dois. Vídeo por WebRTC, já com os efeitos feitos no telemóvel. `directo-grava.js`: botão Gravar. No telemóvel grava a imagem dele; no computador (`directo-tv.js`, `gravar()`) grava a emissão inteira. Fica tudo no aparelho, até 30 minutos por vídeo; a aplicação Android guarda pela ponte `AppFF.guarda*` (versão 1.1).
- O código do programa fica guardado no computador (`localStorage ffprograma`), por isso o link `directo-telefone.html?c=CODIGO` é sempre o mesmo e serve para entrar em directo da rua; o telemóvel lembra-se do último programa. «Mudar o link» cria outro código.
- `directo-efeitos.js`: caras, caricaturas (WebGL), máscaras e roupas (`corpos/`). `directo-voz.js`: vozes. `directo-temas.js`: notícias inventadas, com perguntas e ideias.
- `directo-tv.js`: lugares j/e, legendas, som só de quem fala, e segunda tela para o público (outra janela do mesmo computador, `?janela=1`, ou outra TV, `?tela=CODIGO`).

## Programa para PC (Windows)
`pc-windows/` é uma janela Electron que mostra o site (`index.html`; com `--directo`, a TV Directo) e põe a segunda tela no outro ecrã em ecrã inteiro. `.github/workflows/setup-jogos.yml` monta o instalador, instala-o, abre-o e só depois o publica em Releases, `jogos-pc`. Os jogos actualizam-se pelo site; só é preciso montar de novo se mudar `pc-windows/` (subir a versão em `package.json`). `instalar-pc.html` ensina a instalar. O programa não está assinado, por isso o Windows avisa.

## Botão Actualizar
`actualiza.js` compara a versão da página com `versao.txt` (de 3 em 3 minutos e quando se carrega) e a do programa instalado com `programas.json` (`pc` = versão em `pc-windows/package.json`; `directo` e `fight` = `versionCode` dos APK). Ao publicar um programa novo, subir o número em `programas.json` só depois de a Release estar pronta; a partir daí os APK têm de ter `AppFF.versao()`.

## Lanterna
`lanterna.js` acende a luz da câmara de trás (`applyConstraints({advanced:[{torch}]})`). Usada em `directo-telefone` e `telefone.html`. Apaga-se sozinha ao virar a câmara ou mudar de lente.
