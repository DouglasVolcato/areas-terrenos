# Volcato · Áreas e terrenos urbanos

## Plano de experiência

A página inicial ajuda proprietários do RS a avaliar uma negociação e conversar com um especialista. O projeto continua estático em HTML, CSS e JS, sem compilação. Preservar os destinos, SEO, eventos de visualização e de contato, telefone, CRECI e as mensagens comerciais existentes.

| Capítulo | Leitura e ação | Cena |
| --- | --- | --- |
| 01 Início | Potencial, especialidade, conversa e caminho para o método | Balanço lateral da maquete, tráfego e divisas iluminadas |
| 02 Avaliação | Metragem, preço e leitura técnica | Aproximação das quadras com trânsito, faróis e vegetação |
| 03 Diferenciais | Consultar os cinco aspectos da análise e negociar | O volume de um edifício surge no lote. Cada item muda o enquadramento |
| 04 Público-alvo | Identificar os três perfis e o foco no RS | Ícones em verde-menta, círculo do RS sobre a avenida e faixa de 12 frases |
| 05 Contato | Segunda opinião, WhatsApp, telefone e CRECI | Horizonte e rodapé |

## Composição

O logotipo preserva o mapa com marcador e a tipografia da versão original. A paleta segue o perfil Douglas Volcato e o indicador de progresso segue a referência NEXA. O percurso usa a rolagem nativa. O modelo é uma ilustração conceitual, sem preços, medidas ou disponibilidade de imóveis. Preservar espaço livre entre texto e desenho. Evitar menus sobre a leitura, cartões repetidos, bloqueio durante o carregamento e captura de roda ou toque.

- Base quase preta, texto gelo, texto secundário cinza azulado, menta para ações e foco, ciano para demarcações. Linhas de 1 px, ícones de traço, botões em pílula. Contraste entre a iluminação quente da rua e o traçado frio das divisas. Manter o fundo discreto atrás do texto.
- Inter variável local. Títulos com entreletra fechada e entrelinha próxima de 1, texto de 16–19 px, rótulos curtos com espaçamento amplo. Margem lateral de aproximadamente 6,5% no desktop e 5,5% no celular. Intervalos em múltiplos de 4 px.
- Em telas estreitas, empilhar imagem e textos, oferecer menu recolhível e manter as ações acessíveis. Foco visível e retorno ao acionador com Esc. Usar transições curtas de 180–300 ms em interações.
- Conferir 320, 390, 768 e 1440 px, navegação, contato sem rastreamento, ausência de WebGL e movimento reduzido.

## Movimento e profundidade

Na abertura, a maquete oscila suavemente de um lado para o outro em ciclos de oito segundos. O mouse aumenta o giro e ajusta a inclinação. A câmera volta ao centro no início da rolagem. A base, o terreno e as fachadas têm profundidades distintas. A projeção do terreno também orienta os carros e as divisas. O fundo usa um relevo de pontos e linhas em perspectiva. Partículas próximas e distantes reagem ao movimento do ponteiro. Uma máscara mantém o relevo atrás da base da maquete.

A rolagem nativa determina a posição da câmera. No computador, uma linha de varredura revela a geometria em WebGL. No celular, a câmera acompanha os espaços reservados para a cena entre os blocos de texto. Ao chegar aos diferenciais, a projeção cresce a partir do lote destacado. O trânsito e a vegetação continuam em movimento mesmo sem rolagem.

Em Público-alvo, os títulos em Outfit 700, os ícones e o círculo do RS retomam a composição do site original. O rótulo do capítulo segue o padrão das demais seções. Os ícones, o destaque do RS e o fundo da faixa usam o verde-menta da marca. A faixa abaixo dos perfis se desloca da direita para a esquerda. O ciclo dura 36 segundos em telas maiores e 40 segundos em telas de até 600 px. A repetição visual fica oculta dos leitores de tela. Sem JavaScript ou com movimento reduzido, as 12 frases aparecem em colunas na ordem de leitura.

Os módulos compartilham um relógio. Âncoras e diferenciais continuam disponíveis. A animação para com a aba oculta. Com movimento reduzido, a página usa imagens estáticas. Sem WebGL, as vistas internas usam imagens da mesma geometria e a ilustração de abertura mantém o deslocamento lateral com os carros e as divisas em Canvas 2D.

O renderizador limita a resolução durante a rolagem e ajusta o custo das vistas em repouso conforme a duração dos quadros. Os 16 carros compartilham uma geometria e a folhagem usa uma textura gerada localmente. O fundo distante é projetado em um plano atrás das torres.

## Recursos

- Inter variável do projeto de referência Volcato Sistemas. Licença SIL OFL em [Inter-OFL.txt](../public/fonts/Inter-OFL.txt).
- Vista de abertura criada com ImageGen para este projeto, WebP 1536 × 1024. Geometria e texturas da cena geradas localmente.
- Logotipo com o ícone [map-location-dot](https://fontawesome.com/icons/map-location-dot?style=solid) do Font Awesome Free 6.4.0, de Fonticons, Inc., recolorido em verde-menta sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Nome em Outfit 700, com [licença SIL OFL](../public/fonts/Outfit-OFL.txt).
- Imagem de compartilhamento do repositório original.
