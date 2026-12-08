# Lumévia Studio — memória de produto
**Corte: 08/12/2026.** Edição pública, sem dados pessoais, arquivos privados, credenciais ou referências de terceiros. Não substitui os PDFs internos originais. Fonte técnica: README, docs/DEPLOY.md, docs/OPERATIONS.md e histórico Git.

## Direção e precedência
Marca Lumévia Studio; nomes NestInvite e Festinema são históricos. Cinema, interação, celebrações. Estúdio de produção própria primeiro, modelos reutilizáveis depois, parceiros e SaaS somente mediante demanda. A decisão posterior de 02/12 prioriza a vitrine comercial, não reconstruir o Studio ou condicionar a vitrine a um filme novo. Direção Signature posterior supera o hero antigo de texto e foto retangular; preservar o símbolo e o lettering originais, sem redesenhar. Visual cinematográfico editorial, luxo discreto, tipografia legível, contraste, espaço e movimento com propósito. Não usar a palavra “feitiço” em textos públicos.

## Vitrine e experiência
1. Hero: prévia de trem, 6–10 s, inline, silenciosa, cartaz e controle/fallback; não repetir no portfólio.
2. Meio: filme de casamento ou constelação conforme composição aprovada; o histórico de 03/12 contém casamento antes do sopro. Constelação: filme antes de ligar estrelas, varinha coerente, brilho sutil.
3. Meio/baixo: filme do elefante soprando vela, fumaça cobre o quadro; deslizar para revelar. Nunca começar com arte final revelada, tela verde ou popup. Portfólio adicional: passagem secreta, com continuidade entre objeto e gesto.
4. Menu após revelação: localização, Waze/Maps, presentes, traje e confirmação conforme contratado; modal na mesma tela, blur leve, fundo escurecido, alternativa acessível sem gesto, replay, instrução visível. RSVP só anunciado como real se persistência e segurança verificadas.
5. Formatos: dois destaques (Filme de Convite e Filme + Convite Interativo), catálogo complementar expansível, orçamento direto. Nome opcional, exemplo “Seu Nome”, ocasião, tema, calendário de data e formato. Não enviar campos vazios, não abrir janela desnecessária. WhatsApp com origem identificável e mensagem humanizada. MP4 em chat não executa HTML; interação ocorre em link HTTPS.

## Produção e Studio
Pedido → briefing → roteiro → cenas → referências → prompts → geração externa → edição → revisão → aprovação → publicação explícita → entrega. Guardar frame inicial e final, identidade, idade, rosto, olhos, cabelo, roupa, mãos, anatomia, objeto, posição, luz, lente, paleta, cenário, voz e continuidade. Prompts copiáveis separados para imagem e vídeo, seletor visual de ferramenta; YouTube Create até 900 caracteres conforme requisito interno. ChatGPT Imagens/Gemini; Flow/YouTube Create/Grok segundo disponibilidade e resultado; FFmpeg e edição local; não contratar API paga. Vídeo vertical 9:16, versão desktop adaptada, sem distorção. Frame final é base da transição; máscara, partículas e objeto em camadas. O gesto é programação web, não parte do MP4. Não publicar automaticamente nem substituir ativos aprovados.
Painel: clientes/eventos, contatos e parceiros, projetos, catálogo filtrável, cenas, mídias privadas, versões, revisão, aprovações, recebimentos manuais, custo/preço/margem, prazo, checklist, publicação e retirada. Preservar rotas /studio/, /local-studio/, /c/ e /experiencias/. Não confundir documentação antiga com capacidade atual do código.

## Arquitetura e restrições
GitHub independente; Firebase Hosting e Cloud Run, projeto MillionsNest compartilhado com Auth compartilhada e Firestore nomeado lumevia, target lumevia. Sem Vercel. Não alterar banco padrão ou outros aplicativos, billing, credenciais ou permissões fora de escopo. Meta de custo adicional zero, não garantia. Mídia privada fora do GitHub público; links com validade e autorização, regras de acesso e minimização. Nenhuma alteração de aplicação neste arquivamento.

## Histórico e estado
01/12: protótipos HTML iniciais reprovados no iPhone (arte já revelada, varinha ausente/inoperante); testes simulados não equivalem a aceite físico.
02/12: fundação e biblioteca, editor, segurança, central operacional, identidade compartilhada, portal e prompts por cena (ver commits e PR #19).
03/12: vitrine e experiências, filmes antes de gesto; trem apenas no início; casamento e sopro; problemas de mídia e continuidade relatados.
04/12: passagem secreta, menu, correções WebKit, Connect e Signature (#29–30).
05/12: #31–38 evolução visual/lettering, #39 nome/calendário, #40–43 preços e catálogo, #44/#46 medição condicionada.
06/12: #47 esclarecimento de WhatsApp; #48 RSVP sem login, #49 fallback enquanto API aguarda liberação; #50 endosso MillionsNest; #51 reprodução, cartazes, layout e placeholder. PR #51 está mesclado; seu texto registra 35 testes unitários e 51 testes Chromium desktop/Android/tablet. Não é certificação em Safari físico ou deploy.
07–08/12: estudos de fantasia celestial e anúncios autorais, edição vertical; ativos e resultados finais não foram verificados nesta operação.
Aprovação relatada: gesto de constelação e fumaça isoladamente, menu e blur. Pendências: testar sequência completa, autoplay silencioso e clique, recuperação de mídia, Safari físico/WhatsApp iOS/Android físico, desktop, links e RSVP persistente, entrega automática WhatsApp e navegação contextual. Usuário relatou mensagem inicial recebida; retorno automático não confirmado. Menus numéricos devem ser dependentes do estado da conversa, com lista clicável quando suportada e alternativa textual. Não inventar envio real nem custo zero ilimitado.

## Gate de entrega
P0: reprodução sem popup, sem verde, poster durante carga, transição no frame correto, gesto consistente, dados legíveis, CTA, formulário, marca original; verificar CI/deploy e URL pública separadamente. P1: confirmar presença, Connect com estado e origem, catálogo e produção sem atrito. P2: três pilotos, medir conversão, tempo, custo, margem e revisões. P3: parceiros e novos efeitos conforme demanda. Não anunciar recurso não testado.

## Governança de documentação
Cada alteração deve registrar data, decisão, motivação, escopo, status (proposta/aceite relatado/código verificado/teste/deploy/pendente), PR e evidência. Preservar versões anteriores; não apagar críticas nem retroagir fatos. PDFs completos com imagens, arquivos de clientes e anexos históricos são arquivo interno. O histórico Git está em HISTORICO-GIT.md. Este arquivo não transcreve integralmente todos os chats nem certifica a produção.
