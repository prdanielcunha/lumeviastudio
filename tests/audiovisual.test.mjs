import test from'node:test';import assert from'node:assert/strict';import{videoPrompt,imagePrompt,productionPackage,productionFields}from'../public/audiovisual.js';import{opsFields,cloneProject,templateFrom}from'../public/operations-model.js';import{publicFields}from'../public/model.js';
const p={id:'p',name:'Privado',client:'Cliente segredo',operations:{theme:'Bosque',production:{characters:'Rosto A, roupa azul',setting:'Mesmo bosque',props:'Lanterna sobre a mesa'},scenes:[{id:'s',title:'Abertura',seconds:8,visual:'Caminha devagar',speech:'Olá, amigos!',tool:'youtube',referenceNote:'Frame aprovado'}]}};
test('preserva a fala, referências e perfil escolhido',()=>{const s=opsFields(p).scenes[0],v=videoPrompt(p,s);assert.equal(v.tool,'youtube');assert(v.text.includes('Olá, amigos!'));assert(v.text.includes('Rosto A, roupa azul'));assert(v.text.includes('Frame aprovado'));assert(v.ready);assert(imagePrompt(p,s).includes('9:16'));assert(!JSON.stringify(productionPackage(p,[s])).includes('Cliente segredo'))});
test('limites do preset avisam sem cortar fala e silêncio conflitante exige revisão',()=>{const v=videoPrompt(p,{...p.operations.scenes[0],seconds:11,visual:'x'.repeat(1000),audioMode:'silent'});assert(!v.ready);assert.equal(v.warnings.length,2);assert(v.notes.some(note=>note.includes('Duração acima')));assert.equal(v.text,'');assert(v.overflow);assert.equal(videoPrompt(p,{seconds:8,referenceNote:'Último frame'}).tool,'flow');assert(!videoPrompt(p,{seconds:8,audioMode:'speech'}).ready)});
test('referências privadas não passam à publicação, cópia ou modelo',()=>{const q=cloneProject(p,'new');assert.equal(q.operations.production.characters,'');assert.equal(q.operations.scenes[0].referenceNote,'');assert.equal(publicFields(p).operations,undefined);assert(!JSON.stringify(templateFrom(p,'t','Modelo')).includes('Rosto A'));assert.equal(productionFields({style:'x'.repeat(500)}).style.length,400)});

test('YouTube Create never exposes more than 900 UTF-16 chars, including package exports',()=>{const scene={...opsFields(p).scenes[0],visual:'x'.repeat(1300),speech:'Fala exatamente assim.'};const v=videoPrompt(p,scene);assert.equal(v.text,'');assert(v.overflow);assert.equal(productionPackage(p,[scene]).scenes[0].video.text,'');for(let n=0;n<1000;n+=13){const v=videoPrompt(p,{...scene,visual:'a'.repeat(n)});assert(v.text.length<=900);if(v.text)assert(v.text.includes(scene.speech))}});test('fala, silêncio, continuidade e fumaça não são inventados nem cortados',()=>{const v=videoPrompt({}, {tool:'youtube',seconds:10,visual:'Personagem fica na mesma posição; fumaça cobre 100% da tela inclusive cantos, chroma key intacto.',camera:'Câmera fixa',audioMode:'silent'});assert(v.ready);assert(v.text.includes('100% da tela inclusive cantos'));assert(v.text.includes('Silêncio total'));assert(v.text.includes('Câmera fixa'));assert(!videoPrompt({}, {tool:'youtube',seconds:6,speech:'palavra '.repeat(40)}).ready)});
test('perfis independentes alteram instruções e preservam as referências fixas', () => {
  const scene = { ...opsFields(p).scenes[0], imageTool: 'gemini', tool: 'seedance', changes: 'Somente a lanterna acende' };
  const image = imagePrompt(p, scene);
  const video = videoPrompt(p, scene);
  assert.match(image, /imagens adicionais somente para a função indicada/);
  assert.match(imagePrompt(p, { ...scene, imageTool: 'chatgpt' }), /área solicitada/);
  assert.match(video.text, /ordem ação do personagem, movimento de câmera e som/);
  for (const prompt of [image, video.text]) {
    assert.match(prompt, /Rosto A, roupa azul/);
    assert.match(prompt, /mãos, dedos, lateralidade, pegada/);
    assert.match(prompt, /Somente a lanterna acende/);
  }
  assert.equal(opsFields({ operations: { scenes: [scene] } }).scenes[0].imageTool, 'gemini');
  assert.equal(opsFields(p).scenes[0].imageTool, 'chatgpt');
});

test('continuação usa o estado aprovado e voz na edição preserva a fala fora do prompt de vídeo', () => {
  const previous = { ...opsFields(p).scenes[0], status: 'Aprovada', endFrame: 'Lanterna na mão esquerda' };
  const next = { ...previous, id: 'next', connection: 'previous', tool: 'flow-veo', audioMode: 'voice-later' };
  const pkg = productionPackage(p, [previous, next]);
  assert.match(pkg.scenes[1].video.text, /Estado no corte anterior: Lanterna na mão esquerda/);
  assert.match(pkg.scenes[1].imagePrompt, /Estado no corte anterior: Lanterna na mão esquerda/);
  assert.doesNotMatch(pkg.scenes[1].video.text, /Olá, amigos!/);
  assert.equal(pkg.scenes[1].voiceForEditing, 'Olá, amigos!');
  assert.doesNotMatch(videoPrompt(p, { ...next, connection: 'new' }, previous).text, /Estado no corte anterior/);
  assert.doesNotMatch(imagePrompt(p, next, { ...previous, status: 'Revisar' }), /Estado no corte anterior/);
  assert(!videoPrompt(p, { ...next, seconds: 5 }, previous).ready);
});
