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
## Operação comercial
Abra **Operação** em `/studio/` com uma conta ativa da equipe. Para integrar um projeto já criado, use **Vincular à operação** na fila. Os rascunhos continuam no editor, enquanto versões registradas, aprovações e decisões são preservadas separadamente.
A biblioteca guarda links HTTPS e permissões de uso. Mantenha os arquivos-mestres no armazenamento autorizado e use links distintos para cada revisão. A publicação de convites é manual. Para disponibilizar o painel no Firebase, a primeira implantação deve incluir as regras do Firestore (`backend: true` no workflow manual).
