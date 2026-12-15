# FF KARAOKE · TV — passagem para a sessão nova

Responder SEMPRE em português (utilizador em Angola). Construir sem programador; ser franco sobre o que NÃO foi testado; testar em Playwright antes de entregar.

## Repositórios (GitHub conta ffkaraoke)
- ffkaraoke/ffk-tv → site da TV (index.html) + Gestor (kubiko/index.html) + android-gestor + android-tv + desktop-pc + .github/workflows. GitHub Pages: https://ffkaraoke.github.io/ffk-tv/
- ffkaraoke/ffk-musicas → lista de músicas (disponiveis.json, m/...)
- ffkaraoke/editorffkaraoke → editor (por enquanto vazio)

## Como construir o index.html da TV
index.html = tpl2.html com o texto __QRLIB__ substituído pelo conteúdo de qrcode.js; depois trocar `ffaustoforteskk.github.io` por `ffkaraoke.github.io`.
O Gestor é kubiko/index.html (mesma troca de endereço).

## Regras de segurança (do utilizador)
- NUNCA pedir credenciais, chaves Backblaze ou dados de cartão. Nunca pôr ffk.keystore/segredos no GitHub (usar Secrets FFK_KEYSTORE_BASE64 e FFK_KEYSTORE_PASSWORD; sem eles os APK usam chave temporária).
- NUNCA importar JSON na raiz do Firebase (já apagou a BD assim). Regras só em Realtime Database → Regras.
- Firebase RTDB: https://pedidosdemusicas-5bbe6-default-rtdb.europe-west1.firebasedatabase.app
- Dono: ffkaraokee@gmail.com (dois "e"); regras de transição aceitam também ffaustofortes@gmail.com.
- Sempre que alterar apps, enviar também os QR (fazer com python qrcode).

## Estado
TV, música de fundo, Gestor e pacotes (2 h = 10 000 Kz, 4 h = 15 000 Kz) já publicados e a abrir.
Pendente: criar APK da TV / Gestor e Setup PC (Actions), Backblaze (bucket Público), QR novos, regras de transição no Firebase.

## Pedido para esta sessão
Publicar tudo directamente nos repositórios ffkaraoke (commit + push), ligar Pages se possível, e actualizar sempre que o utilizador pedir alterações, sem ele ter de carregar ficheiros à mão.
