# Digital Portal — integração em revisão

O arquivo original aprovado (1672 × 941, PNG) precisa estar em public/assets/alan-digital-portal.png. SHA-256: 96aa93652ae75980229a9b3909d80f41cb283562a7e3066ebdb7fc1e007b809c. Não regenerar a imagem. O upload remoto do binário não pôde ser realizado nesta sessão; instalar o asset antes de publicar.

Esta branch substitui apenas AlanHero, preservando o hero anterior, a navegação, os contatos e todas as seções inferiores. Desktop: imagem original com recorte apenas da navegação já presente na arte, botões semânticos nas posições correspondentes, SVG animado sobre o portal. Mobile: composição adaptada para leitura, portal recortado e textos reais. Caso a imagem falhe, há fallback sem o Tribal.

Validação antes de merge: npm run test, npm run build e revisão em navegador desktop/mobile. Confirmar carregamento do PNG, alinhamento das áreas de clique, foco, pausa/reduced-motion e ausência de sobreposição com a nav. Não publicado.

## Revisão 2

A qualidade gráfica acompanha o Alan Glass Engine (Eco desativa as sobreposições), o recorte mobile exclui a barra de navegação desenhada, e a corrente de energia reage ao scroll. A CI bloqueia o merge sem o PNG original com SHA-256 esperado. Adicione o arquivo exato em public/assets/alan-digital-portal.png e repita os testes. Não usar imagem substituta.
