# Cerjo.dev — evolução visual e comercial

Status: proposta experimental, não aprovada para produção. O README já descreve V2.1 e V2.2; a próxima versão será nomeada depois da homologação, sem regressão de versionamento.

## Objetivo
A primeira dobra deve comunicar claramente quem é Sérgio Izaque, o que desenvolve e por que vale conhecer os projetos ou entrar em contato. A experiência deve servir tanto a potenciais clientes quanto a pessoas da área de tecnologia.

## Verdade e escopo
- Preserve HTML, CSS e JavaScript nativo, rotas de estudos de caso, conteúdo existente, metadados, OG, sitemap, robots, analytics e acessibilidade.
- Utilize somente capturas autorizadas e anonimizadas. Não use nomes/dados de clientes privados, números inventados, depoimentos falsos ou resultados não comprovados.
- O site atual já inclui AcademiaApp, Mães que Oram, Pádua FloodSim e WinLab com cases. Outros produtos só entram com links, imagens, autorização e estágio atual verificados. Não anuncie pesquisa como serviço operacional.
- Não copie design, código, textos ou gráficos de terceiros; use referências como ideias de interação e composição.
- Não adicione backend, autenticação, nova dependência de produção ou CDN de scripts na rodada inicial. Não implante em produção. Client Hub é uma etapa futura, não um formulário fictício nem um portal acessível sem autenticação.

## Brief comum às rodadas
Redesenhe a home em português. Visual de engenharia de produto: intencional, sofisticado, orientado a evidências reais. Deixe claro o valor profissional e o caminho para projetos/contato. Trabalhe a hierarquia com espaços, contraste, composição e tipografia. Mostre uma captura real do AcademiaApp em destaque. Proponha uma interação leve que explique uma função do produto mediante ação do visitante, sem rede ou dados reais. Todos os controles devem funcionar, com fallback estático para conteúdo essencial, teclado e movimento reduzido. Não copie a interface de referência.
Preserve links e rotas. Entregue hero, destaque de projeto, amostra da interação, navegação e contato em estado funcional. A home inteira deve continuar coerente. Não altere cases nesta primeira comparação.

## Direção editorial sugerida (não obrigatória para as variantes)
- Abertura centrada no trabalho e na utilidade do software, sem frase de efeito genérica.
- Tratar a captura de produto como evidência principal, com contexto real e sem mockups fictícios de dashboards.
- Explorar composição assimétrica e momentos de densidade diferentes, sem repetir blocos idênticos.
- Reduzir etiquetas decorativas, números sem ordem, uso excessivo de itálico e flechas em todos os links.
- Paleta e tipografia propostas pelo agente a partir do mesmo brief, com motivos registrados; não mudar a marca sem revisão.

## Gates
- Confirmar que cada rota existente e a navegação continuam funcionando.
- Não criar overflow horizontal entre 320 e 1440 px; conferir 390, 768 e 1440 px.
- Ações principais pelo teclado, foco visível, texto legível, zoom 200%, respeito a prefers-reduced-motion; conteúdo essencial sem JS.
- Sem novos erros no console nas ações testadas; registrar problemas externos separadamente.
- Comparar tamanho transferido, desempenho e acessibilidade em condições iguais, sem inventar score. Meta: não regredir materialmente em relação à baseline; investigar qualquer regressão.
- Capturas reais antes/depois nos mesmos viewports, registro de mudanças e limitações.
- Nenhum merge, deploy de produção ou alteração de configurações sem autorização.
