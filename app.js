"use strict";
const styles=[
["Neapolitan","Soft, puffy and lightly charred.","neo","Neapolitan"],
["Contemporary","Airy, high-hydration crust.","canotto","Canotto"],
["New York","Thin, foldable and chewy.","ny","New York"],
["Detroit","Thick with crispy cheese edges.","detroit","Detroit"],
["Roman Thin","Very thin and crisp.","roman","Roman Thin"],
["Chicago Tavern","Thin, crisp and square-cut.","tavern","Chicago Tavern"],
["New Haven","Thin, charred and oblong.","haven","New Haven"],
["Sicilian","Thick, airy tray crust.","sicilian","Sicilian"],
["Grandma","Thin, crisp sheet-pan pizza.","grandma","Grandma"],
["Chicago Deep Dish","Buttery, deep-sided pan pizza.","deep","Chicago Deep Dish"],
["Australian Classic","Classic family-style pizza.","aus","Australian Classic"],
["Custom","Start with your own dough.","custom","Custom"]];
// Source quantities: 613 g flour, 368 g water, 18 g salt, 2.7 g IDY.
PRESETS.push({id:"ooni-classic",style:"Neapolitan",title:"Ooni — same-day classic",author:"Ooni",description:"Simple direct dough for a same-day pizza night.",method:"Direct dough",flour:"00 pizza flour",weight:250,hydration:368/613*100,salt:18/613*100,poolish:0,poolishIDY:0,finalIDY:2.7/613*100,oil:0,honey:0,sugar:0,butter:0,cornmeal:0,honeyPoolish:false,hours:[0,0,2.25,0,0,.75],postCold:0,pan:null,cookTemp:450,cookTime:"1–2 minutes",oven:"Outdoor pizza oven · stone",guidance:"Preheat to a stone temperature of 450–500°C where supported; turn during baking.",source:"https://au.ooni.com/blogs/recipes/classic-pizza-dough",notes:"Source: 3–4 hours prep, approximately 2 hours bulk rise and 30–60 minutes ball proof. Planner allows 15 minutes for mixing within bulk; 25°C is an assumed room temperature."});
const names=["Poolish · room","Poolish · fridge","Bulk dough · room","Bulk dough · fridge","Dough balls · fridge","Dough balls · room"], refHours=[1,23,1,0,20,3],refTemp=[25,4.5,25,4.5,4.5,25];
const $=s=>document.querySelector(s), esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const TICK=300000;
const ticks=h=>Math.round(h*12);
const roundHours=h=>ticks(h)/12;
const localDate=d=>{const r=new Date(Math.round(+d/TICK)*TICK);return new Date(+r-r.getTimezoneOffset()*60000).toISOString().slice(0,16);};
function normalizeDates(){for(const k of ["start","cook"]){const d=new Date(s[k]);if(Number.isFinite(+d))s[k]=localDate(d);}}
const durationLabel=h=>{if(!Number.isFinite(h))return "—";let m=ticks(h)*5,a=Math.floor(m/60),b=m%60;return (a?a+" h":"")+(a&&b?" ":"")+(b?b+" min":a?"":"0 min");};
let future=new Date();future.setDate(future.getDate()+2);future.setHours(18,0,0,0);
function fresh(){return {style:"neo",preset:"",method:"Poolish",count:null,weight:null,hydration:null,salt:null,poolish:null,oil:null,honey:null,sugar:null,butter:null,cornmeal:null,honeyPoolish:false,hours:Array(6).fill(null),temps:[...refTemp],postCold:null,postTemp:25,yeastMode:"estimate",yp:null,yf:null,fit:false,scheduleMode:"custom",start:localDate(new Date()),cook:localDate(future),counts:{},favorites:[],saved:[],panWidth:0,panLength:0,oven:"Gozney Dome",extra:0,ratings:{},plans:[],lastStep:0,experience:"guided",autoRecipe:false,targetHours:48,weekdayFrom:"17:00",weekdayTo:"21:00",weekendFrom:"08:00",weekendTo:"21:00",anytime:false,formulaStyle:"",smartGenerated:false,smartError:""};}
let s=fresh();try{const saved=JSON.parse(localStorage.getItem("doughlab-v20")||"null");if(saved){s={...s,...saved};if(saved.formulaStyle===undefined&&saved.hydration!=null){s.formulaStyle=s.style;s.targetHours=Math.max(3,Math.round((saved.hours||[]).reduce((a,b)=>a+(b||0),0)+(saved.postCold||0))||48);s.lastStep=0;}if(saved.autoRecipe===undefined)s.autoRecipe=!saved.preset&&!saved.count&&!saved.hydration;if(!saved.scheduleMode)s.scheduleMode=saved.fit?"available":saved.preset&&originalUnchanged(s)?"original":"custom";}}catch{}
normalizeDates();
let nav="night",step=0,filter={search:"",category:"All",collection:"All",favorites:false,recommended:true,limited:true,rated:false},storageError=false,showUnused=false,openSections=new Map();
function save(){try{localStorage.setItem("doughlab-v20",JSON.stringify(s));storageError=false}catch{storageError=true}}
const style=()=>styles.find(x=>x[2]===s.style)||styles[0], preset=()=>PRESETS.find(p=>p.id===s.preset), totalCount=()=>Object.values(s.counts).reduce((a,b)=>a+b,0);
const counts=()=>{const base=nav==="night"&&totalCount()>0?totalCount():s.count;return base>0?base+(nav==="night"?(s.extra||0):0):0;};
function originalUnchanged(r){const q=PRESETS.find(x=>x.id===r.preset);return !!q&&r.method===q.method&&!r.fit&&q.hours.every((h,i)=>Math.abs((r.hours[i]??0)-h)<1e-8&&Math.abs((r.temps[i]??0)-refTemp[i])<1e-8)&&Math.abs((r.postCold??0)-(q.postCold??0))<1e-8&&(!q.postCold||r.postTemp===25)}
function originalStages(q){let a=q.hours.map((h,i)=>({id:i,h,t:refTemp[i]}));if(q.postCold>0)a.splice(4,0,{id:7,h:q.postCold,t:25});return a;}
function setScheduleMode(mode){s.smartError="";const q=preset(),vStart=visualSchedule().start;s.autoRecipe=false;if(s.fit&&mode==="custom"){for(const x of stages()){if(x.id===7)s.postCold=x.h;else if(x.id>=0&&x.id<6)s.hours[x.id]=x.h;}}if(mode==="original"&&q){s.hours=[...q.hours];s.temps=[...refTemp];s.postCold=q.postCold??0;s.postTemp=25;s.method=q.method;if(q.method==="Poolish"&&!(s.poolish>0))s.poolish=q.poolish;if(s.yeastMode!=="manual")s.yeastMode="reference";}
 s.scheduleMode=mode;s.fit=mode==="available";
 if(s.fit){const now=new Date();now.setSeconds(0,0);if(!(new Date(s.start)>=now)||!(new Date(s.start)<new Date(s.cook)))s.start=localDate(vStart>now?vStart:new Date(Math.ceil(+now/TICK)*TICK));}
 save();render();
}
function loadPreset(p){Object.assign(s,{prefHydration:100,flour:p.flour||"Pizza flour",scheduleAccepted:true,preset:p.id,method:p.method,count:s.count||(guided()?4:6),weight:p.pan?.grams??p.weight,hydration:p.hydration,salt:p.salt,poolish:p.poolish,oil:p.oil,honey:p.honey,sugar:p.sugar,butter:p.butter,cornmeal:p.cornmeal,honeyPoolish:p.honeyPoolish,hours:[...p.hours],temps:[...refTemp],postCold:p.postCold,postTemp:25,yeastMode:"reference",fit:false,scheduleMode:"original",panWidth:p.pan?.width??0,panLength:p.pan?.length??0});}
const official=p=>/^https:\/\/([a-z0-9-]+\.)?(ooni|gozney)\.com\//i.test(p.source||"");
const brandName=p=>/ooni\.com\//i.test(p.source||"")?"Ooni":/gozney\.com\//i.test(p.source||"")?"Gozney":"";
const brandTopping=t=>official(t)&&/\/blogs\/recipes\//i.test(t.source);
const guided=()=>false;
function duration(p){return (p.hours.reduce((a,b)=>a+ticks(b),0)+ticks(p.postCold||0))/12}
function brandRecipes(id=s.style){const st=styles.find(x=>x[2]===id);return PRESETS.filter(p=>official(p)&&p.style===st?.[3]);}
function availableHours(from=new Date()){return (+new Date(s.cook)-+from)/36e5;}
function recommendation(from=new Date()){const hours=availableHours(from);return brandRecipes().filter(p=>duration(p)<=hours).sort((a,b)=>Math.min(duration(b),48)-Math.min(duration(a),48)||duration(a)-duration(b))[0];}
function applyRecommendation(p){if(!p)return false;loadPreset(p);s.autoRecipe=true;return true;}
function ensureRecommendation(){if(!guided()||!s.autoRecipe)return;const p=recommendation();if(p&&p.id!==s.preset)applyRecommendation(p);else if(!p){const shortest=brandRecipes().sort((a,b)=>duration(a)-duration(b))[0];if(shortest&&s.preset!==shortest.id)applyRecommendation(shortest);}}
function chooseStyle(id){if(id!==s.style){s.style=id;s.formulaStyle="";s.smartError="";s.smartGenerated=false;baseFormula(true);}save();render();}
function modeSelector(){return '<div class="experience-bar no-print"><div><strong>Planning mode</strong><small>'+ (guided()?"Recommended dough and simple steps":"Full recipe and fermentation controls")+'</small></div><div class="experience-switch"><button data-experience="guided" aria-pressed="'+guided()+'" class="'+(guided()?"active":"")+'">Guided</button><button data-experience="advanced" aria-pressed="'+!guided()+'" class="'+(!guided()?"active":"")+'">Advanced</button></div></div>';}

function recipesForStyle(){return PRESETS.filter(p=>p.style===style()[3]||(s.style==="canotto"&&p.id==="vito"));}
function customStarter(){let old={...s};Object.assign(s,fresh(),{style:old.style,counts:old.counts,favorites:old.favorites,saved:old.saved,cook:old.cook,start:old.start,oven:old.oven,extra:old.extra,ratings:old.ratings,plans:old.plans,lastStep:old.lastStep,experience:old.experience,autoRecipe:old.autoRecipe,targetHours:old.targetHours,weekdayFrom:old.weekdayFrom,weekdayTo:old.weekdayTo,weekendFrom:old.weekendFrom,weekendTo:old.weekendTo,anytime:old.anytime,formulaStyle:old.style,availability:old.availability,styleFavorites:old.styleFavorites,prefHydration:100});}

// Proportional allocation in five-minute slots; the total remains exact.
function allocateTicks(rows,total){let sum=rows.reduce((a,b)=>a+b.h,0);if(!rows.length||sum<=0)return;let allocations=rows.map((x,i)=>{let exact=x.h/sum*total;return {i,base:Math.floor(exact),rem:exact-Math.floor(exact)}}),left=total-allocations.reduce((a,b)=>a+b.base,0);allocations.sort((a,b)=>b.rem-a.rem||a.i-b.i);for(let i=0;i<left;i++)allocations[i].base++;for(const a of allocations)rows[a.i].h=a.base/12;}
function stages(){let arr=s.hours.map((h,i)=>({id:i,h:(s.method==="Direct dough"&&i<2)?0:roundHours(h??0),t:s.temps[i],name:names[i]}));if(preset()?.pan){arr[4].name="Pan dough · fridge";arr[5].name="Pan dough · room";}if(s.method==="Biga"){arr[0].name="Biga · room";arr[1].name="Biga · fridge";}if(s.postCold>0)arr.splice(4,0,{id:7,h:roundHours(s.postCold),t:s.postTemp,name:"Bulk dough · warm after fridge"});const available=Math.round((new Date(s.cook)-new Date(s.start))/TICK);if(s.fit&&available>0){if(preset()){allocateTicks(arr,available)}else{const cold=arr.filter(x=>[1,3,4].includes(x.id)&&!(s.method==="Direct dough"&&x.id===1));let warm=arr.filter(x=>!cold.includes(x)).reduce((a,b)=>a+ticks(b.h),0),sum=cold.reduce((a,b)=>a+ticks(b.h),0),remain=Math.max(0,available-warm);if(sum)allocateTicks(cold,remain);else cold.forEach(x=>x.h=x.id===4?remain/12:0)}}return arr;}
const totalHours=arr=>arr.reduce((a,b)=>a+ticks(b.h),0)/12;
function equiv(arr){let prev=null,total=0;for(const x of arr.filter(x=>x.h>0)){const a=Math.pow(2,(x.t-25)/9.1),from=prev===null?a:Math.pow(2,(prev-25)/9.1);total+=x.h*a+Math.min(2,x.h)*(from-a)/2;prev=x.t;}return total;}
function calc(){if(!(counts()>0)||!(s.weight>0)||!(s.hydration>0)||s.salt===null||(s.method!=="Direct dough"&&!(s.poolish>0)))return {error:"Enter the pizza count, dough weight, hydration, salt and preferment percentage (if used)."};if(s.method==="Biga"||s.method==="Poolish"&&s.prefHydration!==100)s.yeastMode="manual";let pendingYeast=s.yeastMode==="manual"&&(s.yf===null||(s.method!=="Direct dough"&&s.yp===null));let arr=stages(),p=s.method!=="Direct dough"?s.poolish/100:0,weight=Math.round(s.weight),pn=preset()?.pan;if(nav!=="night"&&pn&&s.panWidth>0&&s.panLength>0)weight=Math.round(pn.grams*(pn.round?s.panWidth**2/pn.width**2:s.panWidth*s.panLength/(pn.width*pn.length)));let target=counts()*weight,base=1+(s.hydration+s.salt+s.oil+s.honey+s.sugar+s.butter)/100,ref=refHours.map((h,i)=>({h,t:refTemp[i]})),ep=equiv(arr.filter(x=>x.id<2)),ef=equiv(arr.filter(x=>x.id>=2)),rf=(1680-.021-.470)/1.678,pr=p>0?.021/(rf*.30)*equiv(ref.slice(0,2))/Math.max(.25,ep):0,fr=(p>0?.470:.491)/rf*equiv(ref.slice(2))/Math.max(.25,ef),bp=0,bf=0;
let adapted=false,ap=1,af=1,combined=false;
if(s.yeastMode==="reference"&&preset()&&preset().method===s.method){let q=preset(),orig=originalStages(q);adapted=!originalUnchanged(s)||s.fit;const op=equiv(orig.filter(x=>x.id<2)),of=equiv(orig.filter(x=>x.id>=2));
 if(adapted){ap=Math.max(.25,op)/Math.max(.25,ep);af=Math.max(.25,of)/Math.max(.25,ef);if(p>0&&q.finalIDY===0){ap=Math.max(.25,op+of)/Math.max(.25,ep+ef);combined=true;}}
 pr=q.poolishIDY/100*ap;fr=q.finalIDY/100*af;
}else if(s.yeastMode==="manual"){pr=fr=0;bp=p>0?(s.yp??0):0;bf=s.yf??0;}if(!arr.some(x=>x.h>0)&&s.yeastMode!=="manual"){pendingYeast=true;pr=fr=0;}

let f=(target-bp-bf)/(base+p*pr+fr),hours=totalHours(arr),warnings=[];
if(!Number.isFinite(f)||f<=0||p<0||p>1||p*((s.prefHydration??100)/100)>s.hydration/100||s.hydration<=0||s.salt<0||s.oil<0||s.honey<0||s.sugar<0||s.butter<0||s.cornmeal<0||s.cornmeal>100*(1-p)||bp<0||bf<0||arr.some(x=>!Number.isFinite(x.h)||x.h<0||(x.h>0&&!Number.isFinite(x.t))||x.t<0||x.t>45)||!Number.isFinite(new Date(s.cook).getTime())||(s.fit&&(!(new Date(s.start)<new Date(s.cook)))))return {error:"Check dough quantities, times and temperatures. Preferment water cannot exceed total water."};
if(s.fit&&Math.abs(hours-(new Date(s.cook)-new Date(s.start))/36e5)>.01)warnings.push("Schedule cannot fit the available time. Reduce the warm stages.");
if(s.yeastMode!=="manual")warnings.push(s.yeastMode==="reference"?(adapted?"Yeast automatically adjusted to the chosen durations and temperatures. This is a provisional estimate, not a validated fermentation model.":"Original recipe yeast ratios, scaled to the flour weight. Schedule durations round to five minutes; temperatures are assumed where the source did not specify them."):"Provisional yeast model calibrated to one example, not a validated formula. Direct-dough estimate is a proxy. Check maturity and override as needed.");
if(combined)warnings.push("This recipe adds no yeast in the final dough. Poolish yeast is adjusted against combined poolish and final effective fermentation hours; a simplified carryover estimate.");
if(adapted){const q=preset(),orig=originalStages(q),op=equiv(orig.filter(x=>x.id<2)),of=equiv(orig.filter(x=>x.id>=2));if((p>0&&(ep<op*.5||ep>op*2))||ef<of*.5||ef>of*2)warnings.push("Large departure from the original recipe. Check dough maturity or consider a recipe designed for that fermentation time.");}
if(s.yeastMode==="manual")warnings.push("Manual IDY override is active. Changing the schedule does not change your entered yeast grams.");
if(s.yeastMode==="estimate"&&(hours<24||hours>48))warnings.push("Outside the original 24–48 hour calibration range.");
if(arr.some(x=>x.h>0&&(x.t<3||x.t>30)))warnings.push("Temperature outside intended model range (3–30°C).");
if(arr.filter(x=>x.id<2).every(x=>x.h===0)&&p>0)warnings.push("No poolish fermentation time set.");
let ft=Math.round(f),pf=Math.round(f*p),wt=Math.round(f*s.hydration/100),corn=Math.min(ft-pf,Math.round(f*s.cornmeal/100));let pw=Math.round(pf*(s.prefHydration??100)/100);if(pw>wt)return {error:"Preferment water exceeds total water."};
const round=(v,d)=>Number(v.toFixed(d)),row=(name,a,b,d)=>({name,a,b,d,total:round(a+b,d)}),extra=(name,rate,inPool=false)=>{let v=round(f*rate/100,1);return row(name,inPool?v:0,inPool?0:v,1)};
let list=[row("Flour",pf,ft-pf-corn,0),row("Water",pw,wt-pw,0),extra("Salt",s.salt),row("Instant dry yeast",round(f*p*pr+bp,3),round(f*fr+bf,3),3)];
if(corn>0)list.push(row("Cornmeal",0,corn,0));for(let [name,rate,ip] of [["Olive oil",s.oil,false],["Honey",s.honey,s.honeyPoolish&&p>0],["Sugar",s.sugar,false],["Butter",s.butter,false]])if(rate>0)list.push(extra(name,rate,ip));
let start=new Date(+new Date(s.cook)-ticks(hours)*TICK),cursor=start,timeline=[];for(let x of arr.filter(x=>x.h>0)){timeline.push({...x,date:cursor});cursor=new Date(+cursor+ticks(x.h)*TICK)}return {list,hours,start,timeline,warnings,weight,target,ep,ef,actual:list.reduce((a,b)=>a+b.total,0),poolishHours:arr.filter(x=>x.id<2).reduce((a,b)=>a+b.h,0),finalHours:arr.filter(x=>x.id>=2).reduce((a,b)=>a+b.h,0),poolishRate:p>0?(f*p*pr+bp)/(f*p)*100:0,finalRate:(f*fr+bf)/f*100,adapted,pendingYeast}}
function scheduleStatus(c=calc(),now=new Date()){
 let errors=[];if(nav==="night"&&s.smartError)return {ok:false,errors:[s.smartError]};if(s.fit&&!(new Date(s.start)<new Date(s.cook)))return {ok:false,errors:["Start time must be before the cooking time."]};if(c.error)return {ok:false,errors:[c.error]};if(c.pendingYeast)errors.push("Enter both manual yeast quantities before completing the plan.");if(s.scheduleAccepted===false)errors.push("Review and accept the adjusted preparation duration.");
 const cook=new Date(s.cook), earliest=new Date(now);earliest.setSeconds(0,0);
 if(!Number.isFinite(cook.getTime())||cook<=earliest)errors.push("The cooking time is in the past. Choose a later date or time.");
 if(c.start.getTime()<earliest.getTime()-1000&&cook>earliest)errors.push("Not enough time: preparation would need to start "+dateFmt(c.start)+". Choose an adapted schedule, a shorter recipe or a later cooking time.");
 if(s.fit&&!preset()&&!s.hours.some(h=>h>0)&&!(s.postCold>0))errors.push("Enter the custom fermentation stages before fitting them to your available time.");
 if(s.fit&&Math.abs(c.hours-(cook-new Date(s.start))/36e5)>.01)errors.push("The selected stages cannot fit into your available time. Reduce the stage durations or choose a later cooking time.");
 if(s.method!=="Direct dough"&&c.poolishHours<2-1e-8)errors.push("This planner requires at least 2 hours for the poolish stage. Use a later cooking time or a suitable direct dough.");
 if(c.finalHours<1-1e-8)errors.push("This planner requires at least 1 hour of final-dough fermentation. Choose a later cooking time or a suitably quick recipe.");
 if(c.ef<.5-1e-8)errors.push("Final-dough fermentation activity is too low for this calculator to recommend the schedule. Allow more fermentation time or choose a faster recipe.");
 if(s.method!=="Direct dough"&&c.ep<.5-1e-8)errors.push("Poolish activity is too low for this calculator to recommend the schedule. Allow more fermentation time.");
 if(nav==="night"&&!s.anytime&&c.timeline.some((x,i)=>{const task=timelineTasks(c.timeline)[i];return task.kind&&!allowedTask(x.date,task.minutes);}))errors.push("A preparation task falls outside your available hours. Rebuild the plan or adjust availability.");return {ok:errors.length===0,errors};
}
function scheduleWarning(c=calc()){
 if(!s.smartError&&c.error&&/^Enter the pizza count/.test(c.error))return '<p class="notice neutral">Complete the dough recipe to calculate ingredients and check the schedule.</p>';
 const status=scheduleStatus(c);if(status.ok)return '<div class="schedule-ok" role="status"><b>Schedule fits your selected cooking time</b><span>Start '+esc(dateFmt(c.start))+' · '+durationLabel(c.hours)+'. Dough readiness still needs checking.</span></div>';
 const available=(new Date(s.cook)-new Date())/36e5;
 const alternatives=(guided()?brandRecipes():recipesForStyle()).filter(p=>p.id!==s.preset&&duration(p)<=available);
 return '<div class="schedule-block" role="alert"><b>Schedule needs attention</b><ul>'+status.errors.map(e=>'<li>'+esc(e)+'</li>').join("")+'</ul>'+(!c.error&&alternatives.length?'<p>Shorter recipe options: '+alternatives.map(p=>esc(p.title)).join("; ")+'</p>':'')+(!c.error?'<p class="tag">Minimums are conservative app limits, not universal biological limits. A recipe designed for a shorter time may work. <a href="https://au.ooni.com/blogs/recipes/quick-pizza-dough" target="_blank" rel="noopener noreferrer">Example quick dough ↗</a></p>':'')+'</div>';
}
const dateFmt=d=>Number.isFinite(+d)?d.toLocaleString("en-AU",{weekday:"short",day:"numeric",month:"short",hour:"numeric",minute:"2-digit"}):"—";
const num=(v,d=1)=>Number.isFinite(v)?Number(v.toFixed(d)).toString():"—";
const percentKeys=["hydration","salt","poolish","oil","honey","sugar","butter","cornmeal"];
const fieldDigits=key=>percentKeys.includes(key)?2:["yp","yf"].includes(key)?3:["count","weight","extra"].includes(key)?0:1;
const fieldValue=(key,v)=>v===null||v===undefined?"":num(v,fieldDigits(key));
const field=(label,key,min=0,max=100,step=.1,disabled=false)=>'<label>'+esc(label)+'<input type="number" inputmode="decimal" data-field="'+key+'" value="'+esc(fieldValue(key,s[key]))+'" min="'+min+'" max="'+max+'" step="'+(percentKeys.includes(key)?.01:step)+'" '+(disabled?"disabled":"")+'></label>';
const select=(label,key,values)=>'<label>'+esc(label)+'<select data-field="'+key+'">'+values.map(([v,t])=>'<option value="'+esc(v)+'" '+(s[key]===v?'selected':'')+'>'+esc(t)+'</option>').join("")+'</select></label>';
const title=(a,b="")=>'<h1>'+esc(a)+'</h1>'+(b?'<p class="sub">'+esc(b)+'</p>':'');
const btn=(label,action,primary=false,disabled=false)=>'<button class="'+(primary?'primary':'')+'" data-action="'+action+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
function footer(left,buttons){$("#actions").innerHTML='<div class="actions"><strong id="footer-summary">'+esc(left)+'</strong><div>'+buttons+'</div></div>';}
function section(key,label,body,open=false){return '<details class="fold" data-section="'+key+'" '+((openSections.has(key)?openSections.get(key):open)?'open':'')+'><summary>'+esc(label)+'</summary><div class="fold-body">'+body+'</div></details>'}
function stepper(){return '<div class="steps five" aria-label="Planning steps">'+["Pizza night","Preferences","Dough plan","Toppings","Plan & shop"].map((label,i)=>(i?'<i></i>':'')+'<button data-step="'+i+'" class="'+(i===step?'current':i<step?'done':'')+'" '+(i===step?'aria-current="step"':'')+'><span>'+(i<step?'✓':String(i+1))+'</span>'+label+'</button>').join("")+'</div>'}
function cookBanner(){return '<div class="cook-banner"><span>Pizza night · <strong id="cook-banner-text">'+esc(dateFmt(new Date(s.cook)))+'</strong></span><button data-step="0" type="button">Edit</button></div>'}
const ovens=["Gozney Dome","Other Gozney oven","Ooni","Other outdoor pizza oven","Home oven"];
function openingPage(){
 const value=Number.isFinite(new Date(s.cook).getTime())?s.cook:localDate(future);
 footer(style()[0]+" · "+dateFmt(new Date(value)),btn("Continue with "+style()[0]+" →","next",true));
 return title("When is pizza night?")+'<section class="panel opening-date"><div class="date-fields"><label>Date<input type="date" id="night-date" value="'+esc(value.slice(0,10))+'" required></label><label>Time<input type="time" step="300" id="night-time" value="'+esc(value.slice(11,16))+'" required></label></div><div class="quick-dates">'+btn("Tonight","tonight")+btn("Tomorrow","tomorrow")+btn("This weekend","weekend")+'</div><p id="date-warning" class="tag">'+(new Date(value)<=new Date()?"This cooking time is in the past. Choose a later time.":"Times use five-minute increments. Your recipe schedule works backwards from the cooking time.")+'</p>'+select("Your oven","oven",ovens.map(x=>[x,x]))+'</section><div class="heading-row"><h2>Choose your pizza style</h2></div><div class="grid">'+styles.filter(x=>!guided()||brandRecipes(x[2]).length||x[2]===s.style).map(([n,d,id])=>'<button class="tile '+(id===s.style?'selected':'')+'" data-style="'+id+'" aria-pressed="'+(id===s.style)+'"><img src="style-'+id+'.jpg" alt="'+esc(n)+' pizza illustration"><div class="copy"><h2>'+esc(n)+'</h2><p>'+esc(d)+'</p></div>'+(id===s.style?'<span class="check">✓</span>':'')+'</button>').join("")+'</div><p class="tag">AI-generated style illustrations.</p>'+(guided()?'<p class="tag">Guided styles use Ooni and Gozney dough recipes. Switch to Advanced for other styles or custom dough.</p>':'')+historyPanel();
}
function syncNightDate(){
 const date=$("#night-date"),time=$("#night-time");if(!date||!time)return true;let val=date.value+"T"+time.value;const valid=!!date.value&&!!time.value&&Number.isFinite(new Date(val).getTime());const next=$("#actions [data-action=next]"),warn=$("#date-warning"),foot=$("#footer-summary");if(next)next.disabled=!valid;
 if(!valid){if(warn)warn.textContent="Select both a date and a time.";return false;}val=localDate(new Date(val));date.value=val.slice(0,10);time.value=val.slice(11,16);if(s.cook!==val){s.cook=val;s.smartGenerated=false;}save();if(foot)foot.textContent=style()[0]+" · "+dateFmt(new Date(val));if(warn)warn.textContent=new Date(val)<=new Date()?"This cooking time is in the past. Choose a later time.":"Times use five-minute increments. Your recipe schedule works backwards from the cooking time.";return true;
}
function quickDate(kind){const d=new Date();d.setHours(18,0,0,0);if(kind==="tonight"&&d<new Date()){const next=new Date();next.setHours(Math.min(23,next.getHours()+1),next.getHours()===23?59:0,0,0);d.setTime(+next);}if(kind==="tomorrow")d.setDate(d.getDate()+1);if(kind==="weekend"){d.setDate(d.getDate()+(6-d.getDay()+7)%7);if(d<new Date())d.setDate(d.getDate()+7);}s.cook=localDate(d);save();render();}
function schedulePicker(){const q=preset(),mode=q?s.scheduleMode:(s.fit?"available":"custom"),modes=[...(q?[["original","Original recipe"]]:[]),["available","Set my start time"],["custom","Adjust stages"]];return '<div class="schedule-modes" aria-label="Schedule mode">'+modes.map(([v,t])=>'<button data-mode="'+v+'" class="'+(mode===v?"active":"")+'" aria-pressed="'+(mode===v)+'">'+t+'</button>').join("")+'</div>'}
function stageInstruction(x,index,arr){const firstFinal=x.id>=2&&!arr.slice(0,index).some(y=>y.id>=2),firstBall=[4,5].includes(x.id)&&!arr.slice(0,index).some(y=>[4,5].includes(y.id));let a=[];
 if(x.id<2){if(index===0)a.push("Mix the poolish flour, water and IDY using the ingredient list.");a.push(x.id===1?"Cover and refrigerate the poolish.":"Cover and leave the poolish at room temperature.");}
 else{if(firstFinal)a.push("Mix and knead "+(s.method!=="Direct dough"?"the poolish with the remaining dough ingredients.":"the dough ingredients until smooth."));if(firstBall)a.push(preset()?.pan?"Portion the dough for your pans.":"Divide into equal portions and shape into dough balls.");if(x.id===4||x.id===3)a.push("Cover and refrigerate.");else if(x.id===5&&arr.slice(0,index).some(y=>y.id===4||y.id===3))a.push("Remove from the fridge and allow to warm and proof, covered.");else a.push("Cover and rest at room temperature.");}
 return a.join(" ");}
function guidedTimeline(c=calc()){if(c.error||!Number.isFinite(+c.start))return '<p class="tag">Enter your pizza count to see the instructions.</p>';return '<ol class="guided-timeline">'+c.timeline.map((x,i,a)=>'<li class="'+([1,3,4].includes(x.id)?"cold":"warm")+'"><time>'+esc(dateFmt(x.date))+'</time><strong>'+esc(x.name)+' · '+durationLabel(x.h)+'</strong><p>'+esc(stageInstruction(x,i,a))+' <small>'+num(x.t)+'°C</small></p></li>').join("")+'<li><time>'+esc(dateFmt(new Date(s.cook)))+'</time><strong>Cook pizzas</strong><p>Preheat the oven in advance according to its instructions. Stretch, top and bake once the dough is ready.</p></li></ol>';}
function guidedOptions(){const p=preset(),r=recommendation(s.fit?new Date(s.start):new Date()),allowed=brandRecipes();return '<div class="guide-alternatives">'+(r&&r.id!==s.preset?'<button class="primary" data-recommend="'+r.id+'">Use '+esc(r.title)+' ('+durationLabel(duration(r))+')</button>':'')+(!r?'<p class="tag">No unchanged Ooni or Gozney recipe for this style fits the available time. Choose a later cooking time or a different style.</p>':'')+(!r&&s.style!=="neo"&&availableHours()>=3?'<button data-action="switch-classic">Switch to Neapolitan for a same-day option</button>':'')+(allowed.length?'<label>Other brand recipes<select id="guided-preset"><option value="">Choose another recipe</option>'+allowed.map(q=>'<option value="'+q.id+'" '+(q.id===p?.id?'disabled':'')+'>'+esc(q.title)+' · '+durationLabel(duration(q))+''+(duration(q)>availableHours()?' (not enough time)':'')+'</option>').join("")+'</select></label>':'')+'</div>';}
function guidedDough(){let p=preset(),c=calc(),v=visualSchedule();
 if(!p||!official(p)||!brandRecipes().some(q=>q.id===p.id))return '<section class="panel"><h2>Choose a guided recipe</h2><p>Guided mode uses Ooni and Gozney references only. Your current dough has been preserved. Use Advanced to continue with it, or choose a brand recipe below.</p>'+guidedOptions()+'<button data-experience="advanced">Open Advanced mode</button></section>';
 return '<div class="dough-layout guided-layout"><div><section class="panel"><div class="guide-label">'+(s.autoRecipe?"Recommended dough":"Selected dough")+'</div><h2>'+esc(p.title)+'</h2><p class="tag">'+esc(p.author)+' · '+esc(p.method)+' · '+durationLabel(duration(p))+' original schedule</p><div class="fields">'+field("Number of pizzas","count",1,100,1)+(p.pan?field("Pan width (cm)","panWidth",10,100,.1)+field("Pan length (cm)","panLength",10,100,.1):field("Dough ball weight (g)","weight",50,3000,1))+'</div><div id="dough-summary">'+doughSummary(c)+'</div><p>'+esc(p.description)+'</p><a class="source" href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">Original recipe ↗</a>'+section("guide-options","Choose another dough recipe",guidedOptions())+'</section><section class="panel"><h2>Ingredients to weigh</h2><div id="yeast-summary">'+yeastCompact(c)+'</div><div id="dough-results">'+resultContents(c)+'</div></section>'+section("guide-oven","Oven guidance",ovenGuide())+'</div><div><section class="panel"><h2>When to start</h2><div class="schedule-dates"><div><small>Start dough</small><strong id="stage-start-summary">'+esc(v.hours?dateFmt(v.start):"Not set")+'</strong></div><div><small>Cook pizzas</small><strong id="stage-end-summary">'+esc(dateFmt(new Date(s.cook)))+'</strong></div></div>'+startPicker(v)+(s.fit?'<button data-mode="original">Restore recipe timing</button>':'')+'<div id="stage-status">'+scheduleWarning(c)+'</div><div id="guided-alternatives">'+(!scheduleStatus(c).ok||s.fit?guidedOptions():"")+'</div><div class="summary-total"><span>Total fermentation</span><strong data-total-h>'+durationLabel(v.hours)+'</strong></div><h2>Your preparation steps</h2><div id="guided-timeline">'+guidedTimeline(c)+'</div><button class="wide" data-experience="advanced">Advanced dough controls</button></section></div></div>';
}
function doughSummary(c=calc()){let q=preset();return '<div class="summary-grid"><div><small>Dough portions</small><b>'+(counts()||"—")+'</b></div><div><small>Portion weight</small><b>'+(!c.error?c.weight:s.weight??"—")+(s.weight?" g":"")+'</b></div><div><small>Total dough</small><b>'+(c.error?(counts()&&s.weight?num(counts()*s.weight,0)+" g":"—"):num(c.target,0)+" g")+'</b></div></div><p class="tag">'+esc(q?.title??"Custom dough")+' · '+esc(s.method)+'</p>'}
function doughForm(){let p=preset(),options=nav==="calculator"?PRESETS:recipesForStyle();const adv='<div class="fields">'+field("Olive oil (%)","oil",0,20,.1)+field("Honey (%)","honey",0,20,.1)+field("Sugar (%)","sugar",0,30)+field("Butter (%)","butter",0,40)+field("Cornmeal (%)","cornmeal",0,100)+'</div><label class="inline"><input type="checkbox" data-field="honeyPoolish" '+(s.honeyPoolish?"checked":"")+'> Honey in poolish</label>'+(p?'<p class="tag">'+esc(p.notes)+'</p><a class="source" href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">Reference recipe ↗</a>':'');
 return '<section class="panel"><h2>Dough recipe</h2><label>Recipe<select id="preset"><option value="">Custom dough / blank recipe</option>'+options.map(q=>'<option value="'+q.id+'" '+(s.preset===q.id?'selected':'')+'>'+esc(q.title)+'</option>').join("")+'</select></label>'+(p?'<p class="tag">'+esc(p.author)+' · '+esc(p.description)+'</p>':'<button type="button" data-action="clear-custom">Clear custom dough</button>')+'<div id="dough-summary">'+doughSummary()+'</div><div class="fields spaced">'+select("Dough method","method",[["Poolish","Poolish"],["Direct dough","Direct dough"]])+field("Pizza portions","count",1,100,1)+field("Dough per portion (g)","weight",50,3000,1)+field("Hydration (%)","hydration",30,100,.1)+field("Salt (%)","salt",0,5,.1)+(s.method==="Poolish"?field("Poolish flour (%)","poolish",0,100,.1):'')+(p?.pan?field("Pan width (cm)","panWidth",10,100,.1)+field("Pan length (cm)","panLength",10,100,.1):'')+(nav==="night"?field("Extra dough portions","extra",0,20,1):'')+'</div>'+(p?.pan?'':'')+section("advanced","Other ingredients & recipe notes",adv)+'<p class="tag">Selected topping quantities replace the planned pizza count; extra dough is added separately.</p></section>';
}
function visualSchedule(){const arr=stages();let hours=totalHours(arr),start=new Date(+new Date(s.cook)-ticks(hours)*TICK),cursor=+start;let rows=[];for(const x of arr){rows.push({...x,date:new Date(cursor)});cursor+=ticks(x.h)*TICK;}return {rows,hours,start};}
function stageInputs(row,locked,fit){let id=row.id,off=locked||s.method==="Direct dough"&&id<2,isPost=id===7;let raw=isPost?s.postCold:s.hours[id],h=fit||locked?row.h:raw,t=isPost?s.postTemp:s.temps[id],name=row.name,tempAttr=isPost?'data-field="postTemp"':'data-array="temps" data-index="'+id+'"';let mins=h==null?null:ticks(h)*5,hh=mins==null?"":Math.floor(mins/60),mm=mins==null?"":mins%60,dis=off||fit?"disabled":"";
 const duration=fit||locked?'<div class="duration-read" data-duration-label="'+id+'">'+durationLabel(row.h)+'</div>':'<div class="duration-edit"><label><span>h</span><input aria-label="'+esc(name)+' hours" type="number" inputmode="numeric" min="0" max="'+(isPost?48:240)+'" step="1" data-duration="'+id+'" data-part="h" value="'+hh+'" '+dis+'></label><label><span>min</span><select aria-label="'+esc(name)+' minutes" data-duration="'+id+'" data-part="m" '+dis+'><option value="" '+(mm===""?"selected":"")+'>—</option>'+Array.from({length:12},(_,i)=>'<option value="'+i*5+'" '+(mm===i*5?"selected":"")+'>'+String(i*5).padStart(2,"0")+'</option>').join("")+'</select></label></div>';
 return '<div class="combined-stage '+([1,3,4].includes(id)?"cold":"warm")+'"><div class="stage-info"><strong>'+esc(name)+'</strong><small data-start-label="'+id+'">'+(row.h>0?esc(dateFmt(row.date)):"Not used")+'</small></div>'+duration+'<input aria-label="'+esc(name)+' temperature" type="number" min="0" max="45" step=".5" inputmode="decimal" '+tempAttr+' value="'+esc(t==null?"":num(t,1))+'" '+(off?'disabled':'')+'></div>';}
function editDuration(el){s.smartError="";s.scheduleAccepted=true;s.fit=false;s.scheduleMode="custom";const id=Number(el.dataset.duration),part=el.dataset.part,raw=id===7?s.postCold:s.hours[id],m=ticks(raw??0)*5;let h=Math.floor(m/60),mins=m%60;const value=el.value===""?null:Number(el.value),max=id===7?48:240;if(value!==null&&(!Number.isInteger(value)||value<0||(part==="h"?value>max:value>55||value%5!==0)))return false;if(part==="h")h=value??0;else mins=value??0;if(h===max&&mins>0){mins=0;}const other=$('[data-duration="'+id+'"][data-part="'+(part==="h"?"m":"h")+'"]');const next=value===null&&(!other||other.value==="")?null:(h*60+mins)/60;if(id===7)s.postCold=next;else s.hours[id]=next;s.autoRecipe=false;save();return true;}
function startPicker(v=visualSchedule()){const val=s.fit?s.start:v.hours>0&&Number.isFinite(+v.start)?localDate(v.start):"";return '<label class="start-picker">Start date &amp; time<input type="datetime-local" step="300" id="start-override" value="'+esc(val)+'" max="'+esc(s.cook)+'"></label><p class="tag">'+(s.fit?'Your chosen start time is used to fit the stages, in five-minute increments.':'Edit the start date or time to override the schedule. Times round to the nearest five minutes.')+'</p>';}
function scheduleForm(){let q=preset(),locked=q&&s.scheduleMode==="original",v=visualSchedule(),all=showUnused||!v.rows.some(x=>x.h>0),rows=v.rows.slice();if(all&&!rows.some(x=>x.id===7))rows.splice(4,0,{id:7,h:0,t:s.postTemp,name:"Bulk dough · warm after fridge",date:v.start});let visible=rows.filter(x=>all||x.h>0);return '<section class="panel combined-schedule"><div class="heading-row"><h2>Fermentation schedule</h2></div><div class="schedule-dates"><div><small>Start dough</small><strong id="stage-start-summary">'+esc(v.hours>0?dateFmt(v.start):"Not set")+'</strong></div><div><small>Cook pizzas</small><strong id="stage-end-summary">'+esc(dateFmt(new Date(s.cook)))+'</strong></div></div>'+schedulePicker() +startPicker(v)+(s.fit?'<p class="tag">Fitted durations are shown in hours and minutes. Choose Adjust stages to edit them.</p>':'')+(nav==="calculator"?'<label>Cooking date & time<input type="datetime-local" step="300" data-field="cook" value="'+esc(s.cook)+'"></label>':'')+'<div id="stage-status">'+scheduleWarning()+'</div><div class="stage-headers"><span>Stage / start time</span><span>Duration</span><span>°C</span></div>'+visible.map(x=>stageInputs(x,locked,s.fit)).join("")+'<div class="combined-stage cook-row"><div class="stage-info"><strong>Cook pizzas</strong><small id="cook-row-time">'+esc(dateFmt(new Date(s.cook)))+'</small></div><span>—</span><span>—</span></div><button class="textbutton" data-action="unused">'+(all?"Hide unused stages":"Show all stages")+'</button><div class="summary-total"><span>Total fermentation</span><strong data-total-h>'+durationLabel(v.hours)+'</strong></div><p class="tag">'+(locked?"Original durations locked. Choose Adjust stages to edit.":"Blank stages count as zero. Durations use five-minute increments. Yeast updates unless manually overridden.")+'</p></section>'}
function yeastCompact(c=calc()){if(c.error||c.pendingYeast||!scheduleStatus(c).ok)return '<div class="yeast-read"><small>Instant dry yeast</small><strong>—</strong><span>Complete ingredients and a feasible schedule</span></div>';let y=c.list.find(x=>x.name==="Instant dry yeast"),label=s.yeastMode==="manual"?"Manual override":s.yeastMode==="reference"&&!c.adapted?"Original ratio":"Estimated · automatically adjusted";return '<div class="yeast-read"><div><small>Instant dry yeast</small><strong>'+y.total.toFixed(3)+' g</strong></div><div><span class="mini-pill">'+label+'</span>'+(s.method==="Poolish"?'<small>Poolish '+y.a.toFixed(3)+' g · final '+y.b.toFixed(3)+' g</small>':'')+'</div></div>'}
function yeastPanel(){let controls=select("Yeast mode","yeastMode",[[ "estimate","Provisional estimate"],...(preset()?[[ "reference","Automatic · recipe / adapted yeast"]]:[]),["manual","Manual override · grams"]])+(s.yeastMode==="manual"?'<div class="fields">'+(s.method==="Poolish"?field("Poolish IDY (g)","yp",0,100,.001):"")+field("Final IDY (g)","yf",0,100,.001)+'</div>':'');return '<section class="panel"><div id="yeast-summary">'+yeastCompact()+'</div>'+section("yeast","Yeast settings & manual override",controls)+'</section>'}
function ingredientRows(c){return '<table class="numbers"><thead><tr><th>Ingredient</th><th>Preferment</th><th>Final</th><th>Total</th></tr></thead><tbody>'+c.list.map(x=>'<tr><td>'+esc(x.name)+'</td><td>'+x.a.toFixed(x.d)+'</td><td>'+x.b.toFixed(x.d)+'</td><td>'+x.total.toFixed(x.d)+' g</td></tr>').join("")+'</tbody></table>'}
function resultContents(c=calc()){if(c.error)return '<p class="muted">'+esc(c.error)+'</p>';if(scheduleStatus(c).errors.some(x=>/requires at least|activity is too low|cannot fit into|Enter the custom fermentation/.test(x)))return '<div class="notice">Adjust the fermentation schedule before calculating yeast for this plan.</div>';return ingredientRows(c)+'<p class="tag">Flour and water: whole grams · IDY: three decimals. Hydration '+num(s.hydration,2)+'% · salt '+num(s.salt,2)+'%.</p>'+section("model","Baker’s percentages & yeast model",'<p>IDY rates: poolish '+c.poolishRate.toFixed(3)+'% of poolish flour · final '+c.finalRate.toFixed(3)+'% of total flour.</p><p>Activity factor = 2^((T − 25)/9.1). Effective hours include a two-hour temperature transition approximation. Estimated ratios scale inversely against reference effective time. Manual grams override the estimate.</p><p>25°C equivalent hours: poolish '+num(c.ep,2)+', final '+num(c.ef,2)+'.</p>'+c.warnings.map(w=>'<div class="notice">'+esc(w)+'</div>').join(""))+c.warnings.filter(w=>/Large departure|Temperature outside|Manual IDY/.test(w)).map(w=>'<div class="notice">'+esc(w)+'</div>').join("")}
function resultPanel(){return '<section class="panel"><h2>Ingredient weights</h2><div id="dough-results">'+resultContents()+'</div></section>'}
function refreshComputed(){let c=calc(),v=visualSchedule();const put=(sel,text)=>{let el=$(sel);if(el)el.textContent=text;};put("#stage-start-summary",v.hours>0?dateFmt(v.start):"Not set");let startInput=$("#start-override");if(startInput&&!s.fit)startInput.value=v.hours>0&&Number.isFinite(+v.start)?localDate(v.start):"";put("#stage-end-summary",dateFmt(new Date(s.cook)));put("#cook-row-time",dateFmt(new Date(s.cook)));put("[data-total-h]",durationLabel(v.hours));for(let x of v.rows){put('[data-start-label="'+x.id+'"]',x.h>0?dateFmt(x.date):"Not used");put('[data-duration-label="'+x.id+'"]',durationLabel(x.h));}const set=(sel,html)=>{let el=$(sel);if(el)el.innerHTML=html;};set("#dough-summary",doughSummary(c));set("#stage-status",scheduleWarning(c));set("#yeast-summary",yeastCompact(c));set("#guided-timeline",guidedTimeline(c));set("#guided-alternatives",!scheduleStatus(c).ok||s.fit?guidedOptions():"");let mr=$('#dough-results');if(mr){for(let d of mr.querySelectorAll("details[data-section]"))openSections.set(d.dataset.section,d.open);mr.innerHTML=resultContents(c);}if(nav==="night"&&step===1)put("#pref-weight b",num((s.count||0)*(s.weight||0),0)+" g");}
const categories=["All","Italian Classics","Pepperoni & Salami","Ham & Prosciutto","Sausage & Pork","Chicken & Poultry","Beef & Lamb","Seafood","Vegetarian","Vegan","Cheese & White Pizza","Mushroom & Truffle","Gourmet & Fusion","Dessert"];
function tags(t){let x=(t.name+" "+t.ingredients.map(i=>i.name).join(" ")).toLowerCase(),a=[t.category];const isVegan=t.category==="Vegan";let tests=[["Italian Classics",/margherita|marinara|capricciosa|diavola|classic/],["Pepperoni & Salami",/pepperoni|salami|soppressata|nduja/],["Ham & Prosciutto",/ham\b|prosciutto|speck|pancetta/],["Sausage & Pork",/sausage|pork|bacon|chorizo|porchetta/],["Chicken & Poultry",/chicken|duck|turkey/],["Beef & Lamb",/beef|lamb|brisket|venison|meatball|bolognese/],["Seafood",/prawn|shrimp|clam|salmon|anchov|calamari|tuna|crab|lobster|scallop|seafood|mussel|octopus|sardine/],["Cheese & White Pizza",/four cheese|quattro|white pizza|ricotta|burrata|gorgonzola|cheese pizza/],["Mushroom & Truffle",/mushroom|truffle|porcini/],["Gourmet & Fusion",/gourmet|fusion|kimchi|bulgogi|tandoori|mexican|fig|pear/]];for(let [tag,re] of tests)if(re.test(x)&&!(isVegan&&["Pepperoni & Salami","Ham & Prosciutto","Sausage & Pork","Chicken & Poultry","Beef & Lamb","Seafood"].includes(tag)))a.push(tag);if(t.category==="Classic")a.push("Italian Classics");if(t.category==="Cheese")a.push("Cheese & White Pizza");if(t.category==="Gourmet")a.push("Gourmet & Fusion");if(t.category==="Chicken")a.push("Chicken & Poultry");if(isVegan)a.push("Vegetarian","Vegan");if(!a.some(y=>["Meat","Pork & Salami","Pepperoni & Salami","Ham & Prosciutto","Sausage & Pork","Chicken & Poultry","Beef & Lamb","Seafood","Dessert"].includes(y)))a.push("Vegetarian");return [...new Set(a)];}
function recommended(t){let a=tags(t);if(s.style==="custom")return true;if(["neo","canotto"].includes(s.style))return a.some(x=>["Italian Classics","Seafood","Vegetarian","Cheese & White Pizza","Pepperoni & Salami","Ham & Prosciutto","Mushroom & Truffle","Gourmet & Fusion"].includes(x))&&!a.includes("Dessert");if(["ny","detroit","tavern","deep","aus"].includes(s.style))return a.some(x=>["Pepperoni & Salami","Sausage & Pork","Ham & Prosciutto","Chicken & Poultry","Cheese & White Pizza","Italian Classics","Vegetarian"].includes(x))&&!a.includes("Dessert");return !a.includes("Dessert");}
const pictured=["pizza-01","pizza-03","pizza-05","pizza-06","pizza-07","pizza-08","pizza-09","pizza-18","pizza-24","pizza-25","pizza-39","pizza-50"];
const photoId=t=>pictured.includes(t.id)?t.id:TOPPINGS.find(q=>pictured.includes(q.id)&&q.name.toLowerCase()===t.name.toLowerCase())?.id;
const hasPhoto=t=>!!photoId(t);
function selectedSummary(){let chosen=TOPPINGS.filter(t=>s.counts[t.id]>0),c=calc();return '<div class="selection-top"><strong>'+totalCount()+' pizzas selected</strong><span>'+(s.extra?s.extra+' extra · ':'')+counts()+' dough portions'+(!c.error?' · '+num(c.target,0)+' g':'')+'</span></div>'+ (chosen.length?'<div class="selected-chips">'+chosen.map(t=>'<span>'+esc(t.name)+' × '+s.counts[t.id]+'</span>').join("")+'</div>':'<p class="tag">Use + to add a pizza. Your dough quantity scales to your selected pizzas.</p>')}
function libraryPage(){let night=nav==="night";footer(night?totalCount()+" pizzas · "+counts()+" dough portions":"250 topping ideas",night?btn("Back","back")+btn("View plan →","next",true):btn("Plan pizza night","night",true));return title(night?"Choose your pizzas":"Recipe library",night?"Select your toppings for "+style()[0]+".":"Browse topping ideas by ingredient or category.")+(night?'<div class="panel selection-panel" id="selection-summary">'+selectedSummary()+'</div>':'')+'<label class="search-label">Search pizza or ingredient<input id="search" type="search" placeholder="e.g. prawns, burrata" value="'+esc(filter.search)+'"></label><div class="category-chips" aria-label="Topping categories">'+categories.map(x=>'<button data-category="'+esc(x)+'" class="'+(filter.category===x?"active":"")+'">'+esc(x)+'</button>').join("")+'</div>'+(night?'<div class="view-switch"><button data-view="recommended" class="'+(filter.recommended?'active':'')+'">Recommended</button><button data-view="all" class="'+(!filter.recommended?'active':'')+'">All toppings</button></div>':'')+section("filters","More filters",'<div class="fields"><label>Collection<select id="collection">'+(guided()?["All","Ooni","Gozney"]:["All","Original 50","Gozney","Reddit"]).map(x=>'<option '+(filter.collection===x?'selected':'')+'>'+x+'</option>').join("")+'</select></label><label class="inline"><input type="checkbox" id="favorites" '+(filter.favorites?'checked':'')+'> Favourites only</label><label class="inline"><input type="checkbox" id="rated" '+(filter.rated?'checked':'')+'> Rated only</label></div>')+'<div id="toppingResults"></div><p class="tag">Trial catalogue: brand links and ingredient estimates still require verification; check original recipe.  Photographs are AI-generated illustrations where available.</p>'}
function showToppings(){let root=$("#toppingResults");if(!root)return;let query=filter.search.trim().toLowerCase(),list=TOPPINGS.filter(t=>(!guided()||brandTopping(t)||s.counts[t.id]>0)&&(!query||(t.name+" "+t.ingredients.map(i=>i.name).join(" ")).toLowerCase().includes(query))&&(filter.category==="All"||tags(t).includes(filter.category))&&(filter.collection==="All"||(guided()?brandName(t)===filter.collection:t.collection===filter.collection))&&(!filter.favorites||s.favorites.includes(t.id))&&(!filter.rated||s.ratings[t.id]>0)&&(nav!=="night"||!filter.recommended||recommended(t)));
 if(nav==="night"&&filter.recommended&&!query&&filter.category==="All"&&filter.collection==="All"&&!filter.favorites&&!filter.rated){list.sort((a,b)=>Number(hasPhoto(b))-Number(hasPhoto(a))||Number(s.favorites.includes(b.id))-Number(s.favorites.includes(a.id)));let seen=new Set();list=list.filter(t=>{let name=t.name.trim().toLowerCase();if(seen.has(name))return false;seen.add(name);return true});}
 const limited=nav==="night"&&filter.recommended&&filter.limited&&!query&&filter.category==="All"&&filter.collection==="All"&&!filter.favorites&&!filter.rated,display=limited?list.slice(0,12):list;
 root.innerHTML='<div class="heading-row"><h2>'+ (limited?"Recommended for "+esc(style()[0]):display.length+" recipes")+'</h2>'+(limited?'<button class="textbutton" data-action="more-recipes">See all</button>':'')+'</div><div class="recipe-list mobile-tiles">'+display.map(t=>'<article class="recipe-card '+(hasPhoto(t)?"photo-card":"text-card")+'" data-recipe="'+t.id+'">'+(hasPhoto(t)?'<img loading="lazy" src="topping-'+photoId(t)+'.jpg" alt="'+esc(t.name)+' pizza illustration">':'')+'<div class="recipe-card-body"><span class="tag">'+esc(guided()?(brandTopping(t)?brandName(t):"Selected in Advanced"):t.collection)+(s.ratings[t.id]?" · ★ "+s.ratings[t.id]+"/5":"")+'</span><h3>'+esc(t.name)+'</h3><p>'+esc(t.ingredients.map(i=>i.name).join(", "))+'</p><details data-section="topping-'+t.id+'" '+(openSections.get("topping-"+t.id)?"open":"")+'><summary>Ingredients</summary>'+t.ingredients.map(i=>'<p>'+num(i.amount,2)+' '+esc(i.unit)+' '+esc(i.name)+(i.after?' · after bake':'')+'</p>').join("")+(t.source?'<a class="source" href="'+esc(t.source)+'" target="_blank" rel="noopener noreferrer">Source link ↗</a>':'')+'<label>My rating<select data-rating="'+t.id+'"><option value="0">Not rated</option>'+[1,2,3,4,5].map(n=>'<option value="'+n+'" '+(s.ratings[t.id]===n?'selected':'')+'>'+n+' / 5</option>').join("")+'</select></label></details><div class="qty">'+(nav==="night"?'<button aria-label="Remove '+esc(t.name)+'" data-minus="'+t.id+'">−</button><strong>'+(s.counts[t.id]||0)+'</strong><button aria-label="Add '+esc(t.name)+'" data-plus="'+t.id+'">+</button>':'')+'<button class="favorite" aria-label="Toggle favourite '+esc(t.name)+'" data-fav="'+t.id+'">'+(s.favorites.includes(t.id)?'★':'☆')+'</button></div></div></article>').join("")+'</div>'+(display.length?'':'<div class="empty">No matches. Try another category or switch to all toppings.</div>')+(limited&&list.length>12?'<button class="wide" data-action="more-recipes">See more recommended toppings</button>':'');
}
function reviewTimeline(c){return '<p><b>Start '+esc(dateFmt(c.start))+' · '+durationLabel(c.hours)+'</b></p><ul class="timeline">'+c.timeline.map(x=>'<li><b>'+esc(x.name)+'</b><span>'+esc(dateFmt(x.date))+'</span><small> · '+durationLabel(x.h)+' · '+num(x.t)+'°C</small></li>').join("")+'<li><b>Cook pizzas</b>'+esc(dateFmt(new Date(s.cook)))+'</li></ul>'}
function ovenGuide(){let p=preset(),oven=s.oven||ovens[0],note=oven==="Home oven"?"The recipe’s outdoor-oven temperature may not be achievable indoors. Use the home oven’s rated range and an appropriate stone, steel or pan; a different bake time will be needed.":oven==="Gozney Dome"||oven==="Other Gozney oven"?"Use the reference temperature as a starting point within your Gozney model’s instructions. Adjust flame and turning for the crust and pan.":oven==="Ooni"?"Check the reference temperature against your Ooni model’s instructions. Adjust flame and turning for the crust and pan.":"Check your oven’s instructions, supported temperature and cookware. Adapt the reference setting to your equipment.";return '<p><b>'+esc(oven)+'</b></p>'+(p?'<p>Recipe reference: <b>'+p.cookTemp+'°C · '+esc(p.cookTime)+'</b> · '+esc(p.oven)+'</p><p>'+esc(p.guidance)+'</p><a href="'+esc(p.source)+'" target="_blank" rel="noopener noreferrer">Original recipe guidance ↗</a>':'<p>No sourced oven recommendation for this custom dough.</p>')+'<p>'+esc(note)+'</p><p class="tag">Reference guidance, not independently tested model-specific settings.</p>'}
function planPage(){let selected=TOPPINGS.filter(t=>s.counts[t.id]>0),c=calc(),status=scheduleStatus(c),shopping=new Map();if(!status.ok)return title("Your pizza night")+scheduleWarning(c)+'<button data-step="2" class="primary">Return to dough</button>';
 function add(name,unit,amount,d=1){let key=name.toLowerCase()+"|"+unit,old=shopping.get(key)||{name,unit,amount:0,d};old.amount+=amount;old.d=Math.max(d,old.d);shopping.set(key,old)}
 for(let t of selected)for(let i of t.ingredients)add(i.name,i.unit,i.amount*s.counts[t.id]);for(let i of c.list)add(i.name,"g",i.total,i.d);
 footer(totalCount()?totalCount()+" pizzas · "+counts()+" dough portions":counts()+" dough portions",btn("Save plan","save-plan")+btn("Share PDF","print",true));return title("Your pizza night",style()[0]+" · "+dateFmt(new Date(s.cook)))+'<div class="panel">'+doughSummary(c)+'<div class="inline"><button data-step="1">Edit preferences</button><button data-step="3">Edit toppings</button></div></div>'+section("plan-dough","Dough ingredients & timeline",smartTimeline(c)+c.warnings.map(w=>'<p class="tag">'+esc(w)+'</p>').join(""),true)+section("plan-toppings","Pizza preparation · "+totalCount()+" pizzas",selected.length?selected.map(t=>'<h3>'+esc(t.name)+' × '+s.counts[t.id]+'</h3><table>'+t.ingredients.map(i=>'<tr><td>'+esc(i.name)+(i.after?' <small>after bake</small>':'')+'</td><td>'+num(i.amount*s.counts[t.id],2)+' '+esc(i.unit)+'</td></tr>').join("")+'</table>').join("")+'<p class="tag">Topping ingredient estimates, not complete cooking instructions. Check doneness and use cooked meat where appropriate.</p>':'<p>No toppings selected.</p>')+section("plan-shop","Combined shopping list",'<table>'+[...shopping.values()].sort((a,b)=>a.name.localeCompare(b.name)).map(i=>'<tr><td>'+esc(i.name)+'</td><td>'+num(i.amount,i.d)+' '+esc(i.unit)+'</td></tr>').join("")+'</table><p class="tag">Matching ingredient names and units combined.</p>',true)+section("plan-oven","Oven guidance",ovenGuide())}
function planData(){let data=JSON.parse(JSON.stringify(s));for(let k of ["plans","saved","favorites","ratings","lastStep","experience"])delete data[k];return data;}
function savePlan(){if(!scheduleStatus().ok)return move(2);let name=style()[0]+" · "+dateFmt(new Date(s.cook));let id=s.cook+"|"+s.style,found=s.plans.findIndex(p=>p.id===id),record={id,name,savedAt:new Date().toISOString(),data:planData()};if(found>=0)s.plans[found]=record;else s.plans.unshift(record);save();let b=$('[data-action="save-plan"]');if(b)b.textContent=storageError?"Save failed":"Saved ✓";}
function historyPanel(){let plans=s.plans||[];return section("history","Saved pizza nights · "+plans.length,plans.length?plans.map((p,i)=>'<div class="history-row"><div><strong>'+esc(p.name)+'</strong><small>Saved '+esc(dateFmt(new Date(p.savedAt)))+'</small></div><div class="inline"><button data-load-plan="'+i+'">Load</button><button data-remove-plan="'+i+'" aria-label="Remove saved plan">✕</button></div></div>').join(""):'<p class="muted">Save a finished pizza-night plan to find it here later.</p>')+(s.lastStep>0?'<div class="inline"><button data-action="resume">Resume current plan</button><button data-action="new-plan">Start new plan</button></div>':'')}
function loadPlan(i){let p=s.plans[i];if(!p)return;let keep={plans:s.plans,saved:s.saved,favorites:s.favorites,ratings:s.ratings,experience:s.experience,availability:s.availability,styleFavorites:s.styleFavorites};Object.assign(s,fresh(),JSON.parse(JSON.stringify(p.data)),keep,{lastStep:0});normalizeDates();nav="night";step=2;s.lastStep=2;v3Init();save();render();window.scrollTo(0,0)}
function newPlan(){if(!confirm("Start a new plan? Your saved pizza nights and favourites will be kept."))return;let keep={plans:s.plans,saved:s.saved,favorites:s.favorites,ratings:s.ratings,oven:s.oven,experience:s.experience,availability:s.availability,styleFavorites:s.styleFavorites,weekdayFrom:s.weekdayFrom,weekdayTo:s.weekdayTo,weekendFrom:s.weekendFrom,weekendTo:s.weekendTo,anytime:s.anytime};let nextDate=new Date();nextDate.setDate(nextDate.getDate()+2);nextDate.setHours(18,0,0,0);s={...fresh(),...keep,cook:localDate(nextDate),start:localDate(new Date())};step=0;save();render();window.scrollTo(0,0)}
function savedDoughPanel(){return s.saved.length?'<div class="panel"><label>Saved dough recipes<select id="saved"><option value="">Choose saved recipe</option>'+s.saved.map((r,i)=>'<option value="'+i+'">'+esc(r.name)+'</option>').join("")+'</select></label></div>':""}
function rememberSections(){for(let d of document.querySelectorAll("details[data-section]"))openSections.set(d.dataset.section,d.open)}
// Beginner-first planner; original calculator remains available under advanced details.
const availabilityDefaults={weekdayFrom:"17:00",weekdayTo:"21:00",weekendFrom:"08:00",weekendTo:"21:00",anytime:false};
function allowedTask(d,minutes=0){
 if(s.anytime)return true;
 const weekend=[0,6].includes(d.getDay()),a=s[weekend?"weekendFrom":"weekdayFrom"],b=s[weekend?"weekendTo":"weekdayTo"];
 const parse=t=>{if(!/^\d\d:\d\d$/.test(t||""))return NaN;let [h,m]=t.split(":").map(Number);return h*60+m;};
 let lo=parse(a),hi=parse(b),m=d.getHours()*60+d.getMinutes();
 if(!Number.isFinite(lo+hi)||lo>=hi)return false;
 return m>=lo&&m+minutes<=hi;
}
function timelineTasks(rows){
 let seenPool=false,seenFinal=false,seenBall=false;
 return rows.map(x=>{
  let kind="",minutes=0;
  if(x.id<2&&!seenPool){kind="pool";minutes=10;seenPool=true;}
  if(x.id===1){kind=kind?"poolcold":"poolfridge";minutes=kind==="poolcold"?10:3;}
  if(x.id>=2&&!seenFinal){kind="mix";minutes=20;seenFinal=true;}
  if(x.id===3&&kind!=="mix"){kind="bulkfridge";minutes=3;}
  if(x.id===7&&kind!=="mix"){kind="bulkwarm";minutes=3;}
  if([4,5].includes(x.id)&&!seenBall){kind=kind==="mix"?"mixball":"ball";minutes=kind==="mixball"?30:15;seenBall=true;}
  else if(x.id===5&&seenBall&&kind!=="ball"&&kind!=="mixball"){kind="warm";minutes=5;}
  return {...x,kind,minutes};
 });
}
function smartSearch(now=new Date()){
 const cook=+new Date(s.cook),goal=Number(s.targetHours),pool=s.method==="Poolish";
 if(!Number.isFinite(cook)||cook<=+now||!Number.isFinite(goal)||goal<2||goal>120)return null;
 if(pool&&goal<12)return null;
 let best=null,bestScore=Infinity,tol=Math.min(6,Math.max(1,goal*.125));
 // Work backwards in five-minute increments; search a practical set of stage lengths.
 let preferred=pool?(goal>=36?24:12):0,shortRef=!pool&&goal<=6&&preset()?.method==="Direct dough"&&duration(preset())<=6?preset():null;
 for(let delta=0;delta<=ticks(tol);delta++){
  const candidates=delta===0?[0]:[-delta,delta];
  for(const diff of candidates){
   const total=ticks(goal)+diff,start=cook-total*TICK;
   if(start<+now||!allowedTask(new Date(start),pool?10:20))continue;
   let prefOptions=pool?Array.from({length:37},(_,i)=>8+i*.5):[0];
   for(const ph of prefOptions){
    const phTicks=ticks(ph),mix=start+phTicks*TICK;
    if(pool&&(!allowedTask(new Date(start+12*TICK),3)||!allowedTask(new Date(mix),20)))continue;
    for(const bulk of [.5,.75,1,1.25,1.5,2,2.25,2.5,3,4,6,8]){
     let bTick=ticks(bulk),ball=mix+bTick*TICK;
     if(ball>=cook||!allowedTask(new Date(ball),15))continue;
     let remaining=(cook-ball)/TICK;
     const evaluate=(cold,warm)=>{
      if(cold>0&&(!allowedTask(new Date(cook-warm*TICK),5)||cold>48*12))return;
      let hours=[pool?1:0,pool?ph-1:0,bulk,0,cold/12,warm/12];
      let score=Math.abs(diff)*3+Math.abs(bulk-(shortRef?shortRef.hours[2]:1))*.7+(pool?Math.abs(ph-preferred)*.14:0)+Math.abs(warm/12-(shortRef?shortRef.hours[5]:3))*.15;
      if(cold>0&&goal<12)score+=4;
      if(bulk>4)score+=1;
      if(score<bestScore){bestScore=score;best={hours,total:total/12,start:new Date(start)};}
     };
     if(remaining>=(shortRef?Math.min(12,ticks(shortRef.hours[5])):12)&&remaining<=48)evaluate(0,remaining);
     for(const warm of [2,2.5,3,3.5,4]){const warmTicks=ticks(warm),cold=remaining-warmTicks;if(cold>=48)evaluate(cold,warmTicks);}
    }
   }
  }
  if(best&&bestScore<=(delta+1)*3)break;
 }
 return best;
}
const fallbackFormula={neo:[250,62,2.8],canotto:[270,70,2.7],ny:[300,65,2.5],detroit:[400,72,2.5],roman:[220,58,2.5],tavern:[220,50,2.5],haven:[270,63,2.5],sicilian:[400,72,2.5],grandma:[400,65,2.5],deep:[400,60,2],aus:[270,62,2.5]};
function baseFormula(force=false,keepWeight=false){
 if(s.formulaStyle===s.style&&s.hydration!==null&&!force)return;
 let method=s.method,weight=s.weight,count=s.count||4,temps=s.temps?.slice()||[...refTemp],avail=Object.fromEntries(Object.keys(availabilityDefaults).map(k=>[k,s[k]])),target=s.targetHours;
 let options=recipesForStyle().filter(official),all=recipesForStyle(),same=options.filter(p=>p.method===method);
 let q=(same.length?same:options.length?options:all).slice().sort((a,b)=>Math.abs(duration(a)-target)-Math.abs(duration(b)-target))[0];
 if(q){loadPreset(q);s.temps=temps;s.method=method;if(q.method!==method){s.poolish=method==="Poolish"?30:0;s.honeyPoolish=method==="Poolish"&&q.honeyPoolish;s.yeastMode="estimate";}s.referenceAdapted=q.method!==method;}
 else if(s.style==="custom"){s.preset="";s.count=count;s.weight=null;s.hydration=null;s.salt=null;s.poolish=method==="Poolish"?null:0;s.yeastMode="estimate";s.referenceAdapted=false;}
 else{let [w,h,sa]=fallbackFormula[s.style]||fallbackFormula.neo;Object.assign(s,{preset:"",weight:w,hydration:h,salt:sa,poolish:method==="Poolish"?30:0,oil:0,honey:0,sugar:0,butter:0,cornmeal:0,yeastMode:"estimate",referenceAdapted:true});}
 if(keepWeight&&weight>0)s.weight=weight;s.count=count;s.extra=s.extra||0;s.targetHours=target;s.formulaStyle=s.style;s.autoRecipe=false;s.panWidth=0;s.panLength=0;Object.assign(s,avail);
}
function generateSmart(){
 baseFormula();let q=smartSearch();
 s.fit=false;s.scheduleMode="custom";s.autoRecipe=false;s.postCold=0;s.smartError=q?"":s.method==="Poolish"&&s.targetHours<12?"For this trial planner, poolish requires a preparation timeframe of at least 12 hours. Choose direct dough or a longer timeframe.":"No convenient schedule fits these preferences. Try a different time frame, availability window or direct dough.";
 if(q){s.hours=q.hours;s.start=localDate(q.start);s.smartGenerated=true;}
 else {s.hours=Array(6).fill(null);s.smartGenerated=false;}
 if(s.yeastMode!=="manual")s.yeastMode=preset()&&preset().method===s.method?"reference":"estimate";
 save();return !!q;
}
function preferencePage(){
 baseFormula();let a=s.anytime?"Anytime":s.weekdayFrom+" – "+s.weekdayTo,b=s.anytime?"Anytime":s.weekendFrom+" – "+s.weekendTo;
 footer("Your dough preferences",btn("Back","back")+btn("Generate my plan →","next",true));
 const timeField=(label,key)=>'<label>'+label+'<input type="time" data-pref="'+key+'" value="'+esc(s[key])+'" required></label>';
 return title("Let's plan your dough",style()[0])+
 '<section class="panel"><div class="fields">'+field("Number of pizzas","count",1,100,1)+field("Dough ball / portion weight (g)","weight",50,3000,1)+'</div><div class="weight-presets">'+[220,250,270,300].map(w=>'<button data-weight="'+w+'" class="'+(s.weight===w?"active":"")+'">'+w+' g</button>').join("")+'</div><div id="pref-weight" class="summary-grid"><div><small>Total dough</small><b>'+num((s.count||0)*(s.weight||0),0)+' g</b></div></div></section>'+
 '<h2>Which dough method?</h2><div class="choice-grid">'+[["Direct dough","Mix all the ingredients together."],["Poolish","Make a preferment before mixing the final dough."]].map(([m,d])=>'<button data-method-choice="'+m+'" class="'+(s.method===m?"chosen":"")+'"><strong>'+m+'</strong><small>'+d+'</small></button>').join("")+'</div>'+
 '<h2 class="pref-heading">Preparation timeframe</h2><div class="time-choices">'+[[3,"Same day"],[12,"12 hours"],[24,"24 hours"],[36,"36 hours"],[48,"48 hours"],[72,"72 hours"]].map(([h,n])=>'<button data-target-hours="'+h+'" class="'+(s.targetHours===h?"active":"")+'">'+n+'</button>').join("")+'</div>'+
 (s.method==="Poolish"&&s.targetHours<12?'<div class="notice">Poolish needs longer. Choose at least 12 hours or direct dough.</div>':'')+
 '<h2 class="pref-heading">When can you prepare dough?</h2><section class="panel availability-panel"><div><span>Weekdays</span><b>'+esc(a)+'</b></div><div><span>Weekends</span><b>'+esc(b)+'</b></div>'+
 section("availability","Edit my available hours",'<div class="fields">'+timeField("Weekdays from","weekdayFrom")+timeField("Weekdays to","weekdayTo")+timeField("Weekends from","weekendFrom")+timeField("Weekends to","weekendTo")+'</div><label class="inline"><input type="checkbox" data-pref="anytime" '+(s.anytime?"checked":"")+'> Available anytime</label><p class="tag">Unattended fermentation can continue at any time. Set the hours you can actually prepare dough.</p>')+'</section>';
}
function ingredientBlock(c,part,includePool=false){
 let rows=c.list.filter(x=>x[part]>0||x.name==="Instant dry yeast"&&c.pendingYeast||["Flour","Water","Salt","Instant dry yeast"].includes(x.name)&&part==="b");
 return '<div class="timeline-weights">'+(includePool?'<div><span>Prepared '+esc(s.method.toLowerCase())+'</span><b>All</b></div>':'')+rows.map(x=>'<div><span>'+esc(x.name)+(x.name==='Instant dry yeast'&&s.yeastMode!=='manual'&&c.adapted?' (estimated)':x.name==='Instant dry yeast'&&s.yeastMode==='estimate'?' (estimated)':'')+'</span><b>'+(c.pendingYeast&&x.name==="Instant dry yeast"?"Pending":x[part].toFixed(x.d)+" g")+'</b></div>').join("")+'</div>';
}
function smartTimeline(c=calc()){
 if(c.error)return '<p class="muted">'+esc(c.error)+'</p>';
 const status=scheduleStatus(c);
 let q=preset(),pool=s.method!=="Direct dough",titles={pool:"Make the poolish",poolcold:"Make and refrigerate the poolish",poolfridge:"Refrigerate the poolish",mix:pool?"Mix the final dough":"Make the dough",mixball:"Mix and portion the dough",bulkfridge:"Refrigerate the bulk dough",bulkwarm:"Remove bulk dough from the fridge",ball:q?.pan?"Portion dough into pans":"Make the dough balls",warm:"Remove dough from the fridge"};
 return '<ol class="guided-timeline">'+timelineTasks(c.timeline).map((x,i,a)=>{
 let k=x.kind,block=k==="pool"||k==="poolcold"?ingredientBlock(c,"a"):k==="mix"||k==="mixball"?ingredientBlock(c,"b",pool):"";
 let desc=k==="ball"||k==="mixball"?('Divide into '+counts()+' × '+c.weight+' g portions. '+(x.id===4?"Cover and refrigerate.":"Cover and proof at room temperature.")):stageInstruction(x,i,a);
 if(s.method==="Biga"&&k==="pool")desc="Combine the biga ingredients until evenly moistened; keep the mixture coarse, cover and rest. Use your biga recipe to check maturity.";return '<li class="'+([1,3,4].includes(x.id)?"cold":"warm")+'"><time>'+esc(dateFmt(x.date))+'</time><strong>'+esc((titles[k]||x.name).replace(/poolish/gi,s.method==="Biga"?"biga":"poolish"))+'</strong>'+block+'<p>'+esc(desc.replace(/poolish/gi,s.method==="Biga"?"biga":"poolish"))+'</p><span class="stage-duration">'+durationLabel(x.h)+' · '+num(x.t)+'°C</span></li>';
 }).join("")+'<li><time>'+esc(dateFmt(new Date(s.cook)))+'</time><strong>Cook your pizzas</strong>'+(q?'<div class="timeline-weights"><div><span>Recipe oven temperature</span><b>'+esc(q.cookTemp)+'°C</b></div><div><span>Cooking time</span><b>'+esc(q.cookTime)+'</b></div></div><p>'+esc(q.guidance)+'</p><a class="source" href="'+esc(q.source)+'" target="_blank" rel="noopener noreferrer">Original recipe ↗</a>':'<p>Preheat your oven in advance. No verified oven setting for this custom formula; check a suitable recipe.</p>')+'</li></ol>';
}
function doughPlanPage(){
 let c=calc(),status=scheduleStatus(c),q=preset();
 footer(counts()+" dough portions",btn("Back","back")+btn("Choose pizzas →","next",true,!status.ok));
 return title("Your dough plan",style()[0]+" · "+counts()+" × "+(s.weight||"—")+" g · "+s.method)+'<section class="panel">'+(status.ok?'<div class="schedule-ok">✓ All preparation tasks fit your available hours.</div><div class="schedule-dates"><div><small>Start preparation</small><strong>'+esc(dateFmt(c.start))+'</strong></div><div><small>Total preparation</small><strong>'+durationLabel(c.hours)+'</strong></div></div>'+(Math.abs(c.hours-s.targetHours)>.01?'<p class="tag">Adjusted from '+durationLabel(s.targetHours)+' to suit your available hours.</p>':'')+smartTimeline(c):scheduleWarning(c)+btn("Change my preferences","back"))+'</section>'+
 (status.ok?'<section class="panel">'+yeastCompact(c)+'<p class="tag">IDY is a provisional estimate unless manually overridden. Recipe maturity still needs checking.</p>'+(q?'<p class="tag">Reference: '+esc(q.title)+' · '+esc(q.author)+(s.referenceAdapted?" · method adapted":"")+'</p><a class="source" href="'+esc(q.source)+'" target="_blank" rel="noopener noreferrer">View original recipe ↗</a>':'<p class="tag">Trial style formula; no matched reference recipe.</p>')+c.warnings.map(w=>'<p class="tag">'+esc(w)+'</p>').join("")+'</section>':'')+
 section("full-advanced","Advanced dough settings",savedDoughPanel()+doughForm()+scheduleForm()+yeastPanel()+resultPanel()+btn("Rebuild around my availability","regenerate",true));
}

function render(){rememberSections();document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.nav===nav));let html="";if(nav==="night"){html=stepper();if(step>0&&step<4)html+=cookBanner();if(step===0)html+=openingPage();if(step===1)html+=preferencePage();if(step===2)html+=doughPlanPage();if(step===3)html+=libraryPage();if(step===4){if(!scheduleStatus().ok)footer("Check schedule",btn("Back","back")+btn("Adjust dough","dough",true));html+=planPage();}}else if(nav==="library")html=libraryPage();else{footer("Dough calculator",btn("Save dough","save")+btn("Print / PDF","print",true));html=title("Dough calculator")+savedDoughPanel()+'<div class="dough-layout"><div>'+doughForm()+'</div><div>'+scheduleForm()+yeastPanel()+resultPanel()+'</div></div>'}$("#app").innerHTML=html+(storageError?'<p role="alert" class="notice">Local storage unavailable; changes may not persist.</p>':'');showToppings();}
function move(n){if(nav==="night"&&step===0&&n>0&&!syncNightDate())return;nav="night";if(n===2&&step===1)generateSmart();if(n>=3&&!scheduleStatus().ok)n=2;step=Math.max(0,Math.min(4,n));s.lastStep=step;save();render();window.scrollTo(0,0);}
function changeValue(el){let d=el.dataset,val=el.type==="checkbox"?el.checked:el.type==="number"?(el.value===""?null:el.valueAsNumber):el.value;if(el.type==="number"&&val!==null&&(!Number.isFinite(val)||val<Number(el.min)||val>Number(el.max)))return false;if(d.field){if(d.field==="weight"&&nav==="night")s.panWidth=s.panLength=0;if(!["count","extra","oven"].includes(d.field))s.autoRecipe=false;s[d.field]=el.type==="datetime-local"&&Number.isFinite(+new Date(val))?localDate(new Date(val)):val;if(d.field==="count"||d.field==="extra")s[d.field]=val===null?(d.field==="extra"?0:null):Math.round(val);if(d.field==="method"){s.prefHydration=val==="Biga"?50:100;if(val==="Direct dough")s.poolish=null;if(preset()&&val!==preset().method){s.yeastMode="estimate";if(s.scheduleMode==="original"){s.scheduleMode="custom";s.fit=false;}}}}else if(d.array){s.autoRecipe=false;s.smartError="";s.scheduleAccepted=true;s[d.array][Number(d.index)]=val;}save();return true}
function printPlan(){let details=[...document.querySelectorAll("details")],open=details.map(d=>d.open);details.forEach(d=>d.open=true);let restored=false;const restore=()=>{if(restored)return;restored=true;details.forEach((d,i)=>d.open=open[i]);};window.addEventListener("afterprint",restore,{once:true});window.print();setTimeout(restore,60000);}
document.addEventListener("click",e=>{let b=e.target.closest("button,a[data-nav]");if(!b)return;let d=b.dataset;if(d.nav){e.preventDefault();nav=d.nav;if(nav==="night")step=0;filter.recommended=true;filter.limited=true;render();window.scrollTo(0,0)}
 else if(d.style){if(syncNightDate())chooseStyle(d.style);}
 else if(d.weight){s.weight=Number(d.weight);save();render();}
 else if(d.methodChoice){s.method=d.methodChoice;baseFormula(true,true);s.smartGenerated=false;save();render();}
 else if(d.targetHours){s.targetHours=Number(d.targetHours);s.smartGenerated=false;save();render();}
 else if(d.action==="regenerate"){generateSmart();render();}

 else if(d.step!==undefined)move(Number(d.step));
 else if(d.experience){s.experience=d.experience;filter.collection="All";filter.recommended=true;filter.limited=true;save();render();}
 else if(d.recommend){const q=PRESETS.find(p=>p.id===d.recommend&&official(p));if(q){applyRecommendation(q);save();render();}}
 else if(d.action==="switch-classic"){s.style="neo";s.autoRecipe=true;save();render();}
 else if(d.mode)setScheduleMode(d.mode);
 else if(d.category!==undefined){filter.category=d.category;filter.limited=false;render();}
 else if(d.view){filter.recommended=d.view==="recommended";filter.limited=true;render();}
 else if(d.plus||d.minus){let id=d.plus||d.minus;if(d.plus&&totalCount()>=100)return;let n=Math.max(0,(s.counts[id]||0)+(d.plus?1:-1));if(n)s.counts[id]=n;else delete s.counts[id];save();let card=b.closest("article");card.querySelector(".qty strong").textContent=n;let sum=$("#selection-summary");if(sum)sum.innerHTML=selectedSummary();footer(totalCount()+" pizzas · "+counts()+" dough portions",btn("Back","back")+btn("View plan →","next",true));}
 else if(d.fav){let i=s.favorites.indexOf(d.fav);if(i<0)s.favorites.push(d.fav);else s.favorites.splice(i,1);save();if(filter.favorites)showToppings();else b.textContent=s.favorites.includes(d.fav)?"★":"☆";}
 else if(d.loadPlan!==undefined)loadPlan(Number(d.loadPlan));
 else if(d.removePlan!==undefined){if(confirm("Remove this saved pizza night?")){s.plans.splice(Number(d.removePlan),1);save();render();}}
 else if(["tonight","tomorrow","weekend"].includes(d.action))quickDate(d.action);
 else if(d.action==="new-plan")newPlan();
 else if(d.action==="resume")move(s.lastStep||0);
 else if(d.action==="more-recipes"){filter.limited=false;showToppings();}
 else if(d.action==="unused"){showUnused=!showUnused;render();}
 else if(d.action==="clear-custom"){customStarter();s.autoRecipe=false;save();render();}
 else if(d.action==="next")move(step+1);
 else if(d.action==="back")move(step-1);
 else if(d.action==="night")move(0);
 else if(d.action==="dough")move(2);
 else if(d.action==="print")printPlan();
 else if(d.action==="save-plan")savePlan();
 else if(d.action==="save"){if(calc().error||calc().pendingYeast)return;let name=prompt("Name this dough recipe");if(name?.trim()){let data=planData();for(let k of ["counts","extra","oven","style"])delete data[k];s.saved.push({name:name.trim(),data});save();render();}}});
document.addEventListener("change",e=>{let el=e.target,d=el.dataset;if(el.id==="night-date"||el.id==="night-time"){syncNightDate();return;}
 if(d.pref){s[d.pref]=el.type==="checkbox"?el.checked:el.value;s.smartGenerated=false;save();render();return;}
 if(d.duration!==undefined){if(!editDuration(el)){el.reportValidity();return;}render();return;}
 if(el.id==="start-override"){if(!el.value||!Number.isFinite(+new Date(el.value))){el.reportValidity();return;}s.smartError="";s.start=localDate(new Date(el.value));s.autoRecipe=false;s.scheduleMode="available";s.fit=true;save();render();return;}
 if(el.id==="guided-preset"){const q=PRESETS.find(p=>p.id===el.value&&official(p));if(q){loadPreset(q);s.autoRecipe=false;save();render();}return;}
 if(el.id==="preset"){s.smartError="";let p=PRESETS.find(x=>x.id===el.value);if(p)loadPreset(p);else customStarter();s.autoRecipe=false;save();render();return;}
 if(el.id==="saved"&&el.value!==""){let v=s.saved[Number(el.value)];if(v){let keep={cook:s.cook,start:s.start,plans:s.plans,saved:s.saved,favorites:s.favorites,ratings:s.ratings,counts:s.counts,extra:s.extra,oven:s.oven,lastStep:s.lastStep,style:s.style,experience:s.experience,autoRecipe:false};Object.assign(s,v.data,keep);s.scheduleMode=v.data.scheduleMode||(s.fit?"available":s.preset&&originalUnchanged(s)?"original":"custom");save();render();}return;}
 if(d.rating){let n=Number(el.value);if(n)s.ratings[d.rating]=n;else delete s.ratings[d.rating];save();if(filter.rated)showToppings();return;}
 if(["collection","favorites","rated"].includes(el.id)){filter[el.id]=el.type==="checkbox"?el.checked:el.value;showToppings();return;}
 if(d.field||d.array){if(!changeValue(el)){el.reportValidity();return;}if(el.type==="number"){if(d.field&&s[d.field]!=null){const shown=fieldValue(d.field,s[d.field]);s[d.field]=Number(shown);el.value=shown;save();}if(nav==="night"&&(step===1||step===2))render();else refreshComputed();}else if(el.type==="datetime-local"){el.value=s[d.field];if(nav==="night"&&step===2)render();else refreshComputed();}else render();}});
document.addEventListener("input",e=>{let el=e.target;if(el.id==="night-date"||el.id==="night-time"){return;}if(el.id==="search"){filter.search=el.value;showToppings();return;}if(el.type==="number"&&(el.dataset.field||el.dataset.array)&&changeValue(el))refreshComputed();});

// Version 3.0: compact recipe-book planner, with a bounded five-minute scheduling search.
const v3Days=["Sunday","Monday","Tuesday","Wednesday","Thursday","Friday","Saturday"];
function v3Init(){
 if(!Array.isArray(s.availability)||s.availability.length!==7)s.availability=v3Days.map((_,i)=>i===0||i===6?[[s.weekendFrom||"08:00",s.weekendTo==="21:00"?"22:00":s.weekendTo||"22:00"]]:[["05:00","07:00"],[s.weekdayFrom||"17:00",s.weekdayTo==="21:00"?"22:00":s.weekdayTo||"22:00"]]);
 s.prefHydration??=s.method==="Biga"?50:100;s.styleFavorites??=[];s.checkedIngredients??=[];s.diameter??=30;s.flour??=preset()?.flour||"Pizza flour";s.scheduleAccepted??=true;
}
v3Init();
function allowedTask(d,minutes=0){
 if(!Number.isFinite(+d))return false;if(s.anytime)return true;
 const m=d.getHours()*60+d.getMinutes(),parse=t=>{const a=(t||"").split(":").map(Number);return a.length===2?a[0]*60+a[1]:NaN;};
 return (s.availability[d.getDay()]||[]).some(([a,b])=>m>=parse(a)&&m+minutes<=parse(b)&&parse(b)>parse(a));
}
function smartSearch(now=new Date(),fixed=null){
 const goal=Number(s.targetHours),prefer=s.method!=="Direct dough",biga=s.method==="Biga",end=+new Date(s.cook),room=s.temps[0],cold=s.temps[1];
 if(!Number.isFinite(goal)||goal<(prefer?12:2)||goal>120||!Number.isFinite(end))return null;
 const cache=new Map(),allowed=(t,n)=>{let k=t+"|"+n;if(!cache.has(k))cache.set(k,allowedTask(new Date(t),n));return cache.get(k);};
 const prefTarget=prefer?(biga?16:goal>=36?24:12):0;
 const prefLengths=prefer?Array.from({length:biga?13:37},(_,i)=>(biga?12:8)+i*.5).sort((a,b)=>Math.abs(a-prefTarget)-Math.abs(b-prefTarget)):[0];
 const bulks=[1,.75,.5,1.5,2,2.5,3,4,6,8],warmLengths=[3,2.5,3.5,2,4,1.5,1,.75];
 const tol=ticks(Math.min(6,Math.max(1,goal*.125)));
 for(let delta=0;delta<=tol;delta++){
  let best=null,score=Infinity;
  for(const diff of delta?[-delta,delta]:[0]){
   const total=ticks(goal)+diff,start=fixed===null?end-total*TICK:+fixed,cook=fixed===null?end:start+total*TICK;
   if(start<+now||!allowed(start,prefer?10:20)||cook<=start||total<=0)continue;
   for(let ph of prefLengths){
    const mix=start+ticks(ph)*TICK;if(mix>=cook)continue;
    if(prefer&&(!allowed(mix,20)||(!biga&&!allowed(start+12*TICK,3))))continue;
    for(let bulk of bulks){
     const fridge=mix+ticks(bulk)*TICK;if(fridge>=cook)continue;
     // Bulk refrigerator option allows longer schedules without an inconvenient balling time.
     for(let bc of [0,8,12,16,18,20,22,24,30,36,42,48]){
      if(bc>0&&!allowed(fridge,3))continue;
      const ball=fridge+ticks(bc)*TICK;if(ball>=cook||!allowed(ball,15))continue;
      let rest=(cook-ball)/TICK;
      let options=rest<=48&&rest>=9?[[0,rest]]:[];
      for(const w of warmLengths){let cw=rest-ticks(w);if(cw>=48&&cw<=576&&allowed(cook-ticks(w)*TICK,5))options.push([cw,ticks(w)]);}
      for(const [bcold,warm] of options){
       let hours=[prefer?(biga?ph:1):0,prefer&&!biga?ph-1:0,bulk,bc,bcold/12,warm/12];
       let n=Math.abs(ph-prefTarget)*.24+Math.abs(bulk-1)*.7+Math.abs(warm/12-3)*.25+(bc?1.1+Math.abs(bc-24)*.025:0)+(bcold>0&&goal<12?4:0);
       if(n<score){score=n;best={hours,total:total/12,start:new Date(start),cook:new Date(cook)};}
      }
     }
    }
   }
  }
  if(best)return best;
 }
 return null;
}
function generateSmart(fixed=null){
 v3Init();baseFormula();s.fit=false;s.scheduleMode="custom";s.postCold=0;
 if(s.method==="Biga"||s.method==="Poolish"&&s.prefHydration!==100){s.yeastMode="manual";}
 else if(s.yeastMode!=="manual")s.yeastMode=preset()?.method===s.method?"reference":"estimate";
 let q=smartSearch(new Date(Math.ceil(Date.now()/TICK)*TICK),fixed);
 s.smartError=q?"":"No convenient preparation schedule found within six hours of your requested duration. Try a shorter or longer duration, change cooking time, or extend your availability. Poolish and biga need at least 12 hours in this planner.";
 s.smartGenerated=!!q;s.scheduleAccepted=true;
 if(q){s.hours=q.hours;s.start=localDate(q.start);s.cook=localDate(q.cook);s.scheduleAccepted=Math.abs(q.total-s.targetHours)<.01;}
 else s.hours=Array(6).fill(0);
 s.checkedIngredients=[];save();return !!q;
}
function chooseStyle(id){
 if(id!==s.style||!s.formulaStyle){s.style=id;s.formulaStyle="";s.smartGenerated=false;s.method="Direct dough";baseFormula(true);if(id==="custom"){s.count=null;s.weight=null;s.hydration=null;s.salt=null;s.hours=Array(6).fill(null);s.smartError="";}s.prefHydration=100;s.flour=preset()?.flour||"Pizza flour";s.diameter=30;s.yp=s.yf=null;s.checkedIngredients=[];}
 v3Init();if(s.style!=="custom"&&!s.smartGenerated&&s.hydration!=null){if(preset()?.method===s.method&&scheduleStatus().ok){s.targetHours=duration(preset());s.smartGenerated=true;}else generateSmart();}step=2;nav="night";s.lastStep=2;save();render();window.scrollTo(0,0);
}
function v3Button(label,action,primary=false){return '<button data-v3-action="'+action+'" class="'+(primary?'primary':'')+'">'+esc(label)+'</button>';}
function v3Field(label,key,min,max,inc=1){return '<label>'+esc(label)+'<input type="number" inputmode="decimal" data-v3-field="'+key+'" min="'+min+'" max="'+max+'" step="'+inc+'" value="'+esc(s[key]??"")+'"></label>';}
function v3Select(label,key,options,value=s[key]){return '<label>'+esc(label)+'<select data-v3-field="'+key+'">'+options.map(([v,t])=>'<option value="'+esc(v)+'" '+(String(value)===String(v)?"selected":"")+'>'+esc(t)+'</option>').join("")+'</select></label>';}
function v3Availability(){
 return '<label class="inline"><input type="checkbox" data-v3-field="anytime" '+(s.anytime?"checked":"")+'> Available anytime</label><p class="tag">Set up to two preparation windows per day. Leave both times blank for an unused window.</p><div class="availability-days">'+[1,2,3,4,5,6,0].map(i=>'<div><strong>'+v3Days[i]+'</strong>'+[0,1].map(j=>'<div class="avail-row"><input aria-label="'+v3Days[i]+' window '+(j+1)+' start" type="time" data-v3-window="'+i+','+j+',0" value="'+esc(s.availability[i]?.[j]?.[0]||"")+'"><span>to</span><input aria-label="'+v3Days[i]+' window '+(j+1)+' end" type="time" data-v3-window="'+i+','+j+',1" value="'+esc(s.availability[i]?.[j]?.[1]||"")+'"></div>').join("")+'</div>').join("")+'</div>';
}
function openingPage(){
 footer("Choose a dough style",v3Button("My saved plans","history"));
 const ranges={neo:"3–48",canotto:"24–72",ny:"24–72",detroit:"12–48",roman:"12–48",tavern:"12–48",haven:"24–48",sicilian:"12–48",grandma:"12–48",deep:"3–24",aus:"3–48",custom:"Your choice"};
 return title("Choose your dough","Plan a pizza night around your schedule.")+'<div class="v3-gallery">'+styles.map(([n,d,id])=>'<article class="v3-style"><button class="v3-style-select" data-style="'+id+'"><img src="style-'+id+'.jpg" alt="'+esc(n)+' pizza"><div><h2>'+esc(n)+'</h2><small>'+ranges[id]+(id==="custom"?"":" hours · typical")+'</small><p>'+esc(d)+'</p></div></button><button class="v3-heart" data-v3-favorite="'+id+'" aria-label="Favourite '+esc(n)+'">'+(s.styleFavorites.includes(id)?"♥":"♡")+'</button></article>').join("")+'</div><p class="tag">Style illustrations are AI-generated; preparation ranges are planning suggestions.</p>'+historyPanel();
}
function v3Ingredients(c){
 if(c.error)return '<p class="muted">'+esc(c.error)+'</p>';
 let totalFlour=c.list.filter(x=>["Flour","Cornmeal"].includes(x.name)).reduce((a,x)=>a+x.total,0);
 return '<div class="v3-ingredients">'+c.list.map(x=>'<label class="v3-ingredient"><input type="checkbox" data-v3-check="'+esc(x.name)+'" '+(s.checkedIngredients.includes(x.name)?"checked":"")+'><span>'+esc(x.name)+'<small>'+(x.name==="Instant dry yeast"&&c.pendingYeast?"Yeast quantity pending":num(x.total/totalFlour*100,x.name==="Instant dry yeast"?3:1)+"%"+(x.name==="Instant dry yeast"?(s.yeastMode==="manual"?" · manual":s.yeastMode==="reference"&&!c.adapted?" · original recipe":" · estimated"):"")+(s.method!=="Direct dough"&&x.a>0?" · "+s.method+" "+x.a.toFixed(x.d)+" g / final "+x.b.toFixed(x.d)+" g":""))+'</small></span><b>'+(c.pendingYeast&&x.name==="Instant dry yeast"?"—":x.total.toFixed(x.d)+" g")+'</b></label>').join("")+'</div>';
}
function doughPlanPage(){
 v3Init();const c=calc(),v=visualSchedule(),q=preset(),status=scheduleStatus(c),method=s.method,prefer=method!=="Direct dough";
 footer(counts()+" portions · "+(s.weight||"—")+" g",btn("Back","back")+btn("Choose toppings →","next",true,!status.ok));
 const presetOptions=[["","Custom dough"],...recipesForStyle().filter(official).map(p=>[p.id,p.title])];
 let recipe=v3Select("Reference recipe","recipe",presetOptions,s.preset)+(q?'<a class="source" href="'+esc(q.source)+'" target="_blank" rel="noopener">Original recipe · '+esc(q.author)+' ↗</a><p class="tag">'+esc(q.notes||"")+'</p>':'<p class="tag">Dough Lab trial style formula; no recipe source selected.</p>');
 const advanced='<div class="fields">'+v3Field("Hydration (%)","hydration",1,100,.1)+v3Field("Salt (%)","salt",0,10,.1)+v3Field("Oil (%)","oil",0,30,.1)+v3Field("Sugar (%)","sugar",0,30,.1)+v3Field("Honey (%)","honey",0,30,.1)+v3Field("Butter (%)","butter",0,50,.1)+v3Field("Cornmeal (%)","cornmeal",0,100,.1)+'</div>'+v3Select("Yeast calculation","yeastMode",[[ "estimate","Provisional estimate"],...(q&&q.method===method?[["reference","Original recipe / adjusted estimate"]]:[]),["manual","Manual IDY (grams)"]])+ (s.yeastMode==="manual"?'<div class="fields">'+(prefer?v3Field(method+" IDY (g)","yp",0,100,.001):"")+v3Field("Final dough IDY (g)","yf",0,100,.001)+'</div>':"")+(method==="Biga"||method==="Poolish"&&s.prefHydration!==100?'<div class="notice">Automatic yeast is not calibrated for this preferment. Enter manual IDY from a suitable recipe.</div>':"")+'<p class="tag">Instant dry yeast only. The current model is provisional: reference ratios scale with equivalent fermentation time and temperature.</p>'+(!c.error?c.warnings.map(w=>'<p class="tag">'+esc(w)+'</p>').join(""):"")+recipe;
 const pref=prefer?'<div class="fields">'+v3Field(method+" flour (%)","poolish",1,100,.1)+v3Field(method+" hydration (%)","prefHydration",1,150,.1)+'</div>':"";
 let schedule= '<div class="fields">'+ '<label>Cook date &amp; time<input type="datetime-local" step="300" data-v3-field="cook" value="'+esc(s.cook)+'"></label>'+v3Field("Target preparation (hours)","targetHours",2,120,1)+'</div><div class="time-choices">'+[3,12,24,48,72].map(h=>'<button data-v3-hours="'+h+'" class="'+(s.targetHours===h?"active":"")+'">'+h+' h</button>').join("")+'</div>'+v3Select("Preferment","method",[["Direct dough","Direct dough · no preferment"],["Poolish","Poolish"],["Biga","Biga"]])+'<div class="fields"><label>Room temperature (°C)<input type="number" data-v3-field="room" value="'+num(s.temps[0])+'" min="10" max="35" step=".5"></label><label>Fridge temperature (°C)<input type="number" data-v3-field="cold" value="'+num(s.temps[1])+'" min="1" max="8" step=".5"></label></div><div class="inline v3-forward">'+v3Button("Start now","now")+v3Button("Start tonight","tonight")+v3Button("Rebuild timeline","rebuild")+'</div>';
 let summary='<div class="schedule-dates"><div><small>Start preparation</small><strong>'+(v.hours?esc(dateFmt(v.start)):"—")+'</strong></div><div><small>Total preparation</small><strong>'+durationLabel(v.hours)+'</strong></div></div>'+(prefer&&!c.error?'<p class="tag">'+method+' '+durationLabel(c.poolishHours)+' · Final dough '+durationLabel(c.finalHours)+'</p>':"");
 if(!s.scheduleAccepted)summary+='<div class="notice">Adjusted from '+durationLabel(s.targetHours)+' to '+durationLabel(v.hours)+' to find a convenient preparation time. '+v3Button("Accept adjusted duration","accept")+'</div>';
 const stagesEdit='<div class="stage-headers"><span>Stage / start time</span><span>Duration</span><span>°C</span></div>'+v.rows.map(x=>stageInputs(x,false,false)).join("")+pref+(q&&q.method===method?v3Button("Restore original recipe schedule","original"):"")+'<p class="tag">Adjustments recalculate backwards from cooking time. All stage times use five-minute increments.</p>';
 return '<div class="v3-detail-head"><img src="style-'+s.style+'.jpg" alt=""><div>'+title(style()[0]+" dough",style()[1])+'</div></div><div class="v3-dough-layout"><section class="panel v3-pane"><h2>Ingredients</h2><div class="fields">'+v3Field("Dough balls / portions","count",1,100)+v3Field("Ball weight (g)","weight",50,3000)+v3Field("Pizza diameter (cm)","diameter",10,100)+v3Select("Flour","flour",[...new Set([s.flour,"Pizza flour","00 pizza flour","Bread flour","Plain flour","Caputo Pizzeria","Caputo Nuvola","Caputo Cuoco","Laucke pizza flour"])].map(x=>[x,x]))+'</div>'+doughSummary(c)+'<p class="tag">Hydration '+num(s.hydration,1)+'% · Salt '+num(s.salt,1)+'% · Instant dry yeast</p>'+v3Ingredients(c)+section("v3-dough","Adjust dough settings",advanced,s.yeastMode==="manual"&&c.pendingYeast)+savedDoughPanel()+btn("Save dough recipe","save")+'<p class="tag">Diameter is informational; portion weight controls quantities. Flour and water are rounded to whole grams.</p></section><section class="panel v3-pane"><h2>Preparation timeline</h2>'+schedule+summary+scheduleWarning(c)+(v.hours&&!c.error?smartTimeline(c):"")+section("v3-stages","Adjust stages & preferment",stagesEdit)+section("v3-avail","Preparation availability",v3Availability())+'</section></div>';
}
function render(){
 v3Init();rememberSections();document.querySelectorAll("nav button").forEach(b=>b.classList.toggle("active",b.dataset.nav===nav));let html="";
 if(nav==="night"){if(step===0)html=openingPage();else if(step<=2)html=doughPlanPage();else if(step===3)html=libraryPage();else{footer("Pizza night",btn("Back","back"));html=planPage();}}
 else if(nav==="library")html=libraryPage();
 else if(nav==="settings"){footer("Availability",v3Button("Back to dough","dough",true));html=title("Preparation availability")+ '<section class="panel">'+v3Availability()+'</section>';}
 else if(nav==="history"){footer("Saved plans",btn("New pizza night","night",true));html=title("My dough plans")+historyPanel()+savedDoughPanel();}
 else{footer("Dough calculator",btn("Save dough","save")+btn("Print / PDF","print",true));html=title("Dough calculator")+savedDoughPanel()+'<div class="dough-layout"><div>'+doughForm()+'</div><div>'+scheduleForm()+yeastPanel()+resultPanel()+'</div></div>';}
 $("#app").innerHTML=html+(storageError?'<p class="notice">Local storage unavailable.</p>':"");showToppings();
}
function move(n){
 nav="night";if(step===2&&n===1)n=0;else if(n===1)n=2;if(n===2&&!s.formulaStyle)baseFormula();if(n>=3&&!scheduleStatus().ok)n=2;step=Math.max(0,Math.min(4,n));s.lastStep=step;save();render();window.scrollTo(0,0);
}
document.addEventListener("click",e=>{
 let b=e.target.closest("button");if(!b)return;let d=b.dataset;
 if(d.v3Favorite){let id=d.v3Favorite;s.styleFavorites=s.styleFavorites.includes(id)?s.styleFavorites.filter(x=>x!==id):[...s.styleFavorites,id];}
 else if(d.v3Hours){s.targetHours=Number(d.v3Hours);generateSmart();}
 else if(d.v3Action){
  let a=d.v3Action;
  if(a==="accept"){s.scheduleAccepted=true;s.targetHours=totalHours(stages());}
  if(a==="rebuild")generateSmart();
  if(a==="original"&&preset()){setScheduleMode("original");s.smartError="";s.scheduleAccepted=true;s.targetHours=totalHours(stages());}
  if(a==="history")nav="history";
  if(a==="dough"){nav="night";step=2;}
  if(a==="now"||a==="tonight"){
   let start=new Date(Math.ceil(Date.now()/TICK)*TICK);
   if(a==="tonight"){let t=new Date(start);t.setHours(17,0,0,0);if(t>start)start=t;const end=new Date(start);end.setHours(23,59,0,0);while(start<=end&&!allowedTask(start,s.method==="Direct dough"?20:10))start=new Date(+start+TICK);if(start>end){s.smartError="No available preparation time tonight. Change your availability or choose another day.";save();render();return;}}
   generateSmart(start);
  }
 }else return;save();render();
});
document.addEventListener("change",e=>{
 const el=e.target,d=el.dataset;
 if(d.v3Check){s.checkedIngredients=el.checked?[...new Set([...s.checkedIngredients,d.v3Check])]:s.checkedIngredients.filter(x=>x!==d.v3Check);save();return;}
 if(d.v3Window){let [i,j,k]=d.v3Window.split(",").map(Number);s.availability[i][j]??=["",""];s.availability[i][j][k]=el.value;generateSmart();render();return;}
 let key=d.v3Field;if(!key)return;
 let val=el.type==="number"?(el.value===""?null:Number(el.value)):el.type==="checkbox"?el.checked:el.value;
 if(el.type==="number"&&val!==null&&(!Number.isFinite(val)||val<+el.min||val>+el.max)){el.reportValidity();return;}
 if(key==="recipe"){
  let p=PRESETS.find(x=>x.id===val);if(p){loadPreset(p);s.smartError="";s.formulaStyle=s.style;s.targetHours=duration(p);s.checkedIngredients=[];s.prefHydration=100;s.smartGenerated=true;}
  else {s.preset="";s.count=s.weight=s.hydration=s.salt=s.poolish=null;s.oil=s.honey=s.sugar=s.butter=s.cornmeal=null;s.hours=Array(6).fill(null);s.smartGenerated=false;s.smartError="";s.yeastMode="estimate";s.checkedIngredients=[];}
 }else if(key==="method"){
  if(s.method!==val){s.method=val;s.poolish=val==="Direct dough"?0:30;s.prefHydration=val==="Biga"?50:100;s.yp=s.yf=null;s.honeyPoolish=false;s.yeastMode=val==="Biga"?"manual":"estimate";generateSmart();}
 }else if(key==="room"||key==="cold"){
  if(val===null)return;for(let i of (key==="room"?[0,2,5]:[1,3,4]))s.temps[i]=val;generateSmart();
 }else{
  if(key==="cook"){if(!val||!Number.isFinite(+new Date(val)))return;val=localDate(new Date(val));}
  if(key==="count"||key==="weight")val=val==null?null:Math.round(val);
  s[key]=val;s.checkedIngredients=[];
  if(key==="prefHydration"||key==="yeastMode"){if(s.method==="Biga"||s.method==="Poolish"&&s.prefHydration!==100)s.yeastMode="manual";}
  if(["cook","targetHours","anytime"].includes(key))generateSmart();
 }
 save();render();
});
render();
