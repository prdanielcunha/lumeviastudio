export function scenePrompt(project,scene){
const lines=[`Formato: ${project.ratio||'9:16'}. Duração-alvo: ${scene.duration||8}s.`,project.continuity&&'Continuidade obrigatória: '+project.continuity,scene.visual&&'Cena: '+scene.visual,scene.camera&&'Câmera e luz: '+scene.camera,scene.dialogue&&'Fala exata: '+scene.dialogue,scene.audio&&'Som: '+scene.audio,scene.reference&&'Referência visual autorizada: '+scene.reference,scene.notes&&'Restrições: '+scene.notes];
if(scene.bridge&&project.transition)lines.push('Frame de transição: '+project.transition);
lines.push('Preservar identidade, escala, posição dos objetos e iluminação entre quadros. Movimento natural, sem objetos surgindo do nada, sem texto ou marca d’água na imagem. Se houver fala, somente quem fala move os lábios.');
return lines.filter(Boolean).join('\n');
}
export function stats(scenes){return {count:scenes.length,duration:scenes.reduce((sum,s)=>sum+(Number(s.duration)||0),0),approved:scenes.filter(s=>s.status==='Aprovada').length}}
export const emptyScene=()=>({id:crypto.randomUUID(),title:'Nova cena',duration:8,tool:'Flow',status:'Planejada',visual:'',camera:'',dialogue:'',audio:'',reference:'',notes:'',output:'',bridge:false});