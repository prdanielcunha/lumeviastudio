# Regras permanentes para agentes

Para retomar o projeto, consulte o [guia de continuidade](docs/HANDOFF.md). As regras deste arquivo continuam canônicas.

Leia `README.md` e a documentação pertinente antes de editar; preserve o escopo, segurança e fluxo de release do projeto.

## Autoridade comercial MillionsNest — leitura obrigatória

Antes de modificar preços, produtos, serviços, planos, promoções, vitrine, orçamento, checkout ou atendimento comercial, leia a [norma comercial permanente do Hub](https://github.com/prdanielcunha/millionsnest/blob/main/docs/ECOSYSTEM_COMMERCIAL_CATALOG_STANDARD.md). A Lumévia já está integrada. Edite preços, serviços, adicionais e condições na Central Comercial do Hub (Administração do ecossistema → Central Comercial → Catálogo Lumévia), nunca em `config/lumevia-pricing.v1.json`, `public/pricing.json`, `public/catalog.js`, HTML, copy ou fixtures. A vitrine e Studio consomem `GET https://www.millionsnest.com/api/v1/public/commercial/catalogs/lumevia`. Preserve `public/hub-catalog.js`, a renderização dinâmica e a falha segura sem preços obsoletos. Consulte também [docs/LUMEVIA_CATALOG_HUB.md](docs/LUMEVIA_CATALOG_HUB.md).

Não crie tabelas comerciais paralelas. Preserve contratos existentes, regras de segurança e release deste repositório; valide a fonte vigente e a paridade dos canais. Esta diretriz não autoriza novas cobranças ou mudanças de infraestrutura.
