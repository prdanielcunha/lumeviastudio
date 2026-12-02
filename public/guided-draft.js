import{normalizeEffect}from'./effects.js';import{catalog}from'./catalog.js';import{opsFields}from'./operations-model.js';
const text=(s,n)=>String(s??'').trim().slice(0,n);
const fold=s=>s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const label=(s,keys,max)=>{const re=new RegExp('(?:^|[;\\n])\\s*(?:'+keys+')\\s*:\\s*([^;\\n]+)','i');return text(s.match(re)?.[1],max)};
export function guidedDraft(input={},id,now=new Date()){
 const brief=text(input.brief,5000);if(!brief)throw Error('Descreva sua ideia primeiro.');const plain=fold(brief);
 const product=catalog.some(p=>p.name===input.product)?input.product:/\b(video|filme|cinematograf\w*)\b/.test(plain)?(/\b(interativ\w*|varinha|magia|revel\w*|bau|envelope|lanterna|pincel|livro)\b/.test(plain)?'Cinema Experience':'Cinema'):/\b(interativ\w*|varinha|magia|revel\w*|bau|envelope|lanterna|pincel|livro)\b/.test(plain)?'Magic':'Digital';
 const effect=/\bbau\b/.test(plain)?'chest':/\blivro\b/.test(plain)?'book':/\benvelope\b/.test(plain)?'envelope':/\blanterna\b/.test(plain)?'lantern':/\bpincel\b/.test(plain)?'brush':'wand';
 const occasion=/\baniversario\b/.test(plain)?'Aniversário':/\bcasamento\b/.test(plain)?'Casamento':/\bbatizado\b/.test(plain)?'Batizado':/\bformatura\b/.test(plain)?'Formatura':/\bcha de bebe\b/.test(plain)?'Chá de bebê':'';
 const theme=label(brief,'tema|estilo',160)||text(brief.match(/\btema\s+([^,;\n.!]+)/i)?.[1],160);
 const name=label(brief,'nome|nome no convite|evento',120);
 const projectTitle=text(input.projectTitle,120)||label(brief,'projeto',120)||text((occasion||'Convite')+(theme?' · '+theme:''),120);
 const color=/\b(rosa|rosado)\b/.test(plain)?'#f2a8d1':/\b(dourado|ouro)\b/.test(plain)?'#e9c477':/\b(azul|espaco|espacial)\b/.test(plain)?'#74bcff':'#73ffdc';
 const film=product.includes('Cinema')||product.includes('Signature'),interactive=product==='Magic'||product.includes('Experience');
 const scenes=film?[{title:'Abertura e apresentação',seconds:8,visual:'Apresentar o tema e criar expectativa. '+(theme?'Tema: '+theme:''),camera:'Plano de abertura, movimento suave'},{title:'Desenvolvimento da história',seconds:8,visual:'Continuar a narrativa com os mesmos personagens e cenário aprovados.',camera:'Aproximação gradual'},{title:interactive?'Transição para a revelação':'Apresentação do convite',seconds:8,visual:interactive?'Terminar com composição compatível com a interação.':'Mostrar as informações confirmadas do evento.',camera:'Quadro final estável'}]:[];
 return {id,projectTitle,name,age:label(brief,'idade|ocasião|ocasiao',100)||text(brief.match(/\b\d{1,2}\s+anos\b/i)?.[0],100),date:label(brief,'data|data e horário|data e horario',120),venue:label(brief,'local',180),address:label(brief,'endereço|endereco',300),client:label(brief,'cliente',180),gifts:'',dress:'',expires:new Date(now.getTime()+30*86400000).toISOString().slice(0,10),product,price:catalog.find(p=>p.name===product)?.price||0,payment:'Pendente',status:'Rascunho',color,threshold:.65,...normalizeEffect({effect}),video:'',art:'',wand:'',effectVideo:'',mask:'',audio:'',published:false,operations:opsFields({operations:{brief,theme,occasion,scenes:scenes.map((s,i)=>({...s,id:id+'-'+i,status:'Planejada'}))}})}
}
