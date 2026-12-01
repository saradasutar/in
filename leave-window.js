/* Date-only planning helper. No leave eligibility or office policy inference. */
(function(root){
 'use strict';
 const DAY=86400000;
 function day(value){
  if(!/^202[67]-(0[1-9]|1[0-2])-([0-2][0-9]|3[01])$/.test(value||''))throw Error('Choose a date in 2026 or 2027.');
  const [y,m,d]=value.split('-').map(Number),date=new Date(Date.UTC(y,m-1,d));
  if(date.getUTCFullYear()!==y||date.getUTCMonth()!==m-1||date.getUTCDate()!==d)throw Error('Choose a valid date.');
  return date;
 }
 function plan(start,end,holidays,localHolidays=[],saturdayWorking=false){
  const first=day(start),last=day(end),span=Math.round((last-first)/DAY)+1;
  if(span<1)throw Error('End date must be on or after start date.');
  if(span>366)throw Error('Choose a period of at most 366 days.');
  const indexed=new Map();
  for(const h of holidays){if(h?.date){const prior=indexed.get(h.date);indexed.set(h.date,{...h,name:prior&&prior.name!==h.name?prior.name+' / '+h.name:h.name,kind:'DoPT compulsory'});}}
  for(const h of localHolidays){if(h?.date&&!indexed.has(h.date))indexed.set(h.date,{...h,kind:'Bengaluru 2026 closed'});}
  let weekends=0,closed=0,leaveDays=0;const events=[];
  for(let i=0;i<span;i++){
   const date=new Date(+first+i*DAY),key=date.toISOString().slice(0,10),weekend=date.getUTCDay()===0||(!saturdayWorking&&date.getUTCDay()===6),holiday=indexed.get(key);
   if(weekend)weekends++;else if(holiday)closed++;else leaveDays++;
   if(holiday)events.push({date:key,name:holiday.name,kind:holiday.kind,fallsOnWeekend:weekend});
  }
  return {span,weekends,closed,leaveDays,events};
 }
 const api={plan};
 if(typeof module==='object'&&module.exports)module.exports=api;else root.IndiaLeaveWindow=api;
})(typeof globalThis!=='undefined'?globalThis:this);
