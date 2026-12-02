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
export function sceneProduction(s={}){return {tool:Object.hasOwn(tools,s.tool)?s.tool:'auto',audioMode:audioModes.includes(s.audioMode)?s.audioMode:'auto',referenceNote:clean(s.referenceNote,500),endFrame:clean(s.endFrame,500),variant:clean(s.variant,120)}}
export function recommendedTool(s={}){const chosen=sceneProduction(s).tool;if(chosen!=='auto')return chosen;if(s.referenceNote||s.endFrame)return 'flow';return 'youtube'}
const filled=(label,value)=>value?label+': '+value:'';
const lines=arr=>arr.filter(Boolean).join('\n');
const lock=p=>{const b=productionFields(p.operations?.production);return lines([filled('Estilo fixo',b.style),filled('Personagens e figurino',b.characters),filled('Cenário e luz',b.setting),filled('Objetos e posições',b.props),filled('Voz',b.voice)])};
export function imagePrompt(p,s){return lines(['Crie o frame inicial desta cena, vertical 9:16. Cinematográfico, composição legível em celular.',filled('Tema',p.operations?.theme),filled('Cena',s.title),filled('Visual',s.visual),filled('Câmera',s.camera),lock(p),filled('Referência inicial',s.referenceNote),'Preserve rostos, olhos, roupas, proporções, luz e posição dos objetos das referências autorizadas. Não invente objetos nem troque personagens. Sem marcas ou textos sobrepostos; não reproduza personagens protegidos sem licença.'])}
export function videoPrompt(p,s){const profile=tools[recommendedTool(s)],audio=sceneProduction(s).audioMode,seconds=Math.round(Number(s.seconds)||profile.seconds),speech=String(s.speech||'').trim();const warnings=[];
if(seconds>profile.seconds)warnings.push('Duração acima do preset de '+profile.seconds+' s. Divida a cena ou ajuste conforme o modelo disponível.');
if(audio==='silent'&&speech)warnings.push('Há fala escrita, mas o modo é silêncio. Confira antes de gerar.');
if(audio==='speech'&&!speech)warnings.push('O modo de fala exige que você informe a fala exata.');
const audioLine=audio==='silent'?'Silêncio absoluto, sem voz, música ou ruídos.':speech?'Fala exata em português brasileiro: '+speech+'. Apenas quem fala move a boca, sem falas extras.':audio==='speech'?'Não invente falas.':'Sem fala inventada.';
const text=lines(['Vertical 9:16, '+seconds+' s. Anime a imagem inicial. '+(s.visual||s.title||'Siga a cena planejada.'),filled('Câmera',s.camera),lock(p),filled('Frame inicial',s.referenceNote),filled('Frame final',s.endFrame),audioLine,audio==='music-later'?'Sem música; inserir trilha na edição.':'','Preserve rosto, roupa, cenário, escala e posição dos objetos. Movimento natural. Sem texto, legenda, duplicação ou objetos surgindo do nada.']);
const count=[...text].length;if(profile.chars&&count>profile.chars)warnings.push('Prompt com '+count+' caracteres, acima do preset de '+profile.chars+'. Resuma a direção visual ou divida a cena; a fala não será cortada.');
return {tool:recommendedTool(s),text,count,warnings,ready:!warnings.length}
}
export function productionPackage(p,scenes){return {format:'Lumevia audiovisual workbench v1',theme:clean(p.operations?.theme,160),continuity:productionFields(p.operations?.production),scenes:scenes.map((s,i)=>({number:i+1,title:s.title,seconds:s.seconds,imagePrompt:imagePrompt(p,s),video:videoPrompt(p,s),referenceNote:s.referenceNote||'',endFrame:s.endFrame||'',variant:s.variant||''})),assembly:'Use as versões aprovadas, na ordem das cenas. Confirme transição, áudio, enquadramento 9:16, direitos, textos do convite e último frame de cada cena. Monte no editor escolhido; importe o filme final no projeto. Não publicar automaticamente.'}}
