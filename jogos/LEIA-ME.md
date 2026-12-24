# FF JOGOS

- `index.html`: ecrã da TV. `telefone.html`: câmara ou comando (abre pelo QR ou pelo código de 6 letras).
- `detetor.js`: reconhece até 6 pessoas, dentro do telefone. `motor.js`: pontuação, saltos e agachamentos.
- `jogos.js` e `jogos2.js`: os 26 jogos e as 5 categorias. Para criar outro: juntar uma entrada em `J`, o nome em `cats` e a explicação em `passos.js`.
- `fatos.js`: os 15 corpos sorteados e o apresentador FF. `voz/`: frases gravadas do FF (`lista.json` diz qual é qual).
- `cenarios.js`: cenários e bonecos. `som.js`: batida, efeitos e voz. `musicas.js`: lê `../fundo/lista.json` e a lista do ffk-musicas.
- `lib/`: bibliotecas e modelo guardados aqui, para não depender de outros sites.

A ligação TV-telefone usa o servidor público gratuito do PeerJS só para os dois se encontrarem.
A câmara precisa de https (o GitHub Pages já tem) ou localhost.
