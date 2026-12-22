# Validação visual e funcional · Volcato

Página inicial em 22 de dezembro de 2026. Testes locais sobre a revisão 7a66920 com as alterações da refatoração, sem publicação. Ambiente Linux, Chrome 158.0.8127.107, Playwright, fuso America/Sao_Paulo, Inter local, tema escuro e WebGL 2 por software via SwiftShader.

## Antes e depois

| Tela | Antes | Depois |
| --- | --- | --- |
| Computador, 1440 × 900 | [Abertura anterior](qa/antes.webp) | [Nova abertura](qa/desktop.webp) |
| Celular, 390 × 844 | [Abertura anterior](qa/antes-celular.webp) | [Nova abertura](qa/celular.webp) |
| Tablet, 768 × 1024 | — | [Nova abertura](qa/tablet.webp) |

As capturas anteriores foram reduzidas para comparação. [Percurso pelos capítulos](qa/percurso.webp) e [amostras da rolagem](qa/rolagem.webp) mostram a experiência no navegador. As amostras estão em ordem de leitura, com uma vista extra da transição entre 0% e 25%.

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
| Integridade | Verificação de sintaxe com Node nos três scripts, git diff --check e navegação sem exceções de página, erros WebGL ou respostas HTTP locais de erro. |

## Correções e desempenho

1. Afastados o título e a maquete e reduzida a altura da malha no fundo. Corrigida a sobreposição entre a arte inicial e a cena durante a rolagem.
2. Melhorado o contraste nos pontos em que a câmera muda de lado. O contorno de foco do acordeão envolve também a explicação aberta.
3. O desenho 3D ficou restrito à área visível da cena. O renderizador reduz a resolução durante quadros lentos e recupera os detalhes ao parar. Na amostra de 48 chamadas de requestAnimationFrame com avanço de 22 px por quadro em 1440 × 900, a taxa observada passou de 11,6 para 37,1 quadros por segundo. Essa medição é local e varia conforme o equipamento.

## Limites da verificação

Celular e tablet foram emulados. Não houve teste em aparelhos físicos, Safari ou Firefox. O teste não enviou mensagem nem validou recebimento pelo Google Ads. A maquete é ilustrativa e não representa um imóvel cadastrado.

Para reproduzir o percurso, servir a raiz do projeto por HTTP e abrir a página inicial. A abertura direta como arquivo local pode impedir que o navegador importe os módulos da cena.
