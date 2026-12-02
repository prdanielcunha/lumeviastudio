# Ativação inicial — Lumiévia / MillionsNest

Última tentativa automática (PR 10): os testes passaram, mas a federação mn-prod-github recusou a condição de atributo para este repositório e o pool mn-lumevia-github ainda não existia. Nenhum provisionamento confirmado. A correção é autorização legítima, não reutilizar chaves de outros serviços.

## Checklist de administrador
1. Abrir Cloud Shell em https://console.cloud.google.com/?project=millionsnest com a conta administradora existente. Confirmar projeto milhõesnest e número 555464791734, faturamento já existente e ausência de alterações nos demais produtos.
2. Clonar main do repositório oficial, instalar CLI e preparar banco nomeado/Hosting:
```bash
git clone https://github.com/prdanielcunha/lumeviastudio.git
cd lumeviastudio
npm install --no-save --package-lock=false firebase-tools@15.37.0
npm test
node scripts/release-guard.mjs
bash scripts/provision-lumevia.sh
bash scripts/setup-release-identity.sh
npx firebase deploy --only hosting:lumevia --config firebase.json --project millionsnest
```
Não executar firebase deploy sem --only. Se um comando falhar, parar. Banco lumevia em us-central1 tem localização permanente. Verificar antes de criar se latência/LGPD e custo estão aceitos. A rotina não ativa faturamento.
3. No Firebase Hosting, selecionar apenas site mn-lumevia-555464791734, adicionar lumevia.millionsnest.com e copiar os registros apresentados ao DNS Cloudflare. Preservar nameservers e demais registros. Remover vínculo Vercel no painel quando possível. Não usar CNAME da Vercel. Conferir HTTPS no Firebase.
4. Em Authentication, adicionar apenas os domínios Lumévia autorizados, preservar os existentes. No banco nomeado, criar admins/{UID} active=true para cada membro autorizado. Validar login, convite, confirmação, revisão e acesso negado de não administradores. Não alterar provedor anônimo global. Atualmente RSVP/feedback exigem conta Google; visualização do convite não exige cadastro.
5. Após validar o site e as regras reais, configurar runtime exclusivo: revisar scripts/setup-runtime-identity.sh, executar sem opção de mídia. Verificar IAM herdado e testar que o runtime lê somente o banco lumevia, não o default. Não conceder papel amplo. Após verificar, executar LUMEVIA_IAM_VERIFIED=true bash scripts/deploy-api.sh. Isso cria somente o serviço próprio e publica uma imagem própria no Artifact Registry existente. O serviço fica com zero instâncias mínimas e máximo duas; custos variáveis.
6. Depois do health real, criar variável LUMEVIA_API_ENABLED=true no repositório GitHub; publicar somente hosting:lumevia usando firebase.api.json. Testar /api/healthz, rotas privadas 401/403, conta pessoal, vínculo e revogação.
7. Opcional: preparar bucket exclusivo privado, verificar configuração, retenção e custos. Habilitar mídia somente após testar permissões e limites. Não usar bucket existente de outro produto. Não disponibilizar dados pessoais antes dos testes reais.
8. Conferir orçamento, consumo e alarmes. Não ativar APIs de IA pagas. Checkout Stripe e entrega pública segura ainda são fases pendentes, assim como integração comercial automática Hub. Não usar nenhum material de cliente sem autorização.

## Evidências exigidas antes de liberar vendas
HTTP 200 e certificado HTTPS no domínio oficial; release SHA correto; banco nomeado validado; testes de segurança no ambiente real; usuários atuais MusicScale/NestFinance/NestLocal/NestBalance sem regressão; autorização de equipe e titular; aceite em celulares reais e privacidade. Testes de código não substituem esses critérios.
