/* FF JOGOS · o que o apresentador FF explica antes de cada jogo: [frase, movimento do boneco] */
(function (G) {
  'use strict';
  G.Passos = {
    danca: [['Quando a música começar, dancem à vontade.', 'danca'], ['Sigam a batida e usem os braços e as pernas.', 'danca2'], ['Variem os passos. Ganha a melhor dança!', 'danca3']],
    solo: [['Eu digo o nome e o palco é só dessa pessoa.', 'danca'], ['Os outros ficam quietos a ver.', 'parado'], ['Mostrem o vosso melhor até o tempo acabar.', 'danca3']],
    espelho: [['No meio do ecrã aparece uma pose.', 'parado'], ['Ponham os braços exactamente iguais.', { pose: [90, 180, 90, 0] }], ['Aguentem a pose até a barra acabar.', { pose: [90, 180, 90, 0] }]],
    estatua: [['Enquanto houver música, dancem sem parar.', 'danca'], ['Quando a música parar, fiquem como uma estátua.', { pose: [135, 135, 45, 45] }], ['Quem se mexer perde vinte pontos.', { pose: [135, 135, 45, 45] }]],
    pedras: [['As pedras vêm a rolar na vossa direcção.', 'parado'], ['Saltem quando a pedra chegar aos pés.', 'salta'], ['Se vier um tronco, baixem-se depressa.', 'agacha']],
    buraco: [['Cada salto faz entrar ou sair do buraco.', 'salta'], ['Quando eu disser dentro, saltem para dentro. Fora, saltem para fora.', 'salta'], ['Se eu repetir a mesma ordem, não saltem!', 'parado']],
    anoes: [['Quando eu disser anão, agachem-se.', 'agacha'], ['Quando eu disser gigante, fiquem de pé com os braços no ar.', 'cima'], ['Cuidado, eu gosto de repetir para enganar!', 'parado']],
    semaforo: [['Com o sinal verde, corram no lugar.', 'corre'], ['Com o sinal vermelho, parem logo.', 'parado'], ['Quem se mexer no vermelho perde vinte pontos.', 'parado']],
    chefe: [['Se eu disser: o FF manda, façam o que eu pedir.', 'cima'], ['Pode ser levantar um braço, agachar ou saltar.', 'esq'], ['Se eu não disser o FF manda, não se mexam!', 'parado']],
    bolas: [['Vão cair bolas do céu.', 'parado'], ['Batam nelas com as mãos, a cabeça ou os pés.', 'cima'], ['A estrela vale trinta pontos. Fujam das pedras.', 'foge']],
    fruta: [['Vai chover fruta.', 'parado'], ['Apanhem a fruta com as mãos.', 'cima'], ['Não toquem nas bombas!', 'foge']],
    chuva: [['Vão cair pedras em cima de vocês.', 'parado'], ['Desviem o corpo para um lado e para o outro.', 'foge'], ['Cada segundo sem levar com uma pedra vale pontos.', 'foge']],
    mosquitos: [['Há mosquitos a voar à vossa volta.', 'parado'], ['Dêem uma palmada rápida em cima do mosquito.', 'palmas'], ['Devagar não vale. Tem de ser depressa!', 'palmas']],
    baliza: [['Vocês são os guarda-redes.', 'parado'], ['O círculo amarelo mostra para onde vai a bola.', 'esq'], ['Ponham lá a mão ou o pé antes da bola chegar.', 'dir']],
    contas: [['Eu leio a conta e mostro três respostas.', 'parado'], ['Braço esquerdo, braço direito ou os dois braços no ar.', 'roda'], ['Segurem o braço um segundo. Quem responde primeiro ganha mais.', 'esq']],
    tabuada: [['Eu digo uma conta de vezes.', 'parado'], ['Escolham a resposta com o braço esquerdo, o direito ou os dois.', 'roda'], ['Segurem o braço um segundo. Quem responde primeiro ganha mais.', 'dir']],
    maior: [['Aparecem dois números ou duas contas.', 'parado'], ['Levantem o braço do lado do maior.', 'esq'], ['Pensem depressa, mas não se enganem!', 'dir']],
    verdade: [['Eu mostro uma conta já resolvida.', 'parado'], ['Se estiver certa, levantem o braço esquerdo.', 'esq'], ['Se for mentira, levantem o braço direito.', 'dir']],
    sequencia: [['Aparece uma fila de números.', 'parado'], ['Descubram qual é o número que vem a seguir.', 'parado'], ['Respondam com o braço esquerdo, o direito ou os dois.', 'roda']],
    bomba: [['Uma pessoa fica com a bomba e eu faço-lhe uma conta.', 'parado'], ['Se acertar com os braços, a bomba passa para outro.', 'roda'], ['Se errar, fica com ela. A bomba pode rebentar a qualquer momento!', 'foge']],
    corrida: [['Corram no lugar, sem sair do sítio.', 'corre'], ['Levantem bem os joelhos.', 'corre'], ['O primeiro a chegar à meta ganha mais trinta pontos.', 'corre']],
    saltos: [['Têm trinta segundos.', 'parado'], ['Saltem com os dois pés ao mesmo tempo.', 'salta'], ['Ganha quem der mais saltos.', 'salta']],
    agacha: [['Têm trinta segundos.', 'parado'], ['Agachem bem e voltem a ficar de pé.', 'agacha'], ['Ganha quem fizer mais agachamentos.', 'agacha']],
    pecoxinho: [['Levantem um pé do chão.', 'perna'], ['Aguentem o equilíbrio o mais que puderem.', 'perna'], ['Quem puser o pé no chão perde dez pontos.', 'parado']],
    corda: [['A corda gigante vai rodar.', 'parado'], ['Saltem quando ela bater no chão.', 'salta'], ['Atenção, ela roda cada vez mais depressa!', 'salta']],
    puxa: [['São duas equipas: a rosa e a azul.', 'parado'], ['Mexam os braços com toda a força para puxar a corda.', 'danca2'], ['Ganha a equipa que levar a estrela para o seu lado.', 'danca3']]
  };
  /* corpo que faz o movimento pedido (explicações e demonstração): 15 pontos, em tamanhos de tronco, pés em y=1.4 */
  G.Mimo = function (tok, t, h, op) {
    op = op || {}; if (h == null) h = 1; var A = [8, 8, 8, 8], cx = 0, desce = 0, sobe = 0, pe = [0, 0], q, l, f, sn, k, g = Math.PI / 180;
    if (tok === 'roda') tok = ['esq', 'dir', 'cima'][Math.floor(t / 1.1) % 3];
    if (tok && tok.pose) A = tok.pose; else if (tok === 'esq') A = [165, 175, 8, 8]; else if (tok === 'dir') A = [8, 8, 165, 175]; else if (tok === 'cima') A = [165, 175, 165, 175];
    else if (tok === 'agacha') desce = op.seguro ? .85 : .85 * Math.min(1, Math.max(0, Math.sin(t * 3.6) * 1.8 + .5)); else if (tok === 'salta') { f = t % 1.1; if (f < .5) sobe = Math.sin(f / .5 * Math.PI) * .75; A = [30, 40, 30, 40]; }
    else if (tok === 'corre') { sn = Math.sin(t * 11); pe = [Math.max(0, sn) * .75, Math.max(0, -sn) * .75]; A = [50 * sn, 60 + 60 * sn, -50 * sn, 60 - 60 * sn]; }
    else if (tok === 'perna') { pe = [0, .75]; A = [90, 95 + 6 * Math.sin(t * 5), 90, 95 - 6 * Math.sin(t * 5)]; } else if (tok === 'palmas') { sn = Math.sin(t * 13); A = [100 + 50 * sn, 150 + 60 * sn, 100 - 50 * sn, 150 - 60 * sn]; } else if (tok === 'foge') cx = Math.sin(t * 2.6) * .6;
    else if (/^danca/.test(tok)) { var v = tok === 'danca2' ? 1 : tok === 'danca3' ? 2 : Math.floor(t / 2 + (op.i || 0)) % 4, p = op.per || .92, b = [15, 100, 140, 60][v]; sn = Math.sin(t / p * 6.283 + (op.i || 0)); A = [b * h + 62 * sn * h, b * h * 1.25 + 75 * sn * h, b * h - 62 * sn * h, b * h * 1.25 - 75 * sn * h]; pe = [Math.max(0, sn) * .5 * h, Math.max(0, -sn) * .5 * h]; cx = sn * .16 * h; desce = Math.abs(sn) * .12 * h; }
    if (op.salto != null) sobe = Math.sin(op.salto * Math.PI) * .75;
    k = [[0, -1.72], [-.12, -1.75], [.12, -1.75], [-.33, -1.3], [.33, -1.3], 0, 0, 0, 0, [-.2, -.3], [.2, -.3], [-.22, .55], [.22, .55], [-.24, 1.4], [.24, 1.4]].map(function (z) { return z ? z.slice() : z; });
    for (q = 0; q < 2; q++) { l = q ? 1 : -1; k[5 + q] = [k[3 + q][0] + l * Math.sin(A[q * 2] * g) * .5, k[3 + q][1] + Math.cos(A[q * 2] * g) * .5]; k[7 + q] = [k[5 + q][0] + l * Math.sin(A[q * 2 + 1] * g) * .5, k[5 + q][1] + Math.cos(A[q * 2 + 1] * g) * .5]; k[11 + q][1] -= pe[q] * .65; k[11 + q][0] += l * pe[q] * .25; k[13 + q][1] -= pe[q]; }
    return k.map(function (z, i) { return [z[0] + (tok === 'foge' ? cx : i < 11 ? cx : 0) + (desce > .4 && (i === 11 || i === 12) ? (i === 11 ? -.3 : .3) : 0), z[1] - sobe + (i < 11 ? desce : i < 13 ? desce * .4 : 0)]; });
  };
})(typeof window !== 'undefined' ? window : globalThis);
