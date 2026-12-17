# Lumévia Studio: guia de continuidade

Retrato de 17/12/2026. Leia [README](../README.md), [AGENTS](../AGENTS.md), [deploy](DEPLOY.md) e [operações](OPERATIONS.md). Diferencie a vitrine em produção dos protótipos internos citados nos documentos antigos.

## Produto e direção visual
A prioridade é vender convites cinematográficos digitais personalizados pela vitrine, com versão interativa quando fizer sentido. A criação continua assistida pela equipe; uma plataforma de geração autônoma para clientes não é requisito da vitrine. Preserve a marca Lumévia, a tipografia/logo existentes e uma composição editorial com mídia autoral, hierarquia simples e poucos CTAs. O efeito deve revelar um convite legível no mesmo universo visual do filme, não abrir uma tela genérica nem obrigar a trocar de janela.

## Estado e decisões
- [PR #66](https://github.com/prdanielcunha/lumeviastudio/pull/66) e [publicação Firebase 49866273319](https://github.com/prdanielcunha/lumeviastudio/actions/runs/49866273319) comprovam o recorte da vitrine publicado nessa revisão. Priorize o infantil, chá revelação e convites digitais; não recoloque casamento ou 15 anos na vitrine sem nova decisão. Ocultar um exemplo não autoriza apagar links de convites existentes.
- Mostre o exemplo do formato/ocasião escolhidos. Do filme à revelação, mantenha arte e gesto coerentes; depois, mostre apenas as ações pertinentes, como presença, local e presentes, sem exigir cliques desnecessários.
- Fluxo comercial: demonstração, oferta e orçamento contextual via WhatsApp. O catálogo do Hub é a fonte de preço e condições. Não replique valores nem trate clique no WhatsApp como mensagem entregue. O teste da vitrine deve esperar o catálogo e conferir os links já renderizados.
- Utilize filmes públicos autorizados e materiais fictícios nas demonstrações. Não use fotos familiares, dados reais de convidados ou personagens de terceiros em mídia comercial sem as permissões necessárias.

## Retomar
Node 22, `npm test` e `npm start`. Teste desktop, iPhone/Android e, quando aplicável, navegador interno de WhatsApp/Instagram. Priorize carregamento da capa, poster quando vídeo não inicia, legibilidade e acesso por toque. Em seguida, teste orçamento e mantenha o contexto da ocasião selecionada. Use Firebase Hosting isolado para o produto; não altere regras do banco compartilhado nem publique arquivos privados.
