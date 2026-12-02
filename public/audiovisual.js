// Workflow presets, not provider/API limits or promises of free generations.
// No external request is made by this module. All prompts are prepared locally.
export const tools=Object.freeze({
 youtube:{name:'YouTube Create',url:'https://support.google.com/youtube/answer/16631240?hl=pt-BR',seconds:10,chars:900,help:'Abra o app, importe a imagem e use a geração de vídeo. Selecione a duração disponível.'},
 grok:{name:'Grok Imagine',url:'https://grok.com/',seconds:6,chars:5000,help:'Use a imagem inicial como referência. Gere uma cena por vez e guarde o último frame.'},
 flow:{name:'Google Flow',url:'https://labs.google/fx/tools/flow',seconds:8,chars:null,help:'Use os frames ou elementos disponíveis no modelo selecionado. Importe as referências aprovadas.'},
 gemini:{name:'Gemini',url:'https://gemini.google.com/',seconds:8,chars:null,help:'Selecione o modelo e a duração disponíveis. Envie a imagem de referência autorizada.'},
 other:{name:'Outra ferramenta de vídeo',url:null,seconds:8,chars:null,help:'Confira a duração e as condições do modelo utilizado.'}
});
export const audioModes=['auto','silent','speech','music-later'];
export const clean=(s,n)=>String(s??'').trim().slice(0,n);
export function productionFields(p={}){const v=p||{};return {style:clean(v.style,400),characters:clean(v.characters,800),setting:clean(v.setting,600),props:clean(v.props,400),voice:clean(v.voice,300)}}
export function sceneProduction(s={}){return {speaker:clean(s.speaker,100),tool:Object.hasOwn(tools,s.tool)?s.tool:'auto',audioMode:audioModes.includes(s.audioMode)?s.audioMode:'auto',referenceNote:clean(s.referenceNote,500),endFrame:clean(s.endFrame,500),variant:clean(s.variant,120)}}
export function recommendedTool(s={}){const chosen=sceneProduction(s).tool;if(chosen!=='auto')return chosen;if(s.referenceNote||s.endFrame)return 'flow';return 'youtube'}
const filled=(label,value)=>value?label+': '+value:'';
const lines=arr=>arr.filter(Boolean).join('\n');
const lock=p=>{const b=productionFields(p.operations?.production);return lines([filled('Estilo fixo',b.style),filled('Personagens e figurino',b.characters),filled('Cenário e luz',b.setting),filled('Objetos e posições',b.props),filled('Voz',b.voice)])};
export function imagePrompt(p,s){return lines(['Crie o frame inicial desta cena, vertical 9:16. Cinematográfico, composição legível em celular.',filled('Tema',p.operations?.theme),filled('Cena',s.title),filled('Visual',s.visual),filled('Câmera',s.camera),lock(p),filled('Referência inicial',s.referenceNote),'Preserve rostos, olhos, roupas, proporções, luz e posição dos objetos das referências autorizadas. Não invente objetos nem troque personagens. Sem marcas ou textos sobrepostos; não reproduza personagens protegidos sem licença.'])}
// Compile bounded prompts; never truncate an action, a continuity reference or dialogue.
const compact=v=>String(v??'').trim().replace(/\s+/gu,' ');
const compactField=(label,v)=>v?label+': '+compact(v):'';
export function videoPrompt(p,s){
 const tool=recommendedTool(s),profile=tools[tool],audio=sceneProduction(s).audioMode,seconds=Math.round(Number(s.seconds)||profile.seconds),speech=String(s.speech||'').trim(),speaker=compact(s.speaker),warnings=[];
 if(seconds>profile.seconds)warnings.push('Duração acima do preset de '+profile.seconds+' s. Divida a cena ou ajuste a ferramenta.');
 if(audio==='silent'&&speech)warnings.push('Há fala escrita, mas o modo é silêncio. Confira antes de gerar.');
 if(audio==='speech'&&!speech)warnings.push('Informe a fala exata.');
 if(speech&&audio!=='silent'&&speech.split(/\s+/u).length>Math.floor(seconds*2.5))warnings.push('A fala pode não caber naturalmente em '+seconds+' s. Divida a fala entre cenas sem alterar suas palavras.');
 const audioLine=audio==='silent'?'Silêncio total; ninguém fala nem dubla. Sem música ou ruídos.':speech?'PT-BR, fala literal'+(speaker?' de '+speaker:'')+': “'+speech+'”. Só quem fala mexe os lábios; demais não falam.':'Sem falas, sem narração inventada; bocas sem movimentos de fala.';
 const b=productionFields(p.operations?.production),action=compact(s.visual||s.title),camera=compact(s.camera)||'Plano médio, câmera estável';
 const identity=lines([compactField('Estilo',b.style),compactField('Identidade/roupa',b.characters),compactField('Cenário/luz',b.setting),compactField('Objetos/posição',b.props),audio!=='silent'&&speech?compactField('Voz',b.voice):'']);
 const common='Mantenha rosto, olhos, roupa, escala, luz e objetos da referência. Nada surge, some ou se transforma sem ação prevista. Gestos naturais. Sem novas letras, legendas ou logos.';
 const details=lines([compactField('Ação',action),compactField('Câmera',camera),identity,compactField('Início',s.referenceNote),compactField('Final',s.endFrame),audioLine,audio==='music-later'?'Sem música; trilha na edição.':'',common]);
 const detailed=lines([tool==='youtube'?'Anime a imagem de referência. 9:16, '+seconds+'s. Uma tomada contínua, sem cortes.':tool==='flow'?'Vídeo 9:16, '+seconds+'s. Use o frame inicial aprovado e, quando fornecido, o final; uma tomada contínua.':tool==='grok'?'Anime somente a imagem enviada, 9:16, '+seconds+'s. Uma tomada, sem trocar o enquadramento sem instrução.':'Anime a referência, 9:16, '+seconds+'s. Uma tomada contínua.',details]);
 const short=lines(['Anime a referência. 9:16, '+seconds+'s. Sem cortes.',compactField('Ação',action),compactField('Câmera',camera),identity,compactField('Início',s.referenceNote),compactField('Final',s.endFrame),audioLine,audio==='music-later'?'Sem música.':'','Mesmos rostos, olhos, roupas, escala, luz e objetos. Sem trocas, sumiços, objetos novos, movimentos forçados, textos ou legendas.']);
 // UTF-16 code units are conservative for browser text limits, including emoji.
 const candidate=profile.chars&&detailed.length>profile.chars?short:detailed,count=candidate.length,overflow=!!profile.chars&&count>profile.chars;
 if(overflow)warnings.push('Instruções somam '+count+' caracteres; o limite é '+profile.chars+'. Simplifique a ação ou divida a cena. Nenhum prompt excedente será disponibilizado.');
 return {tool,text:overflow?'':candidate,count,limit:profile.chars,overflow,warnings,ready:!warnings.length};
}
export function productionPackage(p,scenes){return {format:'Lumevia audiovisual workbench v1',theme:clean(p.operations?.theme,160),continuity:productionFields(p.operations?.production),scenes:scenes.map((s,i)=>({number:i+1,title:s.title,seconds:s.seconds,imagePrompt:imagePrompt(p,s),video:videoPrompt(p,s),referenceNote:s.referenceNote||'',endFrame:s.endFrame||'',variant:s.variant||''})),assembly:'Use as versões aprovadas, na ordem das cenas. Confirme transição, áudio, enquadramento 9:16, direitos, textos do convite e último frame de cada cena. Monte no editor escolhido; importe o filme final no projeto. Não publicar automaticamente.'}}
