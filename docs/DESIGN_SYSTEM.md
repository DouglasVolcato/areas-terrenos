# Volcato · Áreas e terrenos urbanos

## Plano de experiência

A página inicial ajuda proprietários do RS a avaliar uma negociação e conversar com um especialista. O projeto continua estático em HTML, CSS e JS, sem compilação. Preservar os destinos, SEO, eventos de visualização e de contato, telefone, CRECI e as mensagens comerciais existentes.

| Capítulo | Leitura e ação | Cena |
| --- | --- | --- |
| 01 Início | Potencial, especialidade, conversa e caminho para o método | Vista da maquete inteira e ponto sobre a área |
| 02 Avaliação | Metragem, preço e leitura técnica | Aproximação das quadras |
| 03 Diferenciais | Consultar os cinco aspectos da análise e negociar | Mudanças de enquadramento entre lotes, ruas e edifícios |
| 04 Público-alvo | Identificar os três perfis e o foco no RS | Vista próxima à altura dos edifícios |
| 05 Contato | Segunda opinião, WhatsApp, telefone e CRECI | Horizonte, resumo dos conceitos e rodapé |

## Composição

O logotipo preserva o mapa com marcador e a tipografia da versão original. A paleta segue o perfil Douglas Volcato e o indicador de progresso segue a referência NEXA. O percurso usa a rolagem nativa. O modelo é uma ilustração conceitual, sem preços, medidas ou disponibilidade de imóveis. Preservar espaço livre entre texto e desenho. Evitar menus sobre a leitura, cartões repetidos, bloqueio durante o carregamento e captura de roda ou toque.

- Base quase preta, texto gelo, texto secundário cinza azulado, menta para ações e foco, ciano para demarcações. Linhas de 1 px, ícones de traço, botões em pílula. Luz restrita ao terreno, aos sinais e às ações.
- Inter variável local. Títulos com entreletra fechada e entrelinha próxima de 1, texto de 16–19 px, rótulos curtos com espaçamento amplo. Margem lateral de aproximadamente 6,5% no desktop e 5,5% no celular. Intervalos em múltiplos de 4 px.
- Em telas estreitas, empilhar imagem e textos, oferecer menu recolhível e manter as ações acessíveis. Foco visível e retorno ao acionador com Esc. Usar transições curtas de 180–300 ms em interações.
- Conferir 320, 390, 768 e 1440 px, navegação, contato sem rastreamento, ausência de WebGL e movimento reduzido.

## Efeito de câmera

A ilustração é o quadro de abertura. O deslocamento vertical revela um loteamento em perspectiva gerado em WebGL. O progresso vem da posição dos capítulos. Interpolar alcance, direção e altura com suavização, sem impedir o salto entre âncoras. A iluminação enfatiza divisas, vegetação, ruas e janelas. Renderizar sob demanda com densidade de pixels limitada. Em caso de contexto perdido ou movimento reduzido, preservar a ilustração e a leitura do HTML.

## Recursos

- Inter variável do projeto de referência Volcato Sistemas. Licença SIL OFL em [Inter-OFL.txt](../public/fonts/Inter-OFL.txt).
- Vista de abertura criada com ImageGen para este projeto, WebP 1536 × 1024. Geometria e texturas da cena geradas localmente.
- Logotipo com o ícone [map-location-dot](https://fontawesome.com/icons/map-location-dot?style=solid) do Font Awesome Free 6.4.0, de Fonticons, Inc., recolorido em verde-menta sob [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Nome em Outfit 700, com [licença SIL OFL](../public/fonts/Outfit-OFL.txt).
- Imagem de compartilhamento do repositório original.
