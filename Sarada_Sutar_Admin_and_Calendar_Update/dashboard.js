/* Sarada Sutar — public dashboard. */
'use strict';
const $ = id => document.getElementById(id), Core = window.IndiaTools;
const icons = {
  home:'M3 10 12 3l9 7M5 9v12h5v-7h4v7h5V9',
  grid:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
  calendar:'M5 5h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM7 3v4M17 3v4M3 11h18M7 15h2M15 15h2',
  book:'M4 3h13a2 2 0 0 1 2 2v16H6a3 3 0 0 1-3-3V5a2 2 0 0 1 1-2ZM3 17h16M7 7h8M7 11h6',
  lock:'M6 10h12a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-7a2 2 0 0 1 2-2ZM8 10V7a4 4 0 0 1 8 0v3M12 14v3',
  arrow:'M5 12h14M13 6l6 6-6 6', left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',
  moon:'M20 14a8 8 0 0 1-10-10A9 9 0 1 0 20 14Z',sun:'M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z',
  bell:'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9ZM10 21h4',search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0ZM15 15l6 6',
  shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3ZM8 12l3 3 5-6',close:'m6 6 12 12M6 18 18 6',
  star:'m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z',
  days:'M3 8h18M7 4 3 8l4 4M21 16H3m14-4 4 4-4 4',percent:'M5 19 19 5M9 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM19 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
  age:'M4 11h16v10H4zM4 15c2 3 4-3 6 0s4-3 6 0 4 0 4 0M8 7v4M12 7v4M16 7v4M8 3v1M12 3v1M16 3v1',
  shift:'M4 5h16v15H4zM8 3v4M16 3v4M4 10h16M9 15h6M12 12v6',
  ruler:'m3 16 13-13 5 5L8 21l-5-5ZM8 11l3 3M12 7l3 3M5 14l3 3M15 4l3 3',
  trend:'m3 17 6-6 4 4 8-10M15 5h6v6',text:'M4 5h16M12 5v15M8 20h8M4 5v3M20 5v3',
  numbers:'M9 3 7 21M17 3l-2 18M3 9h18M2 15h18',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 7v5l4 2'
};
function icon(name){const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');for(const [k,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':'1.7','stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':'true',focusable:'false',class:'glyph'}))svg.setAttribute(k,v);const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',icons[name]||icons.grid);svg.append(path);return svg;}
document.querySelectorAll('[data-icon]').forEach(el=>el.replaceWith(icon(el.dataset.icon)));
const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
function scrollToElement(el){el.scrollIntoView({behavior:reduceMotion.matches||document.body.classList.contains('reduced-motion')?'instant':'smooth',block:'start'});}
function readStore(key,fallback){try{return JSON.parse(localStorage.getItem(key))??fallback;}catch{return fallback;}}
function writeStore(key,value){try{localStorage.setItem(key,JSON.stringify(value));return true;}catch{$('personalStatus').textContent='Browser storage is unavailable. Choices will last for this open page.';return false;}}
let view=readStore('india-view',{});if(!view||typeof view!=='object'||Array.isArray(view))view={};
function applyView(){document.body.classList.toggle('dark',view.theme==='dark');document.body.classList.toggle('large-text',view.size==='large');document.body.classList.toggle('high-contrast',!!view.contrast);document.body.classList.toggle('reduced-motion',!!view.motion);$('textSize').value=view.size==='large'?'large':'normal';$('contrast').checked=!!view.contrast;$('lessMotion').checked=!!view.motion;const dark=view.theme==='dark';$('themeToggle').setAttribute('aria-pressed',String(dark));$('themeToggle').setAttribute('aria-label',dark?'Use light theme':'Use dark theme');$('themeToggle').replaceChildren(icon(dark?'sun':'moon'));const label=document.createElement('span');label.id='themeLabel';label.textContent=dark?'Light mode':'Dark mode';$('themeToggle').append(label);$('welcome').classList.toggle('compact',!!view.compact);$('welcomeToggle').textContent=view.compact?'Expand welcome':'Compact view';$('welcomeToggle').setAttribute('aria-expanded',String(!view.compact));$('welcomeDetails').hidden=!!view.compact;}
applyView();
$('themeToggle').onclick=()=>{view.theme=view.theme==='dark'?'light':'dark';applyView();writeStore('india-view',view);};
$('welcomeToggle').onclick=()=>{view.compact=!view.compact;applyView();writeStore('india-view',view);};
for(const id of ['textSize','contrast','lessMotion'])$(id).onchange=()=>{Object.assign(view,{size:$('textSize').value,contrast:$('contrast').checked,motion:$('lessMotion').checked});applyView();writeStore('india-view',view);};
$('resetView').onclick=()=>{view={};applyView();writeStore('india-view',view);};
function localISO(d=new Date()){return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
const number=n=>Object.is(n,-0)?'0':n!==0&&(Math.abs(n)<1e-8||Math.abs(n)>=1e15)?n.toExponential(8):n.toLocaleString('en-IN',{maximumFractionDigits:8});
const today=localISO(), dateField=(id,label)=>({id,label,type:'date',min:'1900-01-01',max:'2100-12-31'}), numField=(id,label,extra={})=>({id,label,type:'number',step:'any',...extra});
const definitions=[
 {id:'calendar',title:'Monthly calendar',category:'Dates',icon:'calendar',description:'A little space to plan. Browse, share or print any month.',keywords:'english gregorian planner print month year',action:'Open calendar'},
 {id:'dates',title:'Days between dates',category:'Dates',icon:'days',description:'Find the distance between two dates, down to the day.',keywords:'duration difference elapsed gap time',action:'Count days',fields:[dateField('start','Start date'),dateField('end','End date')],example:{start:'2026-01-01',end:'2026-02-01'},help:'Elapsed calendar days, excluding the start date. End must be on or after start. Calculations use date-only values, so daylight-saving changes do not add or remove a day.',calculate:v=>{const n=Core.days(v.start,v.end);if(n<0)throw Error('End date must be on or after start date.');return number(n)+' '+(n===1?'day':'days');}},
 {id:'percent',title:'Percentage calculator',category:'Numbers',icon:'percent',description:'Quick percentages for amounts big, small and in between.',keywords:'math amount portion per cent fraction',action:'Find a percentage',fields:[numField('rate','Percentage (%)'),numField('amount','Of amount')],example:{rate:'15',amount:'2400'},help:'Result = percentage ÷ 100 × amount. Results are rounded to a maximum of 8 decimal places.',calculate:v=>number(Core.percentage(v.rate,v.amount))},
 {id:'age',title:'Age calculator',category:'Dates',icon:'age',description:'Years, months and days, on any date you choose.',keywords:'birthday birth years old dob',action:'Calculate age',fields:[dateField('birth','Date of birth'),dateField('asOf','Age on this date')],defaults:{asOf:today},example:{birth:'2000-02-29',asOf:'2026-02-28'},help:'Calendar-month convention: a missing day is clamped to the last day of the month, so 29 February anniversaries use 28 February in non-leap years. This is a date tool, not an official eligibility determination.',calculate:v=>{const a=Core.age(v.birth,v.asOf);return `${a.years} years, ${a.months} months, ${a.days} days\n${number(a.totalDays)} total days`; }},
 {id:'date-shift',title:'Add or subtract days',category:'Dates',icon:'shift',description:'Move a date forward or back without counting squares.',keywords:'date arithmetic addition subtraction future past',action:'Find a date',fields:[dateField('base','Starting date'),numField('offset','Days to add (negative to subtract)',{step:'1'})],defaults:{base:today},example:{base:'2026-12-20',offset:'14'},help:'Adds calendar days, including weekends and holidays. Inputs and results must be within 1900–2100.',calculate:v=>{const s=Core.shift(v.base,v.offset);return Core.date(s).toLocaleDateString('en-IN',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long',year:'numeric'})+'\n'+s;}},
 {id:'units',title:'Unit converter',category:'Utility',icon:'ruler',description:'Length, weight and temperature. A familiar answer in another unit.',keywords:'metres meters feet inches km miles kg grams pounds celsius fahrenheit kelvin convert measurement',action:'Convert units',fields:[{id:'category',label:'Measurement',type:'select',options:{length:'Length',mass:'Weight / mass',temperature:'Temperature'}},numField('value','Value'),{id:'from',label:'From',type:'select',options:{}},{id:'to',label:'To',type:'select',options:{}}],example:{category:'length',value:'1',from:'km',to:'mi'},help:'Uses standard unit definitions. Rounded results may use scientific notation for very small or large values. Temperature values below absolute zero are rejected.',calculate:v=>number(Core.convert(v.value,v.category,v.from,v.to))+' '+Core.units[v.category][v.to][0]},
 {id:'change',title:'Percentage change',category:'Numbers',icon:'trend',description:'See how much a number has grown or fallen.',keywords:'increase decrease growth comparison difference percent',action:'Compare values',fields:[numField('before','Starting value',{min:'0',hint:'Must be above zero.'}),numField('after','New value',{min:'0'})],example:{before:'800',after:'1000'},help:'Change = (new − starting) ÷ starting × 100. Uses a positive starting value and a non-negative new value; percentage change from zero is undefined.',calculate:v=>{const n=Core.change(v.before,v.after);return n===0?'No change (0%)':number(Math.abs(n))+'% '+(n>0?'increase':'decrease');}},
 {id:'text',title:'Text studio',category:'Text',icon:'text',description:'Count words, change case and tidy up your text.',keywords:'word character letter count uppercase lowercase whitespace clean editor',action:'Work with text',fields:[{id:'text',label:'Your text',type:'textarea',full:true}],example:{text:'A little clarity, every day.\n\nSmall tools.  More possibilities.'},help:'Counts words, visible characters including spaces, and lines. Language-dependent counts may vary between browsers. Text never leaves this page and is not saved.',calculate:v=>{const s=Core.textStats(v.text);return `${s.words} words · ${s.chars} characters · ${s.lines} lines`; }},
 {id:'numbers',title:'Number formatter',category:'Numbers',icon:'numbers',description:'Lakhs and crores, or millions. Get the commas right.',keywords:'indian international lakh crore million billion digit comma format',action:'Format a number',fields:[{id:'value',label:'Number without commas',type:'text',inputmode:'decimal',full:true}],example:{value:'12345678.90'},help:'Formats the same number in Indian and international grouping. Keeps up to 30 whole digits and 12 decimal places without rounding.',calculate:v=>'Indian: '+Core.formatNumber(v.value,'en-IN')+'\nInternational: '+Core.formatNumber(v.value,'en-US')},
 {id:'countdown',title:'Days until a date',category:'Dates',icon:'clock',description:'How far away is your next milestone? Find out in a tap.',keywords:'countdown remaining days until event deadline',action:'Start counting',fields:[dateField('target','Target date'),dateField('from','Count from')],defaults:{from:today},example:{from:'2026-11-07',target:'2027-01-01'},help:'Counts whole calendar days from the selected date, initially your device’s local date. This is not a live hours-and-minutes timer.',calculate:v=>{const n=Core.days(v.from,v.target);return n===0?'The dates are the same.':number(Math.abs(n))+' '+(Math.abs(n)===1?'day':'days')+(n>0?' to go':' before the starting date');}},
 {id:'gst',title:'GST calculator',category:'Numbers',icon:'percent',description:'Work out GST on an amount, including tax or tax-inclusive prices.',keywords:'goods services tax invoice cgst sgst igst taxable inclusive exclusive',action:'Calculate GST',fields:[numField('amount','Amount (₹)',{min:'0'}),numField('rate','GST rate (%)',{min:'0',max:'100'}),{id:'mode',label:'Amount type',type:'select',options:{exclusive:'Add GST to amount',inclusive:'GST already included'}}],example:{amount:'10000',rate:'18',mode:'exclusive'},help:'A simple arithmetic helper. Confirm the applicable GST rate and tax treatment for your transaction with the relevant official guidance.',calculate:v=>{const amount=Number(v.amount),rate=Number(v.rate);if(!Number.isFinite(amount)||amount<0||!Number.isFinite(rate)||rate<0||rate>100)throw Error('Enter a valid amount and GST rate from 0 to 100.');const base=v.mode==='inclusive'?amount/(1+rate/100):amount;const tax=base*rate/100;const total=v.mode==='inclusive'?amount:base+tax;return 'Taxable value: ₹'+number(base)+'\\nGST ('+number(rate)+'%): ₹'+number(tax)+'\\nTotal amount: ₹'+number(total);}},
 {id:'emi',title:'Loan EMI calculator',category:'Numbers',icon:'trend',description:'Estimate monthly EMI, total interest and total repayment.',keywords:'loan home car personal finance repayment instalment interest',action:'Calculate EMI',fields:[numField('principal','Loan amount (₹)',{min:'1'}),numField('rate','Annual interest rate (%)',{min:'0',max:'100'}),numField('years','Loan tenure (years)',{min:'0.1',max:'50'})],example:{principal:'2500000',rate:'8.5',years:'20'},help:'Estimate only. Actual lender EMI may differ due to fees, rate resets, dates and rounding.',calculate:v=>{const p=Number(v.principal),annual=Number(v.rate),years=Number(v.years);if(!Number.isFinite(p)||p<=0||!Number.isFinite(annual)||annual<0||annual>100||!Number.isFinite(years)||years<=0||years>50)throw Error('Enter a valid loan amount, rate and tenure.');const n=Math.round(years*12),r=annual/1200,emi=r===0?p/n:p*r*Math.pow(1+r,n)/(Math.pow(1+r,n)-1),paid=emi*n;return 'Monthly EMI: ₹'+number(emi)+'\\nTotal interest: ₹'+number(paid-p)+'\\nTotal repayment: ₹'+number(paid)+'\\nNumber of instalments: '+n;}},
 {id:'interest',title:'Simple interest calculator',category:'Numbers',icon:'percent',description:'Calculate simple interest and maturity value for a chosen period.',keywords:'principal rate time deposit borrowing interest maturity',action:'Calculate interest',fields:[numField('principal','Principal (₹)',{min:'0'}),numField('rate','Annual rate (%)',{min:'0',max:'100'}),numField('years','Period (years)',{min:'0',max:'100'})],example:{principal:'100000',rate:'7',years:'3'},help:'Simple interest = principal × annual rate × time. This does not calculate compound interest or product-specific tax.',calculate:v=>{const p=Number(v.principal),r=Number(v.rate),y=Number(v.years);if(!Number.isFinite(p)||p<0||!Number.isFinite(r)||r<0||r>100||!Number.isFinite(y)||y<0||y>100)throw Error('Enter valid non-negative values.');const interest=p*r*y/100;return 'Simple interest: ₹'+number(interest)+'\\nTotal amount: ₹'+number(p+interest);}}
,
 {id:'salary-estimate',title:'Monthly salary estimator',category:'Utility',icon:'trend',description:'Estimate gross and take-home salary from your own allowance and deduction rates.',keywords:'central government employee basic pay da dearness allowance hra transport allowance deductions salary take home gross',action:'Estimate salary',fields:[numField('basic','Basic pay (₹)',{min:'1'}),numField('da','DA rate (%)',{min:'0',max:'200'}),numField('hra','HRA rate (%)',{min:'0',max:'100'}),numField('ta','Other monthly allowances (₹)',{min:'0'}),numField('deductions','Total monthly deductions (₹)',{min:'0'})],example:{basic:'56100',da:'0',hra:'0',ta:'0',deductions:'0'},help:'Illustrative estimate only. Enter the DA and HRA rates applicable to your own posting and date, plus all other allowances/deductions. It does not determine eligibility, tax, NPS/GPF, CGHS, licence fee or official payroll. Verify rates against current Department of Expenditure and department orders.',calculate:v=>{const basic=Number(v.basic),da=Number(v.da),hra=Number(v.hra),other=Number(v.ta),ded=Number(v.deductions);if(![basic,da,hra,other,ded].every(Number.isFinite)||basic<=0||da<0||da>200||hra<0||hra>100||other<0||ded<0)throw Error('Enter valid non-negative values and valid allowance rates.');const daAmt=basic*da/100,hraAmt=basic*hra/100,gross=basic+daAmt+hraAmt+other,net=gross-ded;return 'Basic pay: ₹'+number(basic)+'\nDA: ₹'+number(daAmt)+'\nHRA: ₹'+number(hraAmt)+'\nOther allowances: ₹'+number(other)+'\nEstimated gross: ₹'+number(gross)+'\nTotal deductions: ₹'+number(ded)+'\nEstimated take-home: ₹'+number(net);}},
 {id:'pension-estimate',title:'Basic pension estimator',category:'Utility',icon:'age',description:'Estimate indicative basic pension from emoluments and qualifying service.',keywords:'central government retirement pension emoluments average pay qualifying service retirement benefits',action:'Estimate pension',fields:[numField('lastBasic','Last basic pay / emoluments (₹)',{min:'1'}),numField('average','Average emoluments (₹)',{min:'1'}),numField('service','Qualifying service (completed years)',{min:'10',max:'50',step:'1'})],example:{lastBasic:'100000',average:'98000',service:'30'},help:'Indicative Central Civil Services pension estimate only: the general calculation uses 50% of emoluments or average emoluments, whichever is more beneficial, where qualifying service is at least 10 years. Applies the ₹9,000 minimum and ₹1,25,000 maximum under Rule 44. Does not apply invalid pension exceptions, family pension, commutation, NPS/UPS or other schemes. Confirm the applicable CCS Pension Rules and your PPO with the department. Official reference: https://doppw.gov.in/sites/default/files/Amendment_CCS_PensionRule-Eng.pdf',calculate:v=>{const last=Number(v.lastBasic),avg=Number(v.average),service=Number(v.service);if(![last,avg,service].every(Number.isFinite)||last<=0||avg<=0||!Number.isInteger(service)||service<10||service>50)throw Error('Enter valid emoluments and at least 10 completed years of qualifying service.');const basis=Math.max(last,avg),raw=basis*.5,pension=Math.min(125000,Math.max(9000,Math.ceil(raw)));return 'Emoluments considered: ₹'+number(basis)+'\nIndicative basic pension per month: ₹'+number(pension)+'\nDA on pension: not included\nCommutation: not included\nQualifying service entered: '+service+' years';}},
 {id:'pay-fixation',title:'7th CPC promotion / MACP fixation',category:'Utility',icon:'trend',description:'Estimate one-increment fixation from a current pay-matrix level to a promoted or upgraded level.',keywords:'pay fixation promotion MACP 7th CPC increment level matrix central government',action:'Fix pay',fields:[{id:'fromLevel',label:'Current pay level',type:'select',options:{'1':'Level 1','2':'Level 2','3':'Level 3','4':'Level 4','5':'Level 5','6':'Level 6','7':'Level 7','8':'Level 8','9':'Level 9','10':'Level 10','11':'Level 11','12':'Level 12','13':'Level 13','13A':'Level 13A','14':'Level 14','15':'Level 15','16':'Level 16','17':'Level 17','18':'Level 18'}},{id:'currentPay',label:'Current basic pay (₹)',type:'number',min:'1',step:'100'},{id:'toLevel',label:'Promoted / upgraded level',type:'select',options:{'2':'Level 2','3':'Level 3','4':'Level 4','5':'Level 5','6':'Level 6','7':'Level 7','8':'Level 8','9':'Level 9','10':'Level 10','11':'Level 11','12':'Level 12','13':'Level 13','13A':'Level 13A','14':'Level 14','15':'Level 15','16':'Level 16','17':'Level 17','18':'Level 18'}}],example:{fromLevel:'6',currentPay:'41100',toLevel:'7'},help:'Illustrative Rule 13 method under CCS (Revised Pay) Rules, 2016: move one cell down in the current level, then place at the equal or next higher cell in the promoted level. Standard civilian matrix stages are generated using 3% progression rounded to the nearest ₹100 and level-specific cell limits. Does not decide eligibility, option for DNI, stepping-up, personal pay, NPA, special cadre matrices or later amendments. Verify with your establishment/PAO.',calculate:v=>{const starts={'1':18000,'2':19900,'3':21700,'4':25500,'5':29200,'6':35400,'7':44900,'8':47600,'9':53100,'10':56100,'11':67700,'12':78800,'13':118500,'13A':131100,'14':144200,'15':182200,'16':205400,'17':225000,'18':250000},limits={'1':40,'2':40,'3':40,'4':40,'5':40,'6':40,'7':40,'8':40,'9':40,'10':40,'11':40,'12':35,'13':30,'13A':25,'14':20,'15':15,'16':10,'17':1,'18':1};const cells=l=>{const a=[starts[l]];while(a.length<limits[l])a.push(Math.round(a[a.length-1]*1.03/100)*100);return a;};const rank={'1':1,'2':2,'3':3,'4':4,'5':5,'6':6,'7':7,'8':8,'9':9,'10':10,'11':11,'12':12,'13':13,'13A':13.5,'14':14,'15':15,'16':16,'17':17,'18':18};if(rank[v.toLevel]<=rank[v.fromLevel])throw Error('Promoted / upgraded level must be higher than the current level.');const from=cells(v.fromLevel),to=cells(v.toLevel),pay=Number(v.currentPay),idx=from.indexOf(pay);if(!Number.isFinite(pay)||idx<0)throw Error('Current basic pay must exactly match a cell in the selected current level.');if(idx+1>=from.length)throw Error('The current level is already at its final matrix cell.');const stepped=from[idx+1],placed=to.find(x=>x>=stepped);if(!placed)throw Error('No higher cell is available in the selected promoted level.');return 'Current basic pay: ₹'+number(pay)+' (Level '+v.fromLevel+')\nOne increment in current level: ₹'+number(stepped)+'\nProposed basic pay: ₹'+number(placed)+' (Level '+v.toLevel+')\nIncrease in basic pay: ₹'+number(placed-pay)+'\nMethod: one cell in current level, then equal / next higher cell in promoted level.';}},
 {id:'hra-estimate',title:'HRA calculator',category:'Utility',icon:'home',description:'Calculate house rent allowance using the rate applicable to your posting.',keywords:'house rent allowance HRA X Y Z city pay basic salary',action:'Calculate HRA',fields:[numField('basic','Basic pay (₹)',{min:'1'}),numField('rate','Applicable HRA rate (%)',{min:'0',max:'100'})],example:{basic:'56100',rate:'30'},help:'Enter the HRA percentage applicable to your city classification and current DA threshold. HRA is calculated on basic pay, not basic plus DA. Confirm the current DoE HRA order and eligibility; government accommodation and other conditions can affect payment.',calculate:v=>{const b=Number(v.basic),r=Number(v.rate);if(!Number.isFinite(b)||b<=0||!Number.isFinite(r)||r<0||r>100)throw Error('Enter valid basic pay and HRA rate.');return 'Monthly HRA: ₹'+number(b*r/100)+'\nRate used: '+number(r)+'%\nBasis: basic pay only.';}},
 {id:'ta-estimate',title:'Transport allowance calculator',category:'Utility',icon:'ruler',description:'Estimate monthly transport allowance including DA on the allowance.',keywords:'transport allowance TA TPTA DA city rate disability central government',action:'Calculate transport allowance',fields:[numField('taRate','Applicable monthly transport allowance (₹)',{min:'0'}),numField('daRate','DA rate (%)',{min:'0',max:'200'})],example:{taRate:'3600',daRate:'0'},help:'Enter the notified transport allowance slab applicable to your pay level, city and eligibility. DA on transport allowance is calculated at the entered DA rate. Higher-rate cities, disability-related double rates, absence and other conditions are not inferred.',calculate:v=>{const a=Number(v.taRate),d=Number(v.daRate);if(!Number.isFinite(a)||a<0||!Number.isFinite(d)||d<0||d>200)throw Error('Enter valid allowance and DA rates.');const da=a*d/100;return 'Transport allowance: ₹'+number(a)+'\nDA on transport allowance: ₹'+number(da)+'\nEstimated monthly total: ₹'+number(a+da);}},
 {id:'gratuity-estimate',title:'Retirement gratuity estimator',category:'Utility',icon:'wallet',description:'Estimate retirement gratuity from emoluments and completed half-yearly service periods.',keywords:'retirement gratuity CCS pension rules 2021 25 lakh ceiling 66 half yearly periods',action:'Estimate gratuity',fields:[numField('basic','Last basic pay (₹)',{min:'1'}),numField('da','DA rate on retirement (%)',{min:'0',max:'200'}),numField('periods','Completed six-monthly qualifying-service periods',{min:'1',max:'66',step:'1'})],example:{basic:'100000',da:'58',periods:'60'},help:'Indicative CCS (Pension) Rules, 2021 Rule 45 calculation: emoluments × 1/4 × completed six-monthly periods, limited to 66 periods and the current ₹25 lakh ceiling (effective 1 January 2024). Assumes entered basic pay plus DA are gratuity emoluments. Verify qualifying service, emoluments, applicable scheme and ceiling with your PAO.',calculate:v=>{const b=Number(v.basic),d=Number(v.da),p=Number(v.periods);if(!Number.isFinite(b)||b<=0||!Number.isFinite(d)||d<0||d>200||!Number.isInteger(p)||p<1||p>66)throw Error('Enter valid basic pay, DA and 1–66 completed half-yearly periods.');const em=b*(1+d/100),raw=em*.25*p,amount=Math.min(raw,2500000);return 'Emoluments (basic + DA): ₹'+number(em)+'\nCompleted half-yearly periods: '+p+'\nFormula amount before ceiling: ₹'+number(raw)+'\nIndicative retirement gratuity: ₹'+number(amount)+'\nCeiling applied: ₹25,00,000';}},
 {id:'leave-encashment',title:'Retirement leave encashment',category:'Utility',icon:'calendar',description:'Estimate earned-leave and half-pay-leave cash equivalent at retirement.',keywords:'leave encashment earned leave EL half pay leave HPL 300 days retirement cash equivalent',action:'Calculate leave encashment',fields:[numField('basic','Basic pay at retirement (₹)',{min:'1'}),numField('da','DA rate (%)',{min:'0',max:'200'}),numField('el','Earned leave days at credit',{min:'0',max:'300',step:'1'}),numField('hpl','Half-pay leave days at credit',{min:'0',max:'300',step:'1'})],example:{basic:'100000',da:'58',el:'240',hpl:'60'},help:'Indicative CCS (Leave) Rules, 1972 Rule 39(2): EL cash equivalent uses (pay + DA) × EL days / 30; HPL uses (half-pay leave salary + DA on that leave salary) × HPL days / 30. Combined EL and HPL cannot exceed 300 days. Other retirement/service conditions apply; verify leave account and admissible leave salary with your office.',calculate:v=>{const b=Number(v.basic),d=Number(v.da),el=Number(v.el),hpl=Number(v.hpl);if(![b,d,el,hpl].every(Number.isFinite)||b<=0||d<0||d>200||el<0||hpl<0||!Number.isInteger(el)||!Number.isInteger(hpl)||el+hpl>300)throw Error('Enter valid values; earned leave plus half-pay leave must not exceed 300 days.');const elAmt=b*(1+d/100)*el/30,hplAmt=(b/2)*(1+d/100)*hpl/30;return 'Earned leave component: ₹'+number(elAmt)+'\nHalf-pay leave component: ₹'+number(hplAmt)+'\nTotal estimated leave encashment: ₹'+number(elAmt+hplAmt)+'\nDays counted: '+(el+hpl)+' / 300';}},
 {id:'commutation-estimate',title:'Pension commutation calculator',category:'Utility',icon:'wallet',description:'Estimate commuted pension and lump-sum value using the applicable commutation factor.',keywords:'pension commutation 40 percent lump sum commuted value age next birthday factor',action:'Calculate commutation',fields:[numField('pension','Basic monthly pension before commutation (₹)',{min:'1'}),numField('percent','Percentage to commute (%)',{min:'0',max:'40'}),numField('factor','Commutation factor from official age table',{min:'0',max:'20',step:'0.0001'})],example:{pension:'50000',percent:'40',factor:'8.194'},help:'Central civil pension commutation is generally limited to 40% of pension. Lump sum = monthly commuted portion × 12 × applicable commutation factor. Enter the factor from the official table using age next birthday; this tool does not infer age or factor. Restoration is generally after 15 years, subject to applicable rules and effective date.',calculate:v=>{const p=Number(v.pension),r=Number(v.percent),f=Number(v.factor);if(!Number.isFinite(p)||p<=0||!Number.isFinite(r)||r<0||r>40||!Number.isFinite(f)||f<=0||f>20)throw Error('Enter valid pension, a commutation percentage up to 40%, and the official factor.');const monthly=p*r/100,lump=monthly*12*f;return 'Monthly pension commuted: ₹'+number(monthly)+'\nResidual basic pension: ₹'+number(p-monthly)+'\nIndicative lump-sum commuted value: ₹'+number(lump)+'\nFactor used: '+number(f)+'\nRestoration timing: verify the applicable rule and date.';}}
];
const ids=new Set(definitions.map(t=>t.id));
let personal=readStore('india-tools',{});if(!personal||typeof personal!=='object')personal={};
let favorites=Array.isArray(personal.favorites)?[...new Set(personal.favorites)].filter(id=>ids.has(id)):[],recent=Array.isArray(personal.recent)?[...new Set(personal.recent)].filter(id=>ids.has(id)).slice(0,5):[];
let category='All',activeTool=null,lastText='';
function savePersonal(){writeStore('india-tools',{favorites,recent});}
function renderCards(){const container=$('toolCards');container.replaceChildren();for(const t of definitions){const card=document.createElement('article');card.className='card';card.dataset.category=t.category;card.dataset.id=t.id;const top=document.createElement('div');top.className='card-top';const symbol=document.createElement('div');symbol.className='tool-icon';symbol.append(icon(t.icon));const favorite=document.createElement('button');favorite.className='favorite';favorite.setAttribute('aria-pressed',String(favorites.includes(t.id)));favorite.setAttribute('aria-label',(favorites.includes(t.id)?'Remove ':'Add ')+t.title+(favorites.includes(t.id)?' from':' to')+' favourites');favorite.append(icon('star'));favorite.onclick=()=>{const focusedId=t.id;favorites=favorites.includes(t.id)?favorites.filter(id=>id!==t.id):[...favorites,t.id];savePersonal();renderCards();filterTools();const target=$('toolCards').querySelector(`[data-id="${focusedId}"] .favorite`);if(target&&!target.closest('.card').hidden)target.focus({preventScroll:true});else $('toolView').focus({preventScroll:true});$('personalStatus').textContent=t.title+(favorites.includes(t.id)?' added to':' removed from')+' favourites.';};top.append(symbol,favorite);const h=document.createElement('h3');h.textContent=t.title;const p=document.createElement('p');p.textContent=t.description;const button=document.createElement('button');button.className='tool-open';button.textContent=t.action;button.append(icon('arrow'));button.onclick=()=>openTool(t.id);card.append(top,h,p,button);container.append(card);}}
function filterTools(){const words=$('search').value.trim().toLowerCase().split(/\s+/).filter(Boolean),mode=$('toolView').value;let count=0;for(const card of $('toolCards').children){const t=definitions.find(x=>x.id===card.dataset.id),haystack=(t.title+' '+t.description+' '+t.keywords).toLowerCase();card.hidden=!(words.every(w=>haystack.includes(w))&&(category==='All'||category===t.category)&&(mode!=='favorites'||favorites.includes(t.id))&&(mode!=='recent'||recent.includes(t.id)));if(!card.hidden)count++;card.style.order=mode==='recent'?recent.indexOf(t.id):definitions.indexOf(t);}$('clearSearch').hidden=!words.length;$('empty').hidden=count!==0;$('emptyTitle').textContent=mode==='favorites'&&!favorites.length?'Your favourites start here':mode==='recent'&&!recent.length?'Ready when you are':'No matching tools';$('emptyMessage').textContent=mode==='favorites'&&!favorites.length?'Tap the star on any tool to keep it close.':mode==='recent'&&!recent.length?'Open a tool and it will appear in your recent list.':'Try another word or choose a different category.';$('results').textContent=count+' of '+definitions.length+' tools'+(words.length?' match your search':'')+(mode==='favorites'?' · My favourites':mode==='recent'?' · Recently used':'');}
function renderRecent(){$('recentTools').replaceChildren();$('recentTools').hidden=!recent.length;const label=document.createElement('span');label.textContent='Pick up where you left off';$('recentTools').append(label);for(const id of recent.slice(0,3)){const b=document.createElement('button');b.textContent=definitions.find(t=>t.id===id).title;b.onclick=()=>openTool(id);$('recentTools').append(b);}}
function remember(id){recent=[id,...recent.filter(x=>x!==id)].slice(0,5);savePersonal();renderRecent();filterTools();}
$('search').oninput=filterTools;$('clearSearch').onclick=()=>{$('search').value='';filterTools();$('search').focus();};$('toolView').onchange=filterTools;
document.querySelectorAll('.filter').forEach(b=>b.onclick=()=>{category=b.dataset.category;document.querySelectorAll('.filter').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));filterTools();});
$('resetFilters').onclick=()=>{$('search').value='';$('toolView').value='all';document.querySelector('.filter[data-category="All"]').click();$('search').focus();};
$('searchForm').onsubmit=e=>{e.preventDefault();filterTools();scrollToElement($('tools'));};
document.addEventListener('keydown',e=>{if(e.key==='/'&&!e.ctrlKey&&!e.altKey&&!e.metaKey&&!e.target.closest('input,textarea,select,[contenteditable="true"]')&&!document.querySelector('dialog[open]')){e.preventDefault();$('search').focus();}});
$('resetPersonal').onclick=()=>{if(!confirm('Clear favourites and recently used tools from this browser?'))return;favorites=[];recent=[];savePersonal();renderCards();renderRecent();filterTools();
const toolCount=$('toolCards').children.length;
$('toolsTitle').setAttribute('aria-label','Your everyday toolkit, '+toolCount+' tools');
$('tools').querySelector('.tool-count').textContent=String(toolCount);
$('tools').querySelector('.tool-count').setAttribute('aria-label',toolCount+' available tools');$('resetStatus').textContent='Favourites and recent tools cleared. Appearance preferences are unchanged.';};
renderCards();renderRecent();filterTools();
const initialToolCount=$('toolCards').children.length;$('tools').querySelector('.tool-count').textContent=String(initialToolCount);$('tools').querySelector('.tool-count').setAttribute('aria-label',initialToolCount+' available tools');
function options(select,values){select.replaceChildren();for(const [value,label] of Object.entries(values)){const o=document.createElement('option');o.value=value;o.textContent=label;select.append(o);}}
function unitOptions(){const group=Core.units[$('input-category').value];const values=Object.fromEntries(Object.entries(group).map(([id,v])=>[id,v[0]]));options($('input-from'),values);options($('input-to'),values);$('input-to').selectedIndex=Math.min(1,$('input-to').length-1);}
function values(){return Object.fromEntries((activeTool?.fields||[]).map(f=>[f.id,$('input-'+f.id).value]));}
function setValues(data){if(activeTool.id==='units'&&data.category){$('input-category').value=data.category;unitOptions();}for(const f of activeTool.fields)if(data[f.id]!==undefined)$('input-'+f.id).value=data[f.id];}
function resetResult(){$('toolError').textContent='';$('resultBox').hidden=true;$('toolResult').textContent='';$('copyStatus').textContent='';}
function updateText(){const value=$('input-text').value,s=Core.textStats(value);$('textCounts').textContent=`${s.words} words · ${s.chars} characters · ${s.lines} lines`;resetResult();}
function calculate(){resetResult();if(!$('toolForm').reportValidity())return;try{$('toolResult').textContent=activeTool.calculate(values());$('resultBox').hidden=false;$('copyResult').textContent=activeTool.id==='text'?'Copy text':'Copy result';}catch(e){$('toolError').textContent=e.message;}}
function updateToolURL(id){try{const u=new URL(location.href);if(id)u.searchParams.set('tool',id);else u.searchParams.delete('tool');history.replaceState(null,'',u.href);}catch{}}
function openTool(id){const t=definitions.find(x=>x.id===id);if(!t)return;remember(id);if(id==='calendar'){scrollToElement($('calendar'));$('current').focus({preventScroll:true});return;}activeTool=t;lastText='';$('toolTitle').textContent=t.title;$('toolCategory').textContent=t.category+' · Free tool';$('toolIntro').textContent=t.description;$('toolHelp').textContent=t.help;$('toolFields').replaceChildren();resetResult();$('textActions').hidden=t.id!=='text';$('textCounts').hidden=t.id!=='text';$('undoText').disabled=true;$('calculate').textContent=t.id==='text'?'Count text':t.id==='units'?'Convert':t.id==='numbers'?'Format number':'Calculate';for(const f of t.fields){const field=document.createElement('div');field.className='field'+(f.full?' full':'');const label=document.createElement('label');label.htmlFor='input-'+f.id;label.textContent=f.label;let input=document.createElement(f.type==='select'?'select':f.type==='textarea'?'textarea':'input');input.id='input-'+f.id;input.name=f.id;if(f.type==='select')options(input,f.options);else if(f.type==='textarea'){input.maxLength=50000;input.rows=7;input.spellcheck=true;}else{input.type=f.type;for(const a of ['min','max','step','inputmode'])if(f[a])input.setAttribute(a,f[a]);}input.required=t.id!=='text';input.oninput=t.id==='text'?()=>{$('undoText').disabled=true;updateText();}:resetResult;field.append(label,input);if(f.hint){const hint=document.createElement('p');hint.className='hint';hint.id=input.id+'-hint';hint.textContent=f.hint;input.setAttribute('aria-describedby',hint.id);field.append(hint);}$('toolFields').append(field);}if(t.id==='units'){unitOptions();$('input-category').onchange=()=>{unitOptions();resetResult();};}setValues(t.defaults||{});if(t.id==='text')updateText();updateToolURL(id);if(!$('toolDialog').open)$('toolDialog').showModal();}
$('toolForm').onsubmit=e=>{e.preventDefault();calculate();};$('toolExample').onclick=()=>{setValues(activeTool.example);if(activeTool.id==='text')updateText();calculate();};
$('toolClear').onclick=()=>{for(const f of activeTool.fields){const input=$('input-'+f.id);if(f.type==='select')input.selectedIndex=0;else input.value='';}if(activeTool.id==='units')unitOptions();if(activeTool.id==='text'){lastText='';$('undoText').disabled=true;updateText();}resetResult();$('toolFields').querySelector('input,textarea,select')?.focus();};
document.querySelectorAll('[data-text-action]').forEach(b=>b.onclick=()=>{const input=$('input-text');lastText=input.value;input.value=b.dataset.textAction==='upper'?input.value.toUpperCase():b.dataset.textAction==='lower'?input.value.toLowerCase():Core.cleanText(input.value);$('undoText').disabled=false;updateText();});$('undoText').onclick=()=>{$('input-text').value=lastText;$('undoText').disabled=true;updateText();};
async function copyText(text,statusEl,success){try{await navigator.clipboard.writeText(text);statusEl.textContent=success;}catch{statusEl.textContent='Clipboard unavailable. Select and copy: '+text;}}
$('copyResult').onclick=async()=>{if(activeTool.id==='text'){try{await navigator.clipboard.writeText($('input-text').value);$('copyStatus').textContent='Text copied.';}catch{$('input-text').focus();$('input-text').select();$('copyStatus').textContent='Select and copy the highlighted text.';}}else copyText($('toolResult').textContent,$('copyStatus'),'Result copied.');};
$('shareTool').onclick=()=>{const u=new URL(location.href);u.searchParams.set('tool',activeTool.id);u.hash='tools';copyText(u.href,$('copyStatus'),'Tool link copied.');};
document.querySelectorAll('dialog .close').forEach(b=>b.onclick=()=>b.closest('dialog').close());$('toolDialog').addEventListener('close',()=>updateToolURL(null));

// Compact DoPT holiday calendar for Central Government offices outside Delhi/New Delhi.
// The Bengaluru/Karnataka local three optional holidays are intentionally not inferred.
const doptHolidays=[
 {date:'2026-01-26',name:'Republic Day'},{date:'2026-03-21',name:'Id-ul-Fitr',moon:true},{date:'2026-03-31',name:'Mahavir Jayanti'},{date:'2026-04-03',name:'Good Friday'},{date:'2026-05-01',name:'Buddha Purnima'},{date:'2026-05-28',name:'Id-ul-Zuha (Bakrid) — revised for Bengaluru',moon:true},{date:'2026-06-26',name:'Muharram',moon:true},{date:'2026-08-15',name:'Independence Day'},{date:'2026-08-26',name:'Milad-un-Nabi / Id-e-Milad',moon:true},{date:'2026-10-02',name:'Mahatma Gandhi’s Birthday'},{date:'2026-10-20',name:'Dussehra (Vijaya Dashami)'},{date:'2026-11-08',name:'Diwali (Deepavali)'},{date:'2026-11-24',name:'Guru Nanak’s Birthday'},{date:'2026-12-25',name:'Christmas Day'},
 {date:'2027-01-26',name:'Republic Day'},{date:'2027-03-10',name:'Id-ul-Fitr',moon:true},{date:'2027-03-26',name:'Good Friday'},{date:'2027-04-19',name:'Mahavir Jayanti'},{date:'2027-05-17',name:'Id-ul-Zuha (Bakrid)',moon:true},{date:'2027-05-20',name:'Buddha Purnima'},{date:'2027-06-16',name:'Muharram',moon:true},{date:'2027-08-15',name:'Independence Day'},{date:'2027-08-15',name:'Milad-un-Nabi / Id-e-Milad',moon:true},{date:'2027-10-02',name:'Mahatma Gandhi’s Birthday'},{date:'2027-10-09',name:'Dussehra (Vijaya Dashmi)'},{date:'2027-10-29',name:'Diwali (Deepavali)'},{date:'2027-11-14',name:'Guru Nanak’s Birthday'},{date:'2027-12-25',name:'Christmas Day'}
];
const doptRestricted=[
 {date:'2026-01-01',name:'New Year’s Day'},{date:'2026-01-03',name:'Hazarat Ali’s Birthday'},{date:'2026-01-14',name:'Makar Sankranti / Magha Bihu / Pongal'},{date:'2026-01-23',name:'Sri Panchami / Basant Panchami'},{date:'2026-02-01',name:'Guru Ravi Das’s Birthday'},{date:'2026-02-12',name:'Swami Dayananda Saraswati’s Birthday'},{date:'2026-02-15',name:'Maha Shivratri'},{date:'2026-02-19',name:'Shiva Ji Jayanti'},{date:'2026-03-03',name:'Holika Dahan / Dolyatra'},{date:'2026-03-19',name:'Chaitra Sukladi / Gudi Padava / Ugadi / Cheti Chand'},{date:'2026-03-20',name:'Jamat-Ul-Vida'},{date:'2026-04-05',name:'Easter Sunday'},{date:'2026-04-14',name:'Vaisakhi / Vishu / Meshadi'},{date:'2026-04-15',name:'Vaisakhadi / Bahag Bihu'},{date:'2026-05-09',name:'Guru Rabindranath Tagore’s Birthday'},{date:'2026-07-16',name:'Rath Yatra'},{date:'2026-08-15',name:'Parsi New Year / Nauraj'},{date:'2026-08-26',name:'Onam / Thiru Onam'},{date:'2026-08-28',name:'Raksha Bandhan'},{date:'2026-09-14',name:'Ganesh Chaturthi / Vinayak Chaturthi'},{date:'2026-10-18',name:'Dussehra (Saptami)'},{date:'2026-10-19',name:'Dussehra (Mahashtami)'},{date:'2026-10-20',name:'Dussehra (Mahanavami)'},{date:'2026-10-26',name:'Maharishi Valmiki’s Birthday'},{date:'2026-10-29',name:'Karaka Chaturthi / Karwa Chauth'},{date:'2026-11-08',name:'Naraka Chaturdasi'},{date:'2026-11-09',name:'Govardhan Puja'},{date:'2026-11-11',name:'Bhai Duj'},{date:'2026-11-15',name:'Chhath Puja'},{date:'2026-11-24',name:'Guru Teg Bahadur’s Martyrdom Day'},{date:'2026-12-23',name:'Hazarat Ali’s Birthday'},{date:'2026-12-24',name:'Christmas Eve'},
 {date:'2027-01-01',name:'New Year’s Day'},{date:'2027-01-14',name:'Makar Sankranti / Magha Bihu'},{date:'2027-01-15',name:'Pongal / Guru Gobind Singh’s Birthday'},{date:'2027-02-11',name:'Sri Panchami / Basant Panchami'},{date:'2027-02-19',name:'Shiva Ji Jayanti'},{date:'2027-02-20',name:'Guru Ravi Das’s Birthday'},{date:'2027-03-02',name:'Swami Dayananda Saraswati’s Birthday'},{date:'2027-03-05',name:'Jamat-Ul-Vida'},{date:'2027-03-06',name:'Maha Shivratri'},{date:'2027-03-22',name:'Holika Dahan / Dolyatra'},{date:'2027-03-28',name:'Easter Sunday'},{date:'2027-04-07',name:'Chaitra Sukladi / Gudi Padava / Ugadi / Cheti Chand / Navratra'},{date:'2027-04-14',name:'Vaisakhi / Vishu / Meshadi'},{date:'2027-04-15',name:'Vaisakhadi / Bahag Bihu'},{date:'2027-05-09',name:'Guru Rabindranath Tagore’s Birthday'},{date:'2027-07-05',name:'Rath Yatra'},{date:'2027-08-15',name:'Parsi New Year / Navroz'},{date:'2027-08-17',name:'Raksha Bandhan'},{date:'2027-09-04',name:'Ganesh Chaturthi / Vinayak Chaturthi'},{date:'2027-09-12',name:'Onam / Thiru Onam'},{date:'2027-10-06',name:'Dussehra (Saptami)'},{date:'2027-10-07',name:'Dussehra (Mahashtami)'},{date:'2027-10-08',name:'Dussehra (Mahanavami)'},{date:'2027-10-15',name:'Maharishi Valmiki’s Birthday'},{date:'2027-10-18',name:'Karaka Chaturthi / Karwa Chauth'},{date:'2027-10-28',name:'Naraka Chaturdasi'},{date:'2027-10-30',name:'Govardhan Puja'},{date:'2027-10-31',name:'Bhai Duj'},{date:'2027-11-04',name:'Chhath Puja'},{date:'2027-11-24',name:'Guru Teg Bahadur’s Martyrdom Day'},{date:'2027-12-12',name:'Hazarat Ali’s Birthday'},{date:'2027-12-24',name:'Christmas Eve'}
];
const doptBengaluruClosed2026=[
 {date:'2026-01-14',name:'Makara Sankranti'},{date:'2026-03-19',name:'Ugadi'},{date:'2026-09-14',name:'Ganesh Chaturthi'}
];
const doptBengaluruRH2026=[
 {date:'2026-01-01',name:'New Year’s Day'},{date:'2026-01-03',name:'Hazrat Ali’s Birthday'},{date:'2026-01-23',name:'Basant Panchami / Sri Panchami'},{date:'2026-02-01',name:'Guru Ravidas’s Birthday'},{date:'2026-02-12',name:'Swami Dayananda Saraswati’s Birthday'},{date:'2026-02-15',name:'Maha Shivaratri'},{date:'2026-02-19',name:'Shivaji Jayanti'},{date:'2026-03-03',name:'Holika Dahan'},{date:'2026-03-04',name:'Holi'},{date:'2026-03-19',name:'Chaitra Sukladi / Gudi Padava / Ugadi / Cheti Chand'},{date:'2026-03-20',name:'Jamat-Ul-Vida'},{date:'2026-03-26',name:'Ram Navami'},{date:'2026-04-05',name:'Easter Sunday'},{date:'2026-04-14',name:'Vaisakhi / Meshadi (Tamil New Year)'},{date:'2026-04-15',name:'Vaisakhadi / Bahag Bihu / Vishu'},{date:'2026-05-09',name:'Guru Rabindranath Tagore’s Birthday'},{date:'2026-07-16',name:'Rath Yatra'},{date:'2026-08-15',name:'Parsi New Year / Nauraj'},{date:'2026-08-26',name:'Onam / Thiru Onam'},{date:'2026-08-28',name:'Varamahalakshmi Vrata'},{date:'2026-08-28',name:'Raksha Bandhan'},{date:'2026-09-04',name:'Janmashtami'},{date:'2026-10-18',name:'Dussehra (Saptami)'},{date:'2026-10-19',name:'Dussehra (Mahashtami)'},{date:'2026-10-20',name:'Dussehra (Mahanavami)'},{date:'2026-10-26',name:'Maharishi Valmiki’s Birthday'},{date:'2026-10-29',name:'Karaka Chaturthi / Karwa Chauth'},{date:'2026-11-01',name:'Kannada Rajyotsava'},{date:'2026-11-08',name:'Naraka Chaturdashi'},{date:'2026-11-09',name:'Govardhan Puja'},{date:'2026-11-11',name:'Bhai Duj'},{date:'2026-11-15',name:'Pratihar Shashthi / Chhath Puja'},{date:'2026-11-24',name:'Guru Teg Bahadur’s Martyrdom Day'},{date:'2026-12-23',name:'Hazrat Ali’s Birthday'},{date:'2026-12-24',name:'Christmas Eve'}
];
const doptKarnatakaRH2027=[
 {date:'2027-01-01',name:'New Year’s Day'},{date:'2027-02-15',name:'Madhva Navami'},{date:'2027-03-05',name:'Jamat-ul-Vida'},{date:'2027-04-15',name:'Sri Ramanavami'},{date:'2027-05-10',name:'Ramanujacharya Jayanti'},{date:'2027-05-11',name:'Shankaracharya Jayanti'},{date:'2027-05-20',name:'Buddha Purnima'},{date:'2027-08-13',name:'Varamahalakshmi Vrata'},{date:'2027-08-16',name:'Rig Upakarma'},{date:'2027-08-17',name:'Yajur Upakarma'},{date:'2027-08-24',name:'Krishna Janmashtami'},{date:'2027-09-03',name:'Swarna Gowri Vrata'},{date:'2027-09-08',name:'Nativity Feast / Kanyamariamma Jayanti'},{date:'2027-09-14',name:'Ananthapadmanabha Vrata'},{date:'2027-09-15',name:'Brahmashri Narayana Guru Jayanti'},{date:'2027-09-17',name:'Vishwakarma Jayanti'},{date:'2027-10-18',name:'Tula Sankramana Punya Kala'},{date:'2027-12-13',name:'Huttari Festival'},{date:'2027-12-24',name:'Christmas Eve'}
];
let doptYear=new Date().getFullYear(),doptMonth=new Date().getMonth(),doptSelected='',doptRange=null;
if(doptYear<2026||doptYear>2027){doptYear=2026;doptMonth=0;}
const doptDateKey=(y,m,d)=>y+'-'+String(m+1).padStart(2,'0')+'-'+String(d).padStart(2,'0');
for(let m=0;m<12;m++){const option=document.createElement('option');option.value=m;option.textContent=new Date(2026,m,1).toLocaleDateString('en-IN',{month:'short'});$('doptJumpMonth').append(option);}
const doptByDate=date=>doptHolidays.filter(h=>h.date===date);
let doptSavedRH=readStore('india-dopt-rh-shortlist',[]);
if(!Array.isArray(doptSavedRH))doptSavedRH=[];
const doptShowCG=$('doptShowCG'),doptShowKarnataka=$('doptShowKarnataka'),doptShowDelhiRH=$('doptShowDelhiRH');
function doptSelectedRH(){return [...(doptShowCG.checked?doptBengaluruRH2026:[]),...(doptShowKarnataka.checked?doptKarnatakaRH2027:[]),...(doptShowDelhiRH.checked?doptRestricted:[])];}
function doptAllSelectedEvents(date){return [...doptByDate(date).map(h=>({...h,kind:'compulsory'})),...doptBengaluruClosed2026.filter(h=>h.date===date).map(h=>({...h,kind:'bengaluru-closed'})),...doptSelectedRH().filter(h=>h.date===date).map(h=>({...h,kind:doptShowCG.checked&&doptBengaluruRH2026.includes(h)?'bengaluru-rh':doptShowKarnataka.checked&&doptKarnatakaRH2027.includes(h)?'karnataka-rh':'delhi-rh'}))];}
function updateDoptShortlistCount(){$('doptShortlistCount').textContent=doptSavedRH.length+' saved in my RH shortlist';}
function toggleDoptRH(date){const index=doptSavedRH.indexOf(date);if(index>=0)doptSavedRH.splice(index,1);else doptSavedRH.push(date);writeStore('india-dopt-rh-shortlist',doptSavedRH);renderDoptCalendar();}
function renderDoptCalendar(){
 const first=new Date(doptYear,doptMonth,1),days=new Date(doptYear,doptMonth+1,0).getDate(),grid=$('doptMonthGrid');
 $('doptMonthLabel').textContent=first.toLocaleDateString('en-IN',{month:'long',year:'numeric'});
 $('doptJumpMonth').value=String(doptMonth);$('doptJumpYear').value=String(doptYear);
 grid.replaceChildren();
 for(const [short,long] of [['Su','Sunday'],['Mo','Monday'],['Tu','Tuesday'],['We','Wednesday'],['Th','Thursday'],['Fr','Friday'],['Sa','Saturday']]){const w=document.createElement('span');w.className='dopt-weekday';w.textContent=short;w.setAttribute('aria-label',long);grid.append(w);}
 for(let i=0;i<first.getDay();i++){const blank=document.createElement('span');blank.className='dopt-day-blank';blank.setAttribute('aria-hidden','true');grid.append(blank);}
 for(let day=1;day<=days;day++){
  const key=doptDateKey(doptYear,doptMonth,day),date=new Date(doptYear,doptMonth,day),events=doptAllSelectedEvents(key),b=document.createElement('button');
  b.type='button';b.className='dopt-day';b.textContent=day;
  if(date.getDay()===0||date.getDay()===6)b.classList.add('is-weekend');
  if(events.some(e=>e.kind==='compulsory'))b.classList.add('is-holiday');
  if(events.some(e=>e.kind==='bengaluru-closed'))b.classList.add('is-cg-closed');
  if(events.some(e=>e.kind==='bengaluru-rh'||e.kind==='karnataka-rh'||e.kind==='delhi-rh'))b.classList.add('is-restricted');
  if(key===today)b.classList.add('is-today');
  if(key===doptSelected)b.classList.add('is-selected');
  if(doptRange&&key>=doptRange.start&&key<=doptRange.end)b.classList.add('is-leave-range');
  b.setAttribute('aria-label',date.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+(events.length?': '+events.map(e=>e.name).join(', '):''));
  if(events.length)b.title=events.map(e=>e.name).join(' · ');
  b.onclick=()=>{doptSelected=key;renderDoptCalendar();showDoptDate(key);};
  grid.append(b);
 }
 const monthKey=doptYear+'-'+String(doptMonth+1).padStart(2,'0');
 const monthEvents=doptHolidays.filter(h=>h.date.startsWith(monthKey)).map(h=>({...h,kind:'compulsory'}));
 const monthClosed=doptBengaluruClosed2026.filter(h=>h.date.startsWith(monthKey)).map(h=>({...h,kind:'bengaluru-closed'}));
 const monthRH=doptSelectedRH().filter(h=>h.date.startsWith(monthKey)).map(h=>({...h,kind:doptShowCG.checked&&doptBengaluruRH2026.includes(h)?'bengaluru-rh':doptShowKarnataka.checked&&doptKarnatakaRH2027.includes(h)?'karnataka-rh':'delhi-rh'}));
 const list=$('doptHolidayList');list.replaceChildren();
 if(!monthEvents.length&&!monthClosed.length&&!monthRH.length){const p=document.createElement('p');p.className='dopt-no-holidays';p.textContent='No holidays or selected RH references listed for this month.';list.append(p);}
 const addAgenda=(h)=>{
  const isRH=h.kind.endsWith('-rh'),row=document.createElement('div');row.className='dopt-agenda-row '+h.kind;
  const pick=document.createElement('button');pick.type='button';pick.className='dopt-holiday-item';pick.onclick=()=>{doptSelected=h.date;renderDoptCalendar();showDoptDate(h.date);};
  const date=new Date(h.date+'T00:00:00'),day=document.createElement('span');day.className='dopt-holiday-date';day.textContent=date.toLocaleDateString('en-IN',{day:'numeric',month:'short'});
  const name=document.createElement('span');name.className='dopt-holiday-name';name.textContent=h.name+(h.moon?' *':'')+(h.kind==='compulsory'?' · DoPT':h.kind==='bengaluru-closed'?' · Bengaluru closed':h.kind==='bengaluru-rh'?' · Bengaluru RH':h.kind==='karnataka-rh'?' · Karnataka State RH':' · Delhi RH reference');
  pick.append(day,name);row.append(pick);
  if(isRH){const saved=doptSavedRH.includes(h.date),save=document.createElement('button');save.type='button';save.className='dopt-rh-save';save.textContent=saved?'★ Saved':'☆ Save';save.setAttribute('aria-pressed',String(saved));save.setAttribute('aria-label',(saved?'Remove ':'Add ')+h.name+' from personal RH shortlist');save.onclick=()=>toggleDoptRH(h.date);row.append(save);}
  list.append(row);
 };
 [...monthEvents,...monthClosed,...monthRH].forEach(addAgenda);
 $('doptPrev').disabled=doptYear===2026&&doptMonth===0;$('doptNext').disabled=doptYear===2027&&doptMonth===11;
 updateDoptShortlistCount();
 if(doptSelected&&doptSelected.startsWith(monthKey))showDoptDate(doptSelected);else $('doptSelectedDate').textContent='Select a date to see its details.';
}
function showDoptDate(key){
 const events=doptAllSelectedEvents(key),d=new Date(key+'T00:00:00');
 $('doptSelectedDate').textContent=d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})+' — '+(events.length?events.map(e=>e.name+' ('+e.kind.replaceAll('-',' ')+')').join(' · '):'No holiday or selected RH reference.');
}
[doptShowCG,doptShowKarnataka,doptShowDelhiRH].forEach(el=>el.onchange=()=>{renderDoptCalendar();if(doptSelected)showDoptDate(doptSelected);});
$('doptPrev').onclick=()=>{if(doptYear===2026&&doptMonth===0)return;const d=new Date(doptYear,doptMonth-1,1);doptYear=d.getFullYear();doptMonth=d.getMonth();doptSelected='';renderDoptCalendar();};
$('doptNext').onclick=()=>{if(doptYear===2027&&doptMonth===11)return;const d=new Date(doptYear,doptMonth+1,1);doptYear=d.getFullYear();doptMonth=d.getMonth();doptSelected='';renderDoptCalendar();};
for(const id of ['doptJumpMonth','doptJumpYear'])$(id).onchange=()=>{doptMonth=Number($('doptJumpMonth').value);doptYear=Number($('doptJumpYear').value);doptSelected='';renderDoptCalendar();};
$('doptToday').onclick=()=>{const now=new Date();if(now.getFullYear()<2026||now.getFullYear()>2027)return;doptYear=now.getFullYear();doptMonth=now.getMonth();doptSelected=localISO(now);renderDoptCalendar();};
$('doptToday').hidden=new Date().getFullYear()<2026||new Date().getFullYear()>2027;
$('doptPrint').onclick=()=>{document.body.classList.add('print-dopt');window.print();};
window.addEventListener('afterprint',()=>document.body.classList.remove('print-dopt'));
renderDoptCalendar();

// Public static feed and annual view remain available without an admin backend.
const nextListed=doptHolidays.filter(h=>h.date>=today).sort((a,b)=>a.date.localeCompare(b.date))[0];
if(nextListed){const remaining=Core.days(today,nextListed.date),when=new Date(nextListed.date+'T00:00:00Z').toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'long',year:'numeric'});$('nextHoliday').textContent='Next listed compulsory holiday: '+nextListed.name+' · '+when+' · '+(remaining===0?'today':remaining===1?'tomorrow':remaining+' days away')+(nextListed.moon?' · Moon-dependent date may change.':'');}
else $('nextHoliday').textContent='The 2026–27 holiday reference has ended. Check the issuing authority for later years.';
const annualYear=$('annualYear');annualYear.value=today.slice(0,4)==='2026'?'2026':'2027';
function renderAnnual(){$('annualPrintYear').textContent=annualYear.value+' · compulsory holiday reference';const list=$('annualList');list.replaceChildren();for(const h of doptHolidays.filter(h=>h.date.startsWith(annualYear.value))){const row=document.createElement('div');row.className='annual-row';const date=document.createElement('strong');date.textContent=new Date(h.date+'T00:00:00Z').toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'short'});const name=document.createElement('span');name.textContent=h.name+(h.moon?' *':'');row.append(date,name);list.append(row);}$('feedStatus').textContent='Showing 14 compulsory occasions in '+annualYear.value+'. * Moon-dependent date may change.';}
annualYear.onchange=renderAnnual;renderAnnual();
$('copyHolidayFeed').onclick=()=>copyText(new URL('./central-government-holidays.ics',location.href).href,$('feedStatus'),'Subscription URL copied. In Google Calendar on a computer, choose Other calendars → From URL.');
$('annualPrint').onclick=()=>{document.body.classList.add('print-annual');window.print();};
window.addEventListener('afterprint',()=>document.body.classList.remove('print-annual'));

// Leave-window preview: local, date-only arithmetic; no personal data is stored.
const leaveStart=$('leaveStart'),leaveEnd=$('leaveEnd');
const leaveDefault=(today>='2026-01-01'&&today<='2027-12-31')?today:'2027-01-01';
leaveStart.value=leaveDefault;
leaveEnd.value=Core.shift(leaveDefault,3)>'2027-12-31'?'2027-12-31':Core.shift(leaveDefault,3);
let leaveRequest=0;
function clearLeaveResult(){
 leaveRequest++;doptRange=null;$('leaveResult').hidden=true;$('leaveError').textContent='';renderDoptCalendar();
}
[leaveStart,leaveEnd,$('leaveSaturdayWorking')].forEach(el=>el.addEventListener('input',clearLeaveResult));
$('leaveForm').onsubmit=async e=>{
 e.preventDefault();
 const request=++leaveRequest;
 const start=leaveStart.value,end=leaveEnd.value,saturdayWorking=$('leaveSaturdayWorking').checked;
 $('leaveError').textContent='';$('leaveResult').hidden=true;
 try{
  const editions=await window.SaradaEditions.load();
  if(request!==leaveRequest)return;
  const closures=editions.filter(edition=>edition.office==='karnataka')
   .flatMap(edition=>edition.holidays.map(holiday=>({...holiday,kind:'Karnataka '+edition.year+' closed'})));
  const p=window.IndiaLeaveWindow.plan(start,end,closures,[],saturdayWorking);
  for(const [id,value] of [['leaveTotal',p.span],['leaveWeekend',p.weekends],['leaveClosed',p.closed],['leaveNeeded',p.leaveDays]])$(id).textContent=number(value);
  $('leaveSummary').textContent=p.leaveDays+' possible working '+(p.leaveDays===1?'day':'days')+' in this '+p.span+'-day period. Restricted holidays are not subtracted.';
  const list=$('leaveEvents');list.replaceChildren();
  if(p.events.length){const h=document.createElement('h3');h.textContent='Listed holidays in this window';list.append(h);for(const holiday of p.events){const row=document.createElement('p');row.textContent=new Date(holiday.date+'T00:00:00Z').toLocaleDateString('en-IN',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})+' · '+holiday.name+' ('+holiday.kind+(holiday.fallsOnWeekend?', weekend':'')+')';list.append(row);}}
  doptRange={start:leaveStart.value,end:leaveEnd.value};doptYear=Number(leaveStart.value.slice(0,4));doptMonth=Number(leaveStart.value.slice(5,7))-1;renderDoptCalendar();$('leaveResult').hidden=false;
 }catch(error){if(request!==leaveRequest)return;doptRange=null;$('leaveError').textContent=error.message;renderDoptCalendar();}
};

// Date-only calendar rendering. Local dates are used for the current-day marker.
let year=new Date().getFullYear(),month=new Date().getMonth();
for(let m=0;m<12;m++){const o=document.createElement('option');o.value=m;o.textContent=new Date(2026,m,1).toLocaleDateString('en-IN',{month:'long'});$('jumpMonth').append(o);}
const monthParam=new URLSearchParams(location.search).get('month');if(/^\d{4}-(0[1-9]|1[0-2])$/.test(monthParam||'')){const [y,m]=monthParam.split('-').map(Number);if(y>=1900&&y<=2100){year=y;month=m-1;}}
function renderCalendar(){const now=new Date(),first=new Date(year,month,1);$('month').textContent=first.toLocaleDateString('en-IN',{month:'long',year:'numeric'});$('days').replaceChildren();for(const [short,long] of [['Su','Sunday'],['Mo','Monday'],['Tu','Tuesday'],['We','Wednesday'],['Th','Thursday'],['Fr','Friday'],['Sa','Saturday']]){const s=document.createElement('span');s.className='weekday';s.textContent=short;s.setAttribute('aria-label',long);$('days').append(s);}for(let i=0;i<first.getDay();i++){const s=document.createElement('span');s.setAttribute('aria-hidden','true');$('days').append(s);}for(let n=1;n<=new Date(year,month+1,0).getDate();n++){const s=document.createElement('span'),d=new Date(year,month,n);s.textContent=n;s.setAttribute('aria-label',d.toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'}));if([0,6].includes(d.getDay()))s.classList.add('weekend');if(localISO(d)===localISO(now)){s.classList.add('today');s.setAttribute('aria-current','date');}$('days').append(s);}$('jumpMonth').value=month;$('jumpYear').value=year;$('prev').disabled=year===1900&&month===0;$('next').disabled=year===2100&&month===11;$('dateCaption').textContent='Today · '+now.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})+' · Device local date';}
function moveMonth(delta){const d=new Date(year,month+delta,1);if(d.getFullYear()<1900||d.getFullYear()>2100)return;year=d.getFullYear();month=d.getMonth();renderCalendar();$('monthStatus').textContent='Showing '+$('month').textContent;}
$('prev').onclick=()=>moveMonth(-1);$('next').onclick=()=>moveMonth(1);$('current').onclick=()=>{const now=new Date();year=now.getFullYear();month=now.getMonth();renderCalendar();$('monthStatus').textContent='Returned to the current month.';};$('print').onclick=()=>window.print();
$('jumpForm').onsubmit=e=>{e.preventDefault();const y=Number($('jumpYear').value),m=Number($('jumpMonth').value);if(!Number.isInteger(y)||y<1900||y>2100||!Number.isInteger(m)||m<0||m>11)return;year=y;month=m;renderCalendar();$('monthStatus').textContent='Showing '+$('month').textContent;};
$('shareMonth').onclick=()=>{const u=new URL(location.href);u.searchParams.delete('tool');u.searchParams.set('month',year+'-'+String(month+1).padStart(2,'0'));u.hash='calendar';copyText(u.href,$('monthStatus'),'Month link copied.');};renderCalendar();
$('headerDate').textContent=new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short',year:'numeric'});
document.querySelectorAll('.sidebar nav a').forEach(link=>link.onclick=()=>{document.querySelectorAll('.sidebar nav a').forEach(a=>{a.classList.remove('active');a.removeAttribute('aria-current');});link.classList.add('active');link.setAttribute('aria-current','location');});
// Public notice preview. Authentication and publishing remain in the admin backend.
const legacyWelcomeNotice = 'Welcome to India Tools — useful calendars and everyday tools, free for everyone.';
const noticeDefaults={enabled:true,label:'Notice',text:'Welcome — explore free calendars, calculators and everyday tools by Sarada Sutar.',link:'',speed:'normal'};
let publishedNotice={...noticeDefaults};
function cleanNotice(v){if(!v||typeof v!=='object')throw Error('Invalid notice settings');const link=String(v.link||'').trim();if(link){const u=new URL(link);if(u.protocol!=='https:'||u.username||u.password)throw Error('Use an HTTPS link without credentials.');}return {enabled:v.enabled===true,label:['Notice','Quote of the day','Announcement'].includes(v.label)?v.label:'Notice',text:v.text===legacyWelcomeNotice?noticeDefaults.text:String(v.text||'').slice(0,1000),link,speed:['slow','normal','fast'].includes(v.speed)?v.speed:'normal'};}
const noticeRows = [$('noticeUpperRow'), $('noticeLowerRow')];
for (const [index, row] of noticeRows.entries()) {
  const button = row.querySelector('.notice-pause');
  button.onclick = () => {
    const paused = row.classList.toggle('is-paused');
    button.textContent = paused ? 'Resume' : 'Pause';
    button.setAttribute('aria-label', button.textContent + (index === 0 ? ' upper notice row' : ' lower notice row'));
  };
}

function renderNoticeRow(row, messages, link) {
  const viewport = row.querySelector('.notice-window');
  viewport.replaceChildren();
  row.hidden = messages.length === 0;
  if (row.hidden) return;

  const track = document.createElement('span');
  track.className = 'notice-track';
  const run = document.createElement('span');
  run.className = 'notice-run';
  for (const text of messages) {
    const entry = document.createElement('span');
    entry.className = 'notice-entry';
    entry.textContent = text;
    run.append(entry);
  }
  const duplicate = run.cloneNode(true);
  duplicate.classList.add('notice-duplicate');
  duplicate.setAttribute('aria-hidden', 'true');
  track.append(run, duplicate);

  if (!link) {
    viewport.append(track);
    return;
  }
  const anchor = document.createElement('a');
  anchor.className = 'notice-link';
  anchor.href = link;
  anchor.target = '_blank';
  anchor.rel = 'noopener noreferrer';
  anchor.append(track);
  viewport.append(anchor);
}

function showNotice(config) {
  const lines = config.text.split(/\r\n?|\n/).map(line => line.trim()).filter(Boolean);
  const board = $('noticeBoard');
  board.hidden = !config.enabled || lines.length === 0;
  $('noticeLabel').textContent = config.label;
  board.style.setProperty('--notice-duration', {slow: '45s', normal: '28s', fast: '16s'}[config.speed]);
  renderNoticeRow(noticeRows[0], lines.slice(0, 1), config.link);
  renderNoticeRow(noticeRows[1], lines.slice(1), config.link);
}
function fillNotice(c){$('noticeEnabled').checked=c.enabled;$('noticeKind').value=c.label;$('noticeText').value=c.text;$('noticeLink').value=c.link;$('noticeSpeed').value=c.speed;}
function readNotice(){if(!$('noticeForm').reportValidity())throw Error('Complete the highlighted fields.');return cleanNotice({enabled:$('noticeEnabled').checked,label:$('noticeKind').value,text:$('noticeText').value,link:$('noticeLink').value,speed:$('noticeSpeed').value});}
showNotice(publishedNotice);
const fallbackNoticeReady=fetch('./notice-board.json',{cache:'no-store'}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(v=>{publishedNotice=cleanNotice(v);showNotice(publishedNotice);}).catch(()=>{$('noticeStatus').textContent='Published settings could not be loaded. Showing the default notice; reload before editing.';$('noticePrepare').disabled=true;});
$('noticeAdminOpen').onclick=()=>{fillNotice(publishedNotice);$('noticePublish').hidden=true;$('noticeAdmin').showModal();};
$('noticeForm').onsubmit=e=>{e.preventDefault();try{showNotice(readNotice());$('noticeStatus').textContent='Preview only — close this window to see the bar. Not published.';}catch(e){$('noticeStatus').textContent=e.message;}};
$('noticePrepare').onclick=()=>{try{$('noticeExport').value=JSON.stringify(readNotice(),null,2)+'\n';$('noticePublish').hidden=false;$('noticeStatus').textContent='Copy these settings and commit through GitHub to publish.';}catch(e){$('noticeStatus').textContent=e.message;}};
$('noticeRestore').onclick=()=>{fillNotice(publishedNotice);showNotice(publishedNotice);$('noticePublish').hidden=true;$('noticeStatus').textContent='Published notice restored.';};
$('noticeCopy').onclick=()=>copyText($('noticeExport').value,$('noticeStatus'),'Settings copied. Open the GitHub editor to publish.');$('noticeForm').oninput=()=>{$('noticePublish').hidden=true;};
// Calendar PDFs are loaded on demand. The dashboard uses the owner's saved display choices.
const calendarDisplay = window.SaradaCalendarDisplay;
let publicCalendars = [];
const calendarPdfViewer = $('dashboardPdfViewer');
$('closeDashboardPdf').onclick = () => calendarPdfViewer.close();
calendarPdfViewer.addEventListener('close', () => {
  $('dashboardPdfFrame').src = 'about:blank';
  $('dashboardPdfImage').removeAttribute('src');
});

function safeLink(raw, google = false) {
  const link = calendarDisplay.fileUrl(raw);
  return link && (!google || new URL(link).hostname === 'calendar.google.com') ? link : '';
}

function openDashboardPdf(file, preview) {
  $('dashboardPdfTitle').textContent = file.year + ' · ' + file.title;
  $('dashboardPdfOpen').href = safeLink(file.pdf);
  const image = $('dashboardPdfImage');
  const frame = $('dashboardPdfFrame');
  image.hidden = !preview.image;
  frame.hidden = Boolean(preview.image);
  if (preview.image) {
    image.alt = 'First page of ' + file.title + ' · ' + file.year;
    image.src = preview.image;
  } else {
    frame.setAttribute('sandbox', preview.sandbox);
    frame.src = preview.url;
  }
  calendarPdfViewer.showModal();
}

function calendarLink(text, href) {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = text;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  return link;
}

function renderPublicCalendars() {
  const selectedYear = $('calendarYear').value;
  const selectedRegion = $('calendarRegion').value;
  const shown = publicCalendars.filter(item =>
    (!selectedYear || String(item.year) === selectedYear) && (!selectedRegion || item.jurisdiction === selectedRegion));
  const container = $('calendarLinks');
  container.replaceChildren();
  $('calendarEmpty').hidden = shown.length > 0;
  $('calendarLoadStatus').textContent = 'No calendars match these filters.';

  for (const file of shown) {
    const box = document.createElement('article');
    box.className = 'dashboard-calendar-entry';
    const heading = document.createElement('h3');
    heading.textContent = file.year + ' · ' + file.title;
    const region = document.createElement('p');
    region.textContent = file.jurisdiction || 'Government calendar';
    const actions = document.createElement('div');
    actions.className = 'calendar-links';
    const pdf = safeLink(file.pdf);
    const google = safeLink(file.google, true);
    if (pdf) {
      const preview = file.showPreview && calendarDisplay.previewSource(file);
      if (preview) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'secondary';
        button.textContent = 'Preview PDF';
        button.setAttribute('aria-label', 'Preview PDF for ' + heading.textContent);
        button.onclick = () => openDashboardPdf(file, preview);
        actions.append(button);
      }
      actions.append(calendarLink('Open PDF', pdf));
    }
    if (google) {
      if (new URL(google).pathname.toLowerCase().endsWith('.ics')) {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'secondary';
        button.textContent = 'Copy subscription URL';
        button.onclick = () => copyText(google, $('calendarActionStatus'), 'Calendar subscription link copied.');
        actions.append(button);
      } else {
        actions.append(calendarLink('Open Google Calendar', google));
      }
    }
    box.append(heading, region, actions);
    container.append(box);
  }
}

function populateDashboardCalendars(savedFiles, editions, displaySettings) {
  const catalogue = calendarDisplay.catalogue(editions);
  publicCalendars = calendarDisplay.saved(savedFiles).concat(catalogue).flatMap(file => {
    const pdf = safeLink(file.pdf);
    const google = safeLink(file.google, true);
    const mode = calendarDisplay.mode(file, displaySettings);
    if (pdf && displaySettings?.enabled !== false && mode !== 'hidden') {
      return [{...file, pdf, google, showPreview: mode === 'preview'}];
    }
    return google ? [{...file, pdf: '', google, showPreview: false}] : [];
  }).sort((a, b) => b.year - a.year || a.title.localeCompare(b.title, 'en-IN'));

  const year = $('calendarYear');
  const region = $('calendarRegion');
  const years = [...new Set(publicCalendars.map(file => file.year))].sort((a, b) => b - a);
  const regions = [...new Set(publicCalendars.map(file => file.jurisdiction).filter(Boolean))].sort();
  year.replaceChildren(new Option('All years', ''), ...years.map(value => new Option(value, value)));
  region.replaceChildren(new Option('All jurisdictions', ''), ...regions.map(value => new Option(value, value)));
  $('calendar-pdfs').hidden = !publicCalendars.length;
  renderPublicCalendars();
}

$('calendarYear').onchange = renderPublicCalendars;
$('calendarRegion').onchange = renderPublicCalendars;

(async () => {
  await fallbackNoticeReady;
  try {
    const config = await fetch('./india-config.json', {cache: 'no-store'}).then(response => response.json());
    if (!/^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(config.backendUrl || '')) return;
    $('noticeAdminOpen').hidden = true;
    async function request(data) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 20000);
      try {
        const response = await fetch(config.backendUrl, {method: 'POST',
          headers: {'Content-Type': 'text/plain;charset=utf-8'}, body: JSON.stringify(data),
          credentials: 'omit', signal: controller.signal});
        const result = await response.json();
        if (!result.ok) throw Error('Calendar display settings could not load.');
        return result.data;
      } finally {
        clearTimeout(timer);
      }
    }
    if (crypto.randomUUID) request({action: 'visit', id: crypto.randomUUID()}).catch(() => {});
    const data = await request({action: 'public'});
    publishedNotice = cleanNotice(data.notice);
    showNotice(publishedNotice);
    const dates = data.dashboardPdfs ? await window.SaradaEditions.load().catch(() => []) : [];
    const published = (Array.isArray(data.calendars) ? data.calendars : []).filter(item =>
      item && typeof item.id === 'string' && typeof item.title === 'string' && Number.isInteger(item.year));
    populateDashboardCalendars(published, dates, data.dashboardPdfs);
  } catch (_) {
    // The overview still has its local calendar and source links.
  }
})();
const requestedTool=new URLSearchParams(location.search).get('tool');if(ids.has(requestedTool))openTool(requestedTool);

if('serviceWorker' in navigator && location.protocol==='https:'){
 window.addEventListener('load',()=>navigator.serviceWorker.register('./service-worker.js').catch(()=>{}),{once:true});
}

