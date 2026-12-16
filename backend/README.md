# Backend Lumévia (lumevia-api)

Deploy automático: push na `main` que toque `backend/**` dispara o workflow
`.github/workflows/backend-deploy.yml`, que valida build e smoke sem acesso
à nuvem e depois publica a nova revisão no Cloud Run `lumevia-api`
(us-central1) com a identidade dedicada `lumevia-api-deployer`, via Workload
Identity Federation. Só imagem e `LUMEVIA_RELEASE` mudam; runtime, variáveis,
ingress, memória e escala do serviço são preservados, e o preflight aborta
se a configuração viva divergir do contrato do repositório.

O tráfego do serviço segue sempre a revisão mais recente
(`update-traffic --to-latest`, ajustado em 16/12/2026). Sem isso, a revisão
nova nasce sem tráfego e é aposentada pelo Cloud Run.

A publicação das regras do Firestore é separada
(`.github/workflows/firestore-deploy.yml`, identidade
`lumevia-rules-deployer`) e publica somente o banco nomeado `lumevia`.
