# Lumévia Studio
Cinema. Interação. Celebrações. — MVP de validação 0.2.
Projeto separado, vitrine e motor de gesto com vídeo, editor local e painel Firebase com login Google, cadastro, duplicação, status, pagamento manual, prévia, publicação/retirada, validade e RSVP. Não é produto comercial aprovado.
## Local
Node 22: npm test; npm start. Vitrine /, demo /c/demo/, editor local /local-studio/. /studio/ é o painel online, exige Firebase configurado. Dados locais são fictícios. Não versionar dados reais.
## Deploy
Ver docs/DEPLOY.md. Workflow manual Firebase no projeto separado, sem autorização de faturamento. Regras Firestore precisam ser implantadas separadamente e testadas antes de receber dados. O repositório público não é depósito de mídias privadas; produção precisa de fluxo seguro de mídia. Logo e arte/varinha de demonstração originais foram incluídas em public/assets/. Dados fictícios. Ainda falta um filme autoral de exemplo e aceite físico.
## Aceite
Teste físico iPhone/WhatsApp/Android, filme real, estética, segurança, cotas, privacidade e direitos de mídia pendentes. Sem integração paga de geração IA, assinatura, checkout ou automação comercial.
## Biblioteca e composição
Seis presets técnicos em /experiencias/: varinha, lanterna, pincel, baú, livro e envelope. Os módulos de abertura aceitam objeto e MP4 de animação próprios; protótipos não equivalem a arte premium aprovada. Editor local guarda mídia em IndexedDB e metadados em localStorage; backup JSON não contém mídia. Painel online permite copiar link e exportar RSVP CSV após configuração Firebase.
Central de produção: /studio/operations.html (autenticação Firebase ou demonstração fictícia local). Ver docs/OPERATIONS.md.
## Fundação MillionsNest
Projeto compartilhado `millionsnest`; banco nomeado `lumevia`; Hosting target `lumevia`. Ver docs/DEPLOY.md. Regras do banco padrão nunca são publicadas por este repositório.

## Autoridade comercial MillionsNest — leitura obrigatória

Antes de modificar preços, produtos, serviços, planos, promoções, vitrine, orçamento, checkout ou atendimento comercial, leia a [norma comercial permanente do Hub](https://github.com/prdanielcunha/millionsnest/blob/main/docs/ECOSYSTEM_COMMERCIAL_CATALOG_STANDARD.md). A Lumévia já está integrada. Edite preços, serviços, adicionais e condições na Central Comercial do Hub (Administração do ecossistema → Central Comercial → Catálogo Lumévia), nunca em `config/lumevia-pricing.v1.json`, `public/pricing.json`, `public/catalog.js`, HTML, copy ou fixtures. A vitrine e Studio consomem `GET https://www.millionsnest.com/api/v1/public/commercial/catalogs/lumevia`. Preserve `public/hub-catalog.js`, a renderização dinâmica e a falha segura sem preços obsoletos. Consulte também [docs/LUMEVIA_CATALOG_HUB.md](docs/LUMEVIA_CATALOG_HUB.md).

Não crie tabelas comerciais paralelas. Preserve contratos existentes, regras de segurança e release deste repositório; valide a fonte vigente e a paridade dos canais. Esta diretriz não autoriza novas cobranças ou mudanças de infraestrutura.
