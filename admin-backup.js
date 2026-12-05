/* Portable public settings backup. Deliberately excludes auth tokens and visit data. */
(function(root){
 'use strict';
 function fail(message){throw Error(message);}
 function text(value,max,label){if(typeof value!=='string'||value.length>max)fail('Invalid '+label+'.');return value.trim();}
 function link(value,label,calendar=false){const raw=text(value||'',600,label);if(!raw)return '';let url;try{url=new URL(raw);}catch{fail('Invalid '+label+' URL.');}if(url.protocol!=='https:'||url.username||url.password||calendar&&url.hostname!=='calendar.google.com')fail('Use a valid HTTPS '+label+' URL'+(calendar?' from calendar.google.com':'')+'.');return url.href;}
 function validate(source){
  if(!source||typeof source!=='object'||source.format!=='india-tools-public-settings'||source.version!==1)fail('This is not an India Tools settings backup.');
  const n=source.notice;
  if(!n||typeof n!=='object'||typeof n.enabled!=='boolean'||!['Notice','Quote of the day','Announcement'].includes(n.label)||!['slow','normal','fast'].includes(n.speed))fail('Invalid notice settings.');
  const notice={enabled:n.enabled,label:n.label,text:text(n.text,1000,'notice text'),link:link(n.link,'notice link'),speed:n.speed};
  if(notice.enabled&&!notice.text)fail('An enabled notice needs text.');
  if(!Array.isArray(source.calendars)||source.calendars.length>20)fail('A backup can contain at most 20 calendars.');
  const seen=new Set(),calendars=source.calendars.map((c,index)=>{
   if(!c||typeof c!=='object')fail('Invalid calendar '+(index+1)+'.');
   const id=text(c.id,80,'calendar ID');if(!/^[A-Za-z0-9_-]+$/.test(id)||seen.has(id))fail('Invalid or duplicate calendar ID.');seen.add(id);
   const year=Number(c.year);if(!Number.isInteger(year)||year<2000||year>2100)fail('Invalid calendar year.');
   const entry={id,year,title:text(c.title,120,'calendar title'),jurisdiction:text(c.jurisdiction,120,'jurisdiction'),pdf:link(c.pdf,'PDF link'),google:link(c.google,'Google Calendar link',true)};
   if(!entry.title||!entry.pdf&&!entry.google)fail('Each calendar needs a title and at least one link.');
   return entry;
  });
  return {notice,calendars};
 }
 function make(notice,calendars){const snapshot={format:'india-tools-public-settings',version:1,exportedAt:new Date().toISOString(),notice,calendars};const checked=validate(snapshot);return {...snapshot,...checked};}
 const api={validate,make};if(typeof module==='object'&&module.exports)module.exports=api;else root.IndiaAdminBackup=api;
})(typeof globalThis!=='undefined'?globalThis:this);
