import {HttpError} from './core.mjs';
export const MARKETING_EVENTS=Object.freeze(['visit','film_started','film_completed','reveal_completed','pricing_viewed','catalog_opened','quote_started','whatsapp_clicked']);
export function makeMarketingCollector({enabled=false,now=Date.now,log=entry=>console.info(JSON.stringify(entry))}={}){
  let minute=-1,day=-1,minuteCount=0,dayCount=0;
  return {
    enabled,
    accept(origin,body){
      if(!enabled)throw new HttpError(404,'Medição desativada.');
      if(origin!=='https://lumevia.millionsnest.com')throw new HttpError(403,'Origem inválida.');
      if(!body||typeof body!=='object'||Array.isArray(body)||Object.keys(body).length!==2||body.version!==1||!MARKETING_EVENTS.includes(body.event))throw new HttpError(400,'Evento inválido.');
      const t=now(),m=Math.floor(t/60000),d=Math.floor(t/86400000);
      if(m!==minute){minute=m;minuteCount=0}
      if(d!==day){day=d;dayCount=0}
      if(minuteCount>=60||dayCount>=3000)throw new HttpError(429,'Limite de medição.');
      minuteCount++;dayCount++;
      // Bounded, allowlisted event only. Never log body, referrer, IP, user or form fields.
      log({severity:'INFO',message:'LUMEVIA_MARKETING_EVENT',event:body.event,version:1});
    }
  };
}
