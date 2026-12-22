# Validação visual e funcional · Volcato

Página inicial em 22 de dezembro de 2026. Testes locais sobre a revisão 46c591f com as alterações da refatoração, sem publicação. Ambiente Linux, Chrome 158.0.8127.107, Playwright, fuso America/Sao_Paulo, Inter local, tema escuro e WebGL 2 por software via SwiftShader.

## Antes e depois

| Tela | Antes | Depois |
| --- | --- | --- |
| Computador, 1440 × 900 | [Abertura anterior](qa/antes.webp) | [Nova abertura](qa/desktop.webp) |
| Celular, 390 × 844 | [Abertura anterior](qa/antes-celular.webp) | [Nova abertura](qa/celular.webp) |
| Tablet, 768 × 1024 | — | [Nova abertura](qa/tablet.webp) |

A [prévia em vídeo](qa/percurso.mp4) mostra 17,7 segundos de rolagem programada no Chrome. Os 354 quadros foram capturados com o relógio controlado e codificados a 20 quadros por segundo. A prévia não mede o desempenho em tempo real. As capturas anteriores foram reduzidas para comparação. [Percurso pelos capítulos](qa/percurso.webp) e [amostras da rolagem](qa/rolagem.webp) mostram a experiência no navegador. As amostras estão em ordem de leitura, com uma vista extra da transição entre 0% e 25%.

## Verificações executadas

| Verificação | Resultado observado |
| --- | --- |
| Conteúdo | Os três pontos sobre avaliação, os cinco diferenciais e os três perfis permanecem no HTML. Todas as etiquetas de SEO e âncoras anteriores foram preservadas. Sem identificadores duplicados nem destinos internos ausentes. |
| Navegação | O menu indica a seção atual. Toque abre o [menu móvel](qa/menu.webp). A tecla Esc fecha o menu e restaura o foco. O link da abertura leva à [avaliação](qa/avaliacao.webp). |
| Diferenciais | Os cinco itens abriram com Enter, um por vez. O [enquadramento muda com o item](qa/metodo-teclado.webp). O conteúdo também abre com JavaScript desativado. |
| Rolagem | A [linha de luz](qa/transicao.webp) separa as duas representações da área. A câmera aproxima a vista das quadras e do lote e chega aos prédios. Foram amostrados 0%, 25%, 50%, 75% e 100% do deslocamento. |
| Celular | Textos e cenas reordenados em coluna. Foram conferidas [quadras](qa/celular-quadras.webp), [diferenciais](qa/celular-metodo.webp), [perfis](qa/celular-perfis.webp) e [contato](qa/celular-contato.webp). |
| Layout | Sem rolagem horizontal da página ou corte de textos e ações nos tamanhos testados entre 320 e 2560 px. Incluída simulação de 200% com 720 × 450 CSS px e DPR 2. |
| Marca e abertura | Mapa com marcador em verde e nome em Outfit 700 no cabeçalho e no rodapé. A página não inclui controle de som nem carrega arquivos de áudio. |
| WebGL e movimento | [Vistas estáticas](qa/sem-webgl.webp) com WebGL desabilitado e na perda de contexto. A cena voltou após restauração. A preferência de movimento reduzido desativou as animações e pôde ser alterada com a página aberta. |
| Contato e conversões | Os dois links de WhatsApp apontam para 5551999813592, com a mensagem original. Telefone, CRECI 12202 e estado preservados. Conferidos os identificadores dos eventos de visualização e de clique no dataLayer. Os serviços externos foram interceptados nos testes. |
| Integridade | Verificação de sintaxe com Node nos cinco scripts, git diff --check e navegação sem exceções de página, erros WebGL ou respostas HTTP locais de erro. |

## Animação e desempenho

Abertura e diferenciais foram medidos com a página parada. O teste contou desenhos do respectivo canvas por cerca de 2,2 segundos, comparou imagens antes e depois da pausa e confirmou novos desenhos após retomar.

| Tela | Abertura | Maquete nos diferenciais | Alterações durante a pausa |
| --- | --- | --- | --- |
| 1440 × 900 | 27,7 quadros/s | 15,5 quadros/s | Nenhum quadro novo ou pixel alterado acima do limiar |
| 390 × 844 | 19,9 quadros/s | 19,9 quadros/s | Nenhum quadro novo ou pixel alterado acima do limiar |

O limiar de comparação foi uma soma de diferenças absolutas dos canais RGB superior a 12 por pixel. Uma sequência separada de 65 chamadas de requestAnimationFrame, avançando 22 px por quadro, registrou 27,2 quadros/s em 1440 × 900. Os resultados variam com a carga da máquina. O custo do 3D em repouso ainda é perceptível no computador com renderização por software.

## Ajustes verificados

1. Afastados o título e a maquete e reduzida a altura da malha no fundo. Corrigida a sobreposição entre a arte inicial e a cena durante a rolagem.
2. Melhorado o contraste nos pontos em que a câmera muda de lado. O contorno de foco do acordeão envolve também a explicação aberta.
3. A malha de pontos fica atrás da base da maquete. O shader usa identificadores de material constantes por face para evitar riscos em movimento. A geometria sob o asfalto perdeu as faces ocultas. O renderizador limita a resolução durante a rolagem.
4. O controle de pausa fica no cabeçalho no celular para evitar sobreposição com o conteúdo. A alternância entre movimento normal e reduzido foi testada com a página aberta.

## Entrega estática

A configuração e o binário do Nginx extraídos da imagem indicada no Dockerfile serviram os 24 arquivos esperados em um teste local. A verificação de saúde, os tipos MIME de módulos JavaScript, as respostas 404 e a navegação com e sem movimento passaram. O daemon Docker não estava acessível para montar e executar o contêiner.

## Limites da verificação

Celular e tablet foram emulados. Não houve teste em aparelhos físicos, Safari ou Firefox. O teste não enviou mensagem nem validou recebimento pelo Google Ads. A maquete é ilustrativa e não representa um imóvel cadastrado.

Para reproduzir o percurso, servir a raiz do projeto por HTTP e abrir a página inicial. A abertura direta como arquivo local pode impedir que o navegador importe os módulos da cena.
