let active=null;
const element=(tag,text)=>{const e=document.createElement(tag);if(text)e.textContent=text;return e};
export function addVoiceControl(field,container=field?.parentElement){
 if(!field||!container||field.dataset.voiceBound)return;
 field.dataset.voiceBound='true';
 const wrap=element('div');wrap.className='voice-controls';const start=element('button','Falar por voz'),stop=element('button','Concluir fala'),cancel=element('button','Descartar'),apply=element('button','Inserir transcrição'),status=element('span',''),preview=element('div');
 for(const b of [start,stop,cancel,apply]){b.type='button';b.className='button outline'}
 start.setAttribute('aria-label','Falar por voz: '+(field.name||field.id||'descrição'));status.setAttribute('role','status');preview.className='voice-preview';preview.hidden=true;stop.hidden=cancel.hidden=apply.hidden=true;
 wrap.append(start,stop,cancel,apply,status,preview);if(container.tagName==='LABEL')container.after(wrap);else container.append(wrap);
 const Recognition=globalThis.SpeechRecognition||globalThis.webkitSpeechRecognition;
 if(!Recognition){start.onclick=()=>{field.focus();status.textContent='Use o microfone do teclado do celular para ditar neste campo. Reconhecimento direto indisponível neste navegador.'};return}
 let recognizer=null,transcript='',base='',recording=false,seq=0;
 const reset=()=>{seq++;recording=false;stop.hidden=cancel.hidden=apply.hidden=preview.hidden=true;start.disabled=false;transcript='';preview.textContent='';if(active===abort)active=null};
 const abort=()=>{const r=recognizer;recognizer=null;reset();try{r?.abort()}catch{}status.textContent='Ditado descartado.'};
 start.onclick=()=>{
  if(!confirm('Ativar o microfone para ditar? O reconhecimento de fala é feito pelo navegador e pode enviar áudio ao serviço de reconhecimento. A Lumévia não grava o áudio. Você revisará o texto antes de inserir.'))return;
  active?.();active=abort;const token=++seq;base=field.value;transcript='';const r=new Recognition();recognizer=r;r.lang='pt-BR';r.continuous=true;r.interimResults=true;
  recording=true;start.disabled=true;stop.hidden=cancel.hidden=false;apply.hidden=true;preview.hidden=false;preview.textContent='';status.textContent='Ouvindo… fale naturalmente.';
  r.onresult=e=>{if(token!==seq)return;let final='',interim='';for(let i=0;i<e.results.length;i++){const t=e.results[i][0].transcript;if(e.results[i].isFinal)final+=' '+t;else interim+=' '+t}transcript=final.trim();preview.textContent=(final+interim).trim()};
  r.onerror=e=>{if(token!==seq)return;status.textContent='Ditado indisponível ('+e.error+'). Use o microfone do teclado ou tente novamente.';recording=false;start.disabled=false;stop.hidden=true;apply.hidden=!transcript;cancel.hidden=!transcript;if(!transcript)reset()};
  r.onend=()=>{if(token!==seq)return;recording=false;start.disabled=false;stop.hidden=true;preview.textContent=transcript;apply.hidden=!transcript;cancel.hidden=!transcript;status.textContent=transcript?'Revise e insira a transcrição.':'Nenhuma fala reconhecida. Tente novamente.';if(!transcript)reset()};
  try{r.start()}catch{abort();status.textContent='Não foi possível ativar o microfone.'}
 };
 stop.onclick=()=>{if(recording)try{recognizer.stop();status.textContent='Finalizando transcrição…'}catch{abort()}};
 cancel.onclick=abort;
 apply.onclick=()=>{if(recording||!transcript)return;if(!field.isConnected||field.closest('[hidden]')||field.value!==base){abort();status.textContent='O campo mudou. Dite novamente para não inserir em outro projeto.';return}const text=[base.trim(),transcript].filter(Boolean).join(' ');if(field.maxLength>=0&&text.length>field.maxLength){status.textContent='A transcrição excede o limite deste campo. Copie ou edite o texto antes de inserir; nada foi cortado.';return}field.value=text;reset();field.dispatchEvent(new Event('input',{bubbles:true}));status.textContent='Transcrição inserida. Revise antes de salvar.'};
 // Stop if removed/hidden, project changes, or tab leaves. No background listening.
 const observer=new MutationObserver(()=>{if(!field.isConnected){if(active===abort)abort();observer.disconnect()}else if(active===abort&&(field.closest('[hidden]')||field.value!==base))abort()});
 observer.observe(document.body,{subtree:true,childList:true,attributes:true,attributeFilter:['hidden']});
}
export function stopVoice(){active?.()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});addEventListener('pagehide',stopVoice);
