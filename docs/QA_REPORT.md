# Validação visual e funcional · Volcato

## Revisão de 23 de dezembro de 2026

Capturas da versão local em [monitor de 1440 × 900](qa/revisao-desktop.jpg), [tablet de 1024 × 1366](qa/revisao-tablet.jpg), [celular de 390 × 844](qa/revisao-celular.jpg) e [celular deitado de 844 × 390](qa/revisao-horizontal.jpg). O [painel de animações](qa/revisao-animacoes.jpg) mostra a escolha automática com redução de movimento ativa.

Os testes usaram Chrome 158.0.8127.107 no Linux, Playwright e WebGL por software. As requisições externas foram interceptadas. Não houve publicação nem testes em aparelhos físicos, Safari ou Firefox.

| Verificação | Resultado |
| --- | --- |
| Layout | Nos modos completo e leve, 39 tamanhos de 320 × 568 a 3840 × 2160 sem rolagem horizontal, sobreposição entre maquete e texto ou botões da abertura abaixo da primeira tela. |
| Tamanhos intermediários | Com os efeitos pausados, a medição de 368 combinações de largura e altura confirmou que as duas ações continuam na primeira tela, na mesma linha e sem rolagem horizontal. |
| Texto e zoom | Conferido o cabeçalho com a fonte raiz a 200% em 320, 390, 768, 1024 e 1440 px. A simulação de zoom usou 720 × 450 CSS px e DPR 2. |
| Navegação | Testados o menu por toque, a alternância de orientação, o retorno do foco com Esc, os cinco diferenciais pelo teclado, os destinos de WhatsApp e o percurso de ida e volta entre capítulos. |
| Animações | Com redução de movimento ou economia de dados simulada, o Canvas 2D produziu quadros diferentes sem iniciar WebGL. O modo completo pôde ser escolhido mesmo com redução ativa. Ao pausar, o Canvas parou de mudar e o navegador registrou zero animações CSS. As preferências foram recuperadas após recarregar. |
| Recursos indisponíveis | Conferidos separadamente o site sem WebGL, sem contextos Canvas e sem JavaScript. As imagens de reserva apareceram. Perda e restauração dos contextos da abertura e das quadras testadas com a extensão WebGL de simulação. |
| Integridade | Sem exceções de página nos testes. Sintaxe dos cinco scripts e espaços no diff conferidos. |

## Histórico de 22 de dezembro de 2026

As capturas, medições e descrições abaixo representam a versão anterior, na qual a preferência de movimento reduzido ainda parava todas as animações.

A abertura, os perfis e a faixa de frases foram retestados sobre a revisão bcc3695. As verificações das demais seções registram a refatoração anterior. Nenhuma publicação foi feita. Ambiente Linux, Chrome 158.0.8127.107, Playwright, fuso America/Sao_Paulo, Inter e Outfit locais, tema escuro e WebGL 2 por software via SwiftShader.

### Antes e depois

| Tela | Antes | Depois |
| --- | --- | --- |
| Computador, 1440 × 900 | [Abertura anterior](qa/antes.webp) | [Nova abertura](qa/desktop.webp) |
| Celular, 390 × 844 | [Abertura anterior](qa/antes-celular.webp) | [Nova abertura](qa/celular.webp) |
| Tablet, 768 × 1024 | — | [Nova abertura](qa/tablet.webp) |

A [prévia em vídeo](qa/percurso.mp4) mostra 29 segundos no Chrome. A maquete completa um ciclo sem interação antes de começar a rolagem programada. A faixa de Público-alvo aparece entre 17,5 e 25,5 segundos. Os 580 quadros foram capturados com o relógio controlado e codificados a 20 quadros por segundo. A prévia não mede o desempenho em tempo real. As capturas anteriores foram reduzidas para comparação. [Percurso pelos capítulos](qa/percurso.webp) e [amostras da rolagem](qa/rolagem.webp) mostram a experiência no navegador. As amostras estão em ordem de leitura, com uma vista extra da transição entre 0% e 25%.

### Verificações executadas

| Verificação | Resultado observado |
| --- | --- |
| Conteúdo | Os três pontos sobre avaliação, os cinco diferenciais e os três perfis permanecem no HTML. Todas as etiquetas de SEO e âncoras anteriores foram preservadas. Sem identificadores duplicados nem destinos internos ausentes. |
| Público-alvo | Conferidos os três ícones, o destaque do RS e a ordem das 12 frases em [tela ampla](qa/perfis.webp) e [tela estreita](qa/celular-perfis.webp). A captura estreita usa uma altura estendida de 1016 px para mostrar a seção completa. |
| Cores de Público-alvo | Em 1440 e 390 px, o rótulo do capítulo usa o mesmo verde de Avaliação. Os três ícones, a sigla RS, o círculo e o fundo da faixa usam o verde-menta do botão principal. O contraste entre o texto e o fundo da faixa foi de 13,37 para 1. |
| Faixa em movimento | Movimento automático conferido em 320, 390, 768 e 1440 px. A troca de ciclo manteve a posição com diferença inferior a 0,1 px. As duas sequências cobriram a tela em todos os pontos amostrados. A cópia usa `aria-hidden`. Sem JavaScript ou com movimento reduzido, uma [lista estática](qa/frases-estaticas.webp) exibe todas as frases. |
| Navegação | O menu indica a seção atual. Toque abre o [menu móvel](qa/menu.webp). A tecla Esc fecha o menu e restaura o foco. O link da abertura leva à [avaliação](qa/avaliacao.webp). |
| Diferenciais | Os cinco itens abriram com Enter, um por vez. O [enquadramento muda com o item](qa/metodo-teclado.webp). O conteúdo também abre com JavaScript desativado. |
| Rolagem | A [linha de luz](qa/transicao.webp) separa as duas representações da área. A câmera aproxima a vista das quadras e do lote e chega aos prédios. Foram amostrados 0%, 25%, 50%, 75% e 100% do deslocamento. |
| Celular | Textos e cenas reordenados em coluna. Foram conferidas [quadras](qa/celular-quadras.webp), [diferenciais](qa/celular-metodo.webp), [perfis](qa/celular-perfis.webp) e [contato](qa/celular-contato.webp). |
| Layout | Sem rolagem horizontal da página ou corte de textos e ações nos tamanhos testados entre 320 e 2560 px. Incluída simulação de 200% com 720 × 450 CSS px e DPR 2. |
| Marca e abertura | Mapa com marcador em verde e nome em Outfit 700 no cabeçalho e no rodapé. A página não inclui controle de som nem carrega arquivos de áudio. |
| WebGL e movimento | [Vistas estáticas](qa/sem-webgl.webp) com WebGL desabilitado e na perda de contexto. A cena voltou após restauração. A preferência de movimento reduzido desativou as animações e pôde ser alterada com a página aberta. |
| Contato e conversões | Os dois links de WhatsApp apontam para 5551999813592, com a mensagem original. Telefone, CRECI 12202 e estado preservados. Conferidos os identificadores dos eventos de visualização e de clique no dataLayer. Os serviços externos foram interceptados nos testes. |
| Integridade | Verificação de sintaxe com Node nos cinco scripts, git diff --check e navegação sem exceções de página, erros WebGL ou respostas HTTP locais de erro. |

### Movimento da maquete de abertura

O [ciclo de oito segundos](qa/balanco.webp) foi registrado em 0, 2, 4, 6 e 8 segundos. O terreno e as fachadas giram em torno do centro, passam pelos dois extremos e retornam à posição inicial. O ângulo horizontal automático é de aproximadamente 3,5° para cada lado. O ponteiro acrescenta até 2,5° ao giro. O marcador fica em pé, com a base alinhada ao terreno.

A taxa de desenho foi medida por 2,2 segundos na abertura sem interação, com DPR 1 e renderização por software. A preferência por movimento reduzido restaurou a imagem estática.

| Tela | Quadros por segundo | Movimento reduzido |
| --- | --- | --- |
| 1440 × 900 | 19,1 | Passou |
| 768 × 1024 | 17,3 | Passou |
| 390 × 844 | 20,0 | Passou |
| 320 × 568 | 20,0 | Passou |

No computador, mover o ponteiro para os dois extremos ampliou a rotação. A câmera centralizou a maquete na transição e o balanço voltou ao subir a página. A perda de contexto do WebGL mostrou a imagem estática no lugar da geometria e a restauração recuperou a projeção. Em 390 × 844, sem WebGL, a ilustração manteve o deslocamento lateral. Sem JavaScript ou com movimento reduzido, ficou parada.

O desempenho com renderização por software varia conforme a carga. No teste anterior da cena dos diferenciais, a taxa observada foi de 15,5 quadros/s em 1440 × 900 e 19,9 quadros/s em 390 × 844.

### Ajustes verificados

1. Afastados o título e a maquete e reduzida a altura da malha no fundo. Corrigida a sobreposição entre a arte inicial e a cena durante a rolagem.
2. Melhorado o contraste nos pontos em que a câmera muda de lado. O contorno de foco do acordeão envolve também a explicação aberta.
3. A malha de pontos fica atrás da base da maquete. O shader usa identificadores de material constantes por face para evitar riscos em movimento. A geometria sob o asfalto perdeu as faces ocultas. O renderizador limita a resolução durante a rolagem.
4. A abertura usa movimento automático sem botão de pausa. A alternância entre movimento normal e reduzido foi testada com a página aberta.

### Entrega estática

O Dockerfile inclui o módulo da maquete. A verificação local encontrou os 24 arquivos esperados e todas as dependências de JavaScript. Na revisão anterior, a configuração e o binário do Nginx extraídos da imagem serviram a página. A verificação de saúde, os tipos MIME de módulos JavaScript, as respostas 404 e a navegação com e sem movimento passaram. O daemon Docker não estava acessível para montar e executar o contêiner.

### Limites da verificação

Celular e tablet foram emulados. Não houve teste em aparelhos físicos, Safari ou Firefox. O teste não enviou mensagem nem validou recebimento pelo Google Ads. A maquete é ilustrativa e não representa um imóvel cadastrado.

Para reproduzir o percurso, servir a raiz do projeto por HTTP e abrir a página inicial. A abertura direta como arquivo local pode impedir que o navegador importe os módulos da cena.
