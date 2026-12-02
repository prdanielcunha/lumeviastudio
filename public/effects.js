export const effectCatalog=Object.freeze({
wand:{title:'Varinha luminosa',kind:'drag',instruction:'Arraste a ponta da varinha para revelar o convite'},
lantern:{title:'Lanterna',kind:'drag',instruction:'Arraste o feixe de luz para descobrir o convite'},
brush:{title:'Pincel mágico',kind:'drag',instruction:'Deslize o pincel para revelar a história'},
chest:{title:'O segredo do baú',kind:'tap',instruction:'Toque para abrir o baú e descobrir o convite',action:'Abrir o baú'},
book:{title:'Livro encantado',kind:'tap',instruction:'Toque para abrir o livro e descobrir a história',action:'Abrir o livro'},
envelope:{title:'Uma carta especial',kind:'tap',instruction:'Toque para romper o lacre e revelar a surpresa',action:'Abrir o envelope'}
});
const bounded=(v,fallback,min,max)=>v!==''&&v!==null&&v!==undefined&&Number.isFinite(Number(v))?Math.min(max,Math.max(min,Number(v))):fallback;
export function normalizeEffect(cfg={}){return {effect:Object.hasOwn(effectCatalog,cfg.effect)?cfg.effect:'wand',objectScale:bounded(cfg.objectScale,46,20,80),objectAngle:bounded(cfg.objectAngle,62,-180,180),anchorX:bounded(cfg.anchorX,5,0,100),anchorY:bounded(cfg.anchorY,90,0,100),brushSize:bounded(cfg.brushSize,22,8,40),intensity:bounded(cfg.intensity,70,0,100),particles:cfg.particles==='off'?'off':'on'}}