// Presets for manual copy and paste. Provider options vary by model and interface.
export const imageTools = Object.freeze({
  chatgpt: {
    name: 'ChatGPT Imagens', focus: 'Edição localizada', url: 'https://chatgpt.com/',
    source: 'https://help.openai.com/en/articles/11084440-images-in-chatgpt',
    direction: 'Ao editar, use a imagem base aprovada e altere somente a área solicitada. Preserve os pixels e a composição fora dela tanto quanto possível.',
    help: 'Anexe a imagem base. Para corrigir um detalhe, selecione a área e confira também o restante da imagem, pois a edição pode ultrapassar a seleção.'
  },
  gemini: {
    name: 'Gemini · Nano Banana', focus: 'Referências por função', url: 'https://gemini.google.com/',
    source: 'https://ai.google.dev/gemini-api/docs/image-generation',
    direction: 'Use a primeira imagem como base de composição. Use imagens adicionais somente para a função indicada (identidade, figurino, objeto ou cenário). Preserve a hierarquia dessas referências sem combinar traços de pessoas diferentes.',
    help: 'Anexe primeiro a composição aprovada e identifique cada imagem complementar pelo número e pela função em “Imagem inicial”. Use apenas referências compatíveis.'
  },
  other: {
    name: 'Outra IA de imagem', focus: 'Prompt universal', url: null,
    direction: 'Use a imagem base como referência de composição e identidade. Limite as mudanças às descritas para esta cena.',
    help: 'Use edição ou imagem de referência quando a ferramenta oferecer e confira a proporção na interface.'
  }
});

export const tools = Object.freeze({
  youtube: {
    name: 'YouTube Create', focus: 'Clipes rápidos no celular', seconds: 10, chars: 900,
    url: 'https://support.google.com/youtube/answer/16631240?hl=pt-BR',
    source: 'https://support.google.com/youtube/answer/16631240?hl=pt-BR',
    direction: 'Anime a referência em uma tomada, sem cortes.',
    help: 'Escolha 9:16 no app. Para continuidade, envie o quadro aprovado como referência visual e verifique o início gerado. O app aceita até 900 caracteres. Confira a duração no modo escolhido.'
  },
  grok: {
    name: 'Grok Imagine', focus: 'Animar um quadro', seconds: 6,
    url: 'https://grok.com/', source: 'https://docs.x.ai/developers/model-capabilities/video/generation',
    direction: 'Comece no enquadramento da imagem enviada. Anime uma ação curta em tomada única e encerre quando ela terminar. Preserve a posição dos personagens secundários e limite seus movimentos a reações discretas.',
    help: 'O fluxo Lumévia começa com um único quadro aprovado. Se houver controle explícito de primeiro e último quadro na sua interface, use-o apenas com imagens compatíveis. Seis segundos é o preset de trabalho.'
  },
  flow: {
    name: 'Google Flow · Omni', focus: 'Continuidade por quadro inicial', seconds: 8, range: [3, 15],
    url: 'https://flow.google.com/', source: 'https://support.google.com/flow/answer/16352836?hl=pt-BR',
    direction: 'Comece pelo quadro inicial fornecido. Anime apenas o movimento descrito, mantendo enquadramento, geometria e aparência da imagem base. Use uma tomada contínua.',
    help: 'No Flow web, comece em Frames com um quadro inicial limpo. Use um quadro final somente se o modo oferecer esse controle e os dois quadros forem compatíveis. Selecione a duração na interface.'
  },
  'flow-veo': {
    name: 'Google Flow · Veo 3.1 Lite', focus: 'Primeiro e último quadro', seconds: 8, durations: [4, 6, 8],
    url: 'https://flow.google.com/', source: 'https://support.google.com/flow/answer/16352836?hl=pt-BR',
    direction: 'Anime o movimento a partir do quadro inicial. Se houver um quadro final anexado, conduza a ação até ele em uma tomada contínua, sem criar um corte ou mudar a geometria.',
    help: 'Em Frames, escolha 4, 6 ou 8 s. Use primeiro e último quadro para um desfecho preciso se pose, mão, cenário e luz já forem compatíveis. Use apenas o primeiro quando houver divergências.'
  },
  gemini: {
    name: 'Gemini · Vídeo', focus: 'Um clipe por pedido', seconds: 8, range: [3, 15],
    url: 'https://gemini.google.com/', source: 'https://support.google.com/gemini/answer/16126339?hl=pt-BR',
    direction: 'Gere apenas um clipe a partir da imagem inicial indicada. Comece direto na ação, sem recapitular a abertura ou avançar para outra cena. Encerre ao concluir a ação ou a fala.',
    help: 'Para evitar retomar a abertura, envie só a imagem inicial da cena. Confira a duração nos controles disponíveis e use o MP3 da fala na edição se o resultado não sincronizar. O máximo depende do plano.'
  },
  seedance: {
    name: 'Seedance 1.5 Pro', focus: 'Ação, câmera e som', seconds: 8,
    url: 'https://docs.byteplus.com/pt/docs/modelark/seedance-1-5-pro',
    source: 'https://docs.byteplus.com/pt/docs/modelark/seedance-1-5-pro',
    direction: 'Comece no quadro inicial aprovado. Siga a ordem ação do personagem, movimento de câmera e som. Se houver quadro final anexado, chegue a ele em uma única tomada.',
    help: 'Use imagem para vídeo. Se a interface oferecer primeiro e último quadro, anexe ambos só quando forem compatíveis. Selecione proporção e duração nos controles da interface.'
  },
  other: {
    name: 'Outra IA de vídeo', focus: 'Prompt universal', seconds: 8, url: null,
    direction: 'Anime o quadro inicial em uma tomada contínua.',
    help: 'Confira se a ferramenta tem modo de animação de imagem e selecione a proporção e a duração disponíveis.'
  }
});

export const audioModes = ['auto', 'silent', 'speech', 'music-later', 'voice-later'];
export const reviewPoints = [
  'Rosto, idade aparente, pele, olhos, cabelo, altura e proporções correspondem à referência.',
  'Mãos, dedos, lateralidade, pegada e acessórios permanecem coerentes durante o movimento.',
  'Figurino, elenco, objetos, posições e estado dos objetos seguem a ação prevista.',
  'Primeiro e último quadro, eixo de câmera, luz, sombras e cenário encaixam na montagem.',
  'Fala, voz, boca e silêncio conferem. Em uma revelação, os dados permanecem ocultos e o objeto aparece uma única vez.'
];

export const clean = (value, max) => String(value ?? '').trim().slice(0, max);

export function productionFields(value) {
  const p = value || {};
  return {
    style: clean(p.style, 400),
    characters: clean(p.characters, 1600),
    setting: clean(p.setting, 1000),
    props: clean(p.props, 800),
    voice: clean(p.voice, 300)
  };
}

export function sceneProduction(s = {}) {
  return {
    speaker: clean(s.speaker, 100),
    imageTool: Object.hasOwn(imageTools, s.imageTool) ? s.imageTool : 'chatgpt',
    tool: Object.hasOwn(tools, s.tool) ? s.tool : 'auto',
    audioMode: audioModes.includes(s.audioMode) ? s.audioMode : 'auto',
    connection: s.connection === 'previous' ? 'previous' : 'new',
    initialComposition: clean(s.initialComposition, 800),
    changes: clean(s.changes, 800),
    referenceNote: clean(s.referenceNote, 500),
    endFrame: clean(s.endFrame, 500),
    variant: clean(s.variant, 120)
  };
}

export function recommendedTool(s = {}) {
  const chosen = sceneProduction(s).tool;
  if (chosen !== 'auto') return chosen;
  if (s.endFrame && [4, 6, 8].includes(Number(s.seconds))) return 'flow-veo';
  return s.referenceNote || s.endFrame || s.connection === 'previous' ? 'flow' : 'youtube';
}

const lines = parts => parts.filter(Boolean).join('\n');
const compact = value => String(value ?? '').trim().replace(/\s+/gu, ' ');
const field = (label, value) => compact(value) ? label + ': ' + compact(value) : '';

function fixedDetails(project, includeVoice = false) {
  const p = productionFields(project.operations?.production);
  return [
    field('Estilo fixo', p.style),
    field('Identidade e figurino', p.characters),
    field('Cenário e luz', p.setting),
    field('Objetos e estado', p.props),
    includeVoice && field('Voz', p.voice)
  ];
}

const visualLock = 'Preserve rosto, idade, pele, olhos, cabelo, corpo, mãos, dedos, lateralidade, pegada, figurino e acessórios. Preserve elenco, cenário, luz, sombras e objetos, com suas posições e estados. Aplique somente as mudanças autorizadas para a cena e seus efeitos físicos descritos. Sem texto, legendas ou logos.';

function opening(s, previous) {
  if (s.connection !== 'previous') return '';
  return lines([
    'Continuação direta: comece no último quadro aprovado da cena anterior, com mesma pose, lugar no quadro, mão, pegada, objetos, eixo e luz no ponto de corte.',
    previous?.status === 'Aprovada' && field('Estado no corte anterior', previous.endFrame)
  ]);
}

export function imagePrompt(p, scene, previous) {
  const s = { ...scene, ...sceneProduction(scene) };
  return lines([
    'Crie o frame inicial desta cena em 9:16, com composição cinematográfica para celular.',
    imageTools[s.imageTool].direction,
    opening(s, previous),
    field('Tema', p.operations?.theme),
    field('Cena', s.title),
    field('Composição e pose de abertura', s.initialComposition),
    field('Contexto da ação a seguir (represente só o primeiro instante)', s.visual),
    field('Câmera e enquadramento inicial', s.camera),
    ...fixedDetails(p),
    field('Imagem base e referências', s.referenceNote),
    field('Mudanças autorizadas', s.changes),
    visualLock
  ]);
}

function continuityNotes(project, scene, previous) {
  if (scene.connection !== 'previous') return [];
  if (!previous || previous.status !== 'Aprovada') {
    return ['Aprove a cena anterior antes de usar seu último quadro como referência.'];
  }
  if (!project.sceneMedia?.[previous.id]?.final) {
    return ['Associe o último quadro aprovado em Arquivos da cena anterior ou anexe a cópia aprovada diretamente na IA.'];
  }
  return ['Anexe à IA o último quadro aprovado que está em Arquivos da cena anterior.'];
}

export function videoPrompt(p, scene, previous) {
  const s = { ...scene, ...sceneProduction(scene) };
  const tool = recommendedTool(s), profile = tools[tool];
  const seconds = Math.round(Number(s.seconds) || profile.seconds);
  const speech = String(s.speech || '').trim();
  const generatedSpeech = Boolean(speech) && s.audioMode !== 'silent' && s.audioMode !== 'voice-later';
  const warnings = [];
  const continuity = continuityNotes(p, s, previous);
  const notes = [...continuity];

  if (profile.durations && !profile.durations.includes(seconds)) {
    warnings.push('O modo Frames do Veo 3.1 Lite usa 4, 6 ou 8 s. Ajuste a duração planejada.');
  } else if (profile.range && (seconds < profile.range[0] || seconds > profile.range[1])) {
    warnings.push('A duração prevista está fora da faixa do modelo. Ajuste nos controles da ferramenta.');
  } else if (seconds > profile.seconds && ['grok', 'youtube'].includes(tool)) {
    notes.push('Duração acima do preset de ' + profile.seconds + ' s. Confira o controle da ferramenta ou divida a cena.');
  }
  if (s.audioMode === 'silent' && speech) warnings.push('Há fala escrita, mas o modo está em silêncio. Confira antes de copiar.');
  if (s.audioMode === 'speech' && !speech) warnings.push('Informe a fala exata.');
  if (generatedSpeech && speech.split(/\s+/u).length > Math.floor(seconds * 2.5)) {
    warnings.push('A fala pode não caber naturalmente em ' + seconds + ' s. Divida a fala ou use voz na edição.');
  }

  let audio = 'Sem falas novas ou narração. Bocas em repouso.';
  if (s.audioMode === 'silent') audio = 'Silêncio total, sem fala, música ou ruídos.';
  if (s.audioMode === 'voice-later') audio = 'Sem voz ou música. Mostre reações de quem escuta, com bocas em repouso para inserir a voz na edição.';
  if (generatedSpeech) {
    audio = 'Fala literal em PT-BR' + (s.speaker ? ' de ' + s.speaker : '') + ': “' + speech + '”. Só o falante articula; os demais reagem em silêncio.';
    if (!s.speaker) notes.push('Em uma cena com várias pessoas, preencha “Quem fala” para identificar a voz.');
  }

  if (['flow', 'flow-veo'].includes(tool)) {
    notes.push('Descreva a ação e o movimento de câmera. O quadro inicial já define o visual. Se a sincronia falhar, use “Voz na edição”.');
  }

  const details = [
    field('Ação', s.visual || s.title),
    field('Câmera', s.camera || 'Estável, eixo preservado'),
    ...fixedDetails(p, generatedSpeech),
    field('Composição de abertura', s.initialComposition),
    field('Início', s.referenceNote),
    field('Final desejado', s.endFrame),
    field('Mudanças autorizadas', s.changes),
    audio,
    s.audioMode === 'music-later' && 'Sem música. Trilha na edição.'
  ];

  const detailed = lines(['Vídeo vertical 9:16, ' + seconds + ' s.', profile.direction, opening(s, previous), ...details, visualLock]);
  const concise = lines([
    '9:16, ' + seconds + 's. Anime o quadro enviado em uma tomada.',
    s.connection === 'previous' && 'Inicie no último quadro aprovado com mesma pose, pegada, eixo e luz.',
    s.connection === 'previous' && previous?.status === 'Aprovada' && field('Corte anterior', previous.endFrame),
    ...details,
    'Mesmos rosto, idade, pele, olhos, cabelo, corpo, mãos, roupa, acessórios, luz, cenário e objetos até a ação prevista. Sem textos ou legendas.'
  ]);
  const candidate = profile.chars && detailed.length > profile.chars ? concise : detailed;
  const count = candidate.length;
  const overflow = Boolean(profile.chars && count > profile.chars);
  if (overflow) {
    warnings.push('O prompt tem ' + count + ' caracteres. O limite é ' + profile.chars + '. Resuma as descrições, divida a cena ou escolha outra IA. Nenhum trecho foi cortado.');
  }
  return { tool, text: overflow ? '' : candidate, count, limit: profile.chars ?? null, overflow, warnings, notes, continuity, ready: !warnings.length };
}

export function productionPackage(p, scenes) {
  return {
    format: 'Lumevia audiovisual workbench v1',
    theme: clean(p.operations?.theme, 160),
    continuity: productionFields(p.operations?.production),
    scenes: scenes.map((s, i) => ({
      number: i + 1, title: s.title, seconds: s.seconds,
      imageTool: sceneProduction(s).imageTool,
      imagePrompt: imagePrompt(p, s, scenes[i - 1]),
      video: videoPrompt(p, s, scenes[i - 1]),
      referenceNote: s.referenceNote || '', endFrame: s.endFrame || '',
      voiceForEditing: s.audioMode === 'voice-later' ? s.speech || '' : '',
      variant: s.variant || ''
    })),
    review: reviewPoints,
    assembly: 'Monte as versões aprovadas na ordem das cenas e confira a transição, o áudio, o enquadramento e os quadros de ligação antes da entrega.'
  };
}
