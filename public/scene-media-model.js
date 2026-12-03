import{validId}from'./model.js';
export const validSceneId=v=>typeof v==='string'&&/^[A-Za-z0-9_-]{1,80}$/.test(v);
export const slots=Object.freeze({initial:{label:'Imagem inicial',kind:'image'},clip:{label:'Vídeo da cena',kind:'video'},final:{label:'Último quadro',kind:'image'},audio:{label:'Áudio / trilha',kind:'audio'}});
export function sceneBindings(project,scene){if(!validSceneId(scene))return {};const raw=project?.sceneMedia?.[scene];return Object.fromEntries(Object.keys(slots).filter(k=>validId(raw?.[k]||'')).map(k=>[k,raw[k]]))}
export function canAttach(projectId,asset,slot){return !!(Object.hasOwn(slots,slot)&&validId(projectId||'')&&asset?.projectId===projectId&&validId(asset?.id||'')&&({image:['image/png','image/jpeg','image/webp'],video:['video/mp4'],audio:['audio/mpeg']}[slots[slot].kind]).includes(asset.mime))}
export function nextBinding(projectId,asset,slot){if(!canAttach(projectId,asset,slot))throw Error('Arquivo incompatível ou de outro projeto.');return asset.id}
export function sceneProgress(p,s,assets){const refs=sceneBindings(p,s.id);return Object.keys(slots).map(k=>({slot:k,id:refs[k]||'',available:assets.some(a=>a.id===refs[k]&&canAttach(p.id,a,k))}))}
