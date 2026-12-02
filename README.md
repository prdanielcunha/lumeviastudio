# Lumévia Studio
Cinema. Interação. Celebrações.

MVP P0/P1 — Dossiê Mestre v2.0 (01/12/2026). Vitrine, motor Canvas, demonstração e editor local. Os preços são propostas, não oferta comercial aprovada. Não publicar dados reais no repositório público.

## Executar
Node 22+: `node server.mjs` → http://localhost:4173/ (vitrine), /studio/ (editor local), /c/demo/ (experiência). Sem dependências.
O editor trabalha apenas com dados fictícios/local; exporta JSON para backup e não publica na nuvem. Importa MP4, arte e varinha via URLs de objeto em memória; reimportar arquivos após recarregar. Para produção, implementar Auth/Firestore, gestão de ativos e publicação por projeto.
## Implantação
Criar projeto Firebase independente Spark, confirmar cotas e usar `firebase deploy --only hosting --project ID_DO_NOVO_PROJETO`. Somente public/ é publicado; studio/ não é hospedado. Não usar projeto MillionsNest nem ativar Blaze. Primeiro teste URL web.app; depois conectar lumevia.millionsnest.com (proposta) pelo assistente Firebase e alterar apenas registros do subdomínio. Não há deploy confirmado. 
## Ativos
Adicionar logo oficial e arte/varinha originais a public/assets/ (nomes logo.webp, invite.webp, wand.png); o visual provisório de fallback não é aceite artístico. Não inserir fotos privadas. O motor permite importar ativos na sessão local.
## Aceite
Safari físico, WhatsApp iOS, Android, mouse, rotação, cancelamento de toque, vídeo real e áudio; confirmar RSVP real, regras de acesso, expiração e backup antes de vender. Sem cobrança nem integrações de IA pagas. React/TypeScript é evolução planejada; MVP nativo sem dependências para reduzir risco e testar P0.
