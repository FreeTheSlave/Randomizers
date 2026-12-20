'use strict';
const $=id=>document.getElementById(id);
const data=window.SPELL_DATA;
const uniq=a=>[...new Set(a)].sort((a,b)=>String(a).localeCompare(String(b)));
const pick=a=>a[Math.floor(Math.random()*a.length)];
const die=n=>1+Math.floor(Math.random()*n);
const intTable={9:[4,35,6],10:[5,40,7],11:[5,45,7],12:[6,50,7],13:[6,55,9],14:[7,60,9],15:[7,65,11],16:[8,70,11],17:[8,75,14],18:[9,85,18],19:[9,95,Infinity],20:[9,96,Infinity],21:[9,97,Infinity],22:[9,98,Infinity],23:[9,99,Infinity],24:[9,100,Infinity],25:[9,100,Infinity]};
const access=[0,1,1,2,2,3,3,4,4,5,5,5,6,6,7,7,8,8,9];
const maxAccess=level=>access[Math.min(18,level)];
const ordinal=n=>n+({1:'st',2:'nd',3:'rd'}[n]||'th');
const key=s=>s.kind+'|'+s.level+'|'+s.name.trim().toLowerCase();
function grouped(rows){
 const map=new Map();
 for(const s of rows){
  const k=key(s);
  if(!map.has(k))map.set(k,{key:k,name:s.name,level:s.level,kind:s.kind,schools:[],spheres:[],sources:[],wildOnly:false});
  const g=map.get(k);g.schools.push(s.school);g.spheres.push(...s.spheres);g.sources.push(s.source);g.wildOnly=g.wildOnly||!!s.wildOnly;
 }
 return [...map.values()].map(g=>({...g,schools:uniq(g.schools),spheres:uniq(g.spheres),sources:uniq(g.sources)}));
}
// PHB Table 22; Complete Wizard's Handbook (lesser divination); Tome of Magic.
const specialistProfiles={
 Mage:{name:'Mage (generalist)',type:'mage',opposition:[]},
 Abjurer:{name:'Abjurer',type:'school',school:'Abjuration',opposition:['Alteration','Illusion'],requirement:'WIS 15'},
 Conjurer:{name:'Conjurer',type:'school',school:'Conjuration',opposition:['Greater Divination','Evocation'],requirement:'CON 15'},
 Diviner:{name:'Diviner',type:'school',school:'Divination',opposition:['Conjuration'],requirement:'WIS 16'},
 Enchanter:{name:'Enchanter',type:'school',school:'Enchantment',opposition:['Evocation','Necromancy'],requirement:'CHA 16'},
 Illusionist:{name:'Illusionist',type:'school',school:'Illusion',opposition:['Necromancy','Evocation','Abjuration'],requirement:'DEX 16'},
 Invoker:{name:'Invoker',type:'school',school:'Evocation',opposition:['Enchantment','Conjuration'],requirement:'CON 16'},
 Necromancer:{name:'Necromancer',type:'school',school:'Necromancy',opposition:['Illusion','Enchantment'],requirement:'WIS 16'},
 Transmuter:{name:'Transmuter',type:'school',school:'Alteration',opposition:['Abjuration','Necromancy'],requirement:'DEX 15'},
 WildMage:{name:'Wild Mage',type:'wild',opposition:[],requirement:'INT 16',minInt:16},
 AirElementalist:{name:'Elementalist — Air',type:'element',element:'Air',opposition:['Earth']},
 EarthElementalist:{name:'Elementalist — Earth',type:'element',element:'Earth',opposition:['Air']},
 FireElementalist:{name:'Elementalist — Fire',type:'element',element:'Fire',opposition:['Water']},
 WaterElementalist:{name:'Elementalist — Water',type:'element',element:'Water',opposition:['Fire']}
};
const profile=id=>specialistProfiles[id]||specialistProfiles.Mage;
const minInt=p=>p.minInt||9;
// Elemental classifications matched by spell name and level to the campaign catalogue.
// Sources: Tome of Magic Appendix 1; Charles Plemons' 2e elemental school index.
// A few unambiguous extra catalogue entries are classified by their effect/name.
const elementalTags={
 "1|feather fall":["Air"],
 "1|lasting breath":["Air"],
 "1|wall of fog":["Air","Water"],
 "2|fog cloud":["Air","Water"],
 "2|ride the wind":["Air"],
 "2|stinking cloud":["Air"],
 "2|whispering wind":["Air"],
 "3|alamir's fundamental breakdown":["Air","Earth","Fire","Water"],
 "3|fly":["Air"],
 "3|gust of wind":["Air"],
 "3|water breathing":["Air","Water"],
 "3|wind wall":["Air"],
 "4|shout":["Air"],
 "4|solid fog":["Air","Water"],
 "5|airy water":["Air","Water"],
 "5|cloudkill":["Air"],
 "5|conjure elemental":["Air","Earth","Fire","Water"],
 "6|control weather":["Air"],
 "6|death fog":["Air"],
 "6|invisible stalker":["Air"],
 "7|suffocate":["Air"],
 "8|airboat":["Air"],
 "8|incendiary cloud":["Air","Fire"],
 "9|elemental aura":["Air","Earth","Fire","Water"],
 "1|fist of stone":["Earth"],
 "2|fools' gold":["Earth"],
 "4|dig":["Earth"],
 "4|stoneskin":["Earth"],
 "4|turn pebble to boulder":["Earth"],
 "5|distance distortion":["Earth"],
 "5|passwall":["Earth"],
 "5|stone shape":["Earth"],
 "5|wall of iron":["Earth"],
 "5|wall of stone":["Earth"],
 "6|glassee":["Earth"],
 "6|move earth":["Earth"],
 "6|stone to flesh":["Earth"],
 "6|transmute water to dust":["Earth","Water"],
 "7|statue":["Earth"],
 "8|glassteel":["Earth"],
 "8|sink":["Earth"],
 "9|crystalbrittle":["Earth"],
 "1|affect normal fires":["Fire"],
 "1|burning hands":["Fire"],
 "1|dancing lights":["Fire"],
 "1|fire burst":["Fire"],
 "2|flaming sphere":["Fire"],
 "2|pyrotechnics":["Fire"],
 "3|fireball":["Fire"],
 "3|flame arrow":["Fire"],
 "3|melf's minute meteors":["Fire"],
 "4|fire charm":["Fire"],
 "4|fire shield":["Fire"],
 "4|fire trap":["Fire"],
 "4|wall of fire":["Fire"],
 "6|forest's fiery constrictor":["Fire"],
 "7|delayed blast fireball":["Fire"],
 "7|malec-keth's flame fist":["Fire"],
 "9|meteor swarm":["Fire"],
 "1|metamorphose liquids":["Water"],
 "2|insatiable thirst":["Water"],
 "3|watery double":["Water"],
 "4|ice storm":["Water"],
 "4|wall of ice":["Water"],
 "5|cone of cold":["Water"],
 "6|lower water":["Water"],
 "6|otiluke's freezing sphere":["Water"],
 "6|part water":["Water"],
 "7|acid storm":["Water"],
 "8|abi-dalzim's horrid wilting":["Water"],
 "2|maximillian's earthen grasp":["Earth"],
 "3|maximillian's stone grasp":["Earth"],
 "4|conjure elemental-kin":["Air","Earth","Fire","Water"],
 "3|wall of water":["Water"],
 "5|rusting grasp":["Earth"],
 "8|heart of stone":["Earth"],
 "2|poorvan's frosted cubes":["Water"],
 "2|ring of frost":["Water"],
 "3|ice block":["Water"],
 "3|repel water":["Water"]
};
const elementsOf=s=>elementalTags[s.level+'|'+s.name.trim().toLowerCase()]||[];
const fullSchool=(school,level)=>school==='Divination'&&level>=5?'Greater Divination':school;
function barredSpell(s,p){
 if(s.wildOnly&&p.type!=='wild')return true;
 if(p.type==='school')return s.schools.some(sc=>p.opposition.includes(fullSchool(sc,s.level)));
 // Generic all-element spells remain available in their permitted elemental form.
 if(p.type==='element'){const tags=elementsOf(s);return tags.length!==4&&tags.some(e=>p.opposition.includes(e))}
 return false;
}
function isSpecialty(s,p){
 return p.type==='school'?s.schools.includes(p.school):p.type==='wild'?s.wildOnly:p.type==='element'?elementsOf(s).includes(p.element):false;
}
function learnModifier(s,p){
 if(p.type==='school')return isSpecialty(s,p)?15:-15;
 if(p.type==='wild')return isSpecialty(s,p)?10:-5;
 if(p.type==='element')return isSpecialty(s,p)?25:elementsOf(s).length?15:-25;
 return 0;
}
const adjustedChance=(base,mod)=>Math.min(100,Math.max(0,base+mod));
function spellChance(s,p,base){return barredSpell(s,p)?0:adjustedChance(base,learnModifier(s,p))}
const SPEC_WEIGHT=3;
function pickPreferred(spells,p){
 const total=spells.reduce((n,s)=>n+(isSpecialty(s,p)?SPEC_WEIGHT:1),0);
 let r=Math.random()*total;
 for(const spell of spells){r-=isSpecialty(spell,p)?SPEC_WEIGHT:1;if(r<0)return spell}
 return spells[spells.length-1];
}
function wizardPool(p,school){
 // Group first, so secondary school tags cannot be hidden by the manual school filter.
 return grouped(data.filter(s=>s.kind==='Wizard')).filter(s=>!barredSpell(s,p)&&(!school||s.schools.includes(school)));
}

function selectedRows(filters){
 return data.filter(s=>(!filters.kind||s.kind===filters.kind)&&(!filters.level||s.level===Number(filters.level))&&(!filters.school||s.school===filters.school)&&(!filters.sphere||s.spheres.includes(filters.sphere))&&(!filters.source||s.source===filters.source)&&(!filters.wild||(filters.wild==='only'?!!s.wildOnly:!s.wildOnly)));
}
const spellNameText=s=>s.name+(s.wildOnly?' (WILD MAGE ONLY)':'');
const spellGroup=s=>s.origin==='Starting'?'Starting Spells':ordinal(s.level)+' Level Spells';
function compareBookSpells(a,b){
 if(a.origin==='Starting'&&b.origin==='Starting')return 0;
 if(a.origin==='Starting')return -1;
 if(b.origin==='Starting')return 1;
 return a.level-b.level||a.name.localeCompare(b.name);
}
function layoutSpells(spells){
 let used=0;return {spells:spells.map(s=>{const start=used+1;used+=s.pages;return {...s,start,end:used}}),get used(){return used}};
}
function packVolumes(spells,capacity){
 const groups=[];let group=[],used=0;
 for(const s of spells){
  if(group.length&&used+s.pages>capacity){groups.push(group);group=[];used=0}
  group.push(s);used+=s.pages;
 }
 if(group.length||!groups.length)groups.push(group);
 return groups.map(layoutSpells);
}
function fillTravel(pool,selected,capacity,used){
 const choices=pool.filter(s=>!selected.has(s.key));
 while(choices.length){
  const i=Math.floor(Math.random()*choices.length),[s]=choices.splice(i,1);
  if(used+s.pages<=capacity){selected.add(s.key);used+=s.pages}
 }
 return selected;
}
const normalizeName=s=>s.trim().replace(/[’‘]/g,"'").toLowerCase();
function parseKnownSpells(input){
 const catalogue=grouped(selectedRows({kind:'Wizard'}));
 const result=[],unmatched=[],ambiguous=[],invalidPages=[],seen=new Set();let levelHint=null,starting=false,duplicates=0;
 for(const raw of input.split(/\r?\n/)){
  let line=raw.trim().replace(/^(?:[-*•]\s+|\d+[.)]\s+)/,'').trim();if(!line)continue;
  if(/^Wizard Spellbook\b|^Traveling Spellbook\b|^Volume \d+\s*\(/i.test(line))continue;
  if(/^Starting Spells:?$/i.test(line)){starting=true;levelHint=1;continue}
  const header=line.match(/^(\d)(?:st|nd|rd|th)?(?:[ -]+)Level(?:[ -]+Spells)?\s*:?$/i)||line.match(/^Level\s+(\d)(?:\s+Spells)?\s*:?$/i);
  if(header){levelHint=Number(header[1]);starting=false;continue}
  let pages=null,localLevel=levelHint;
  const pageMatch=line.match(/\s+[—–-]\s+(\d+)\s+pages?\b.*$/i);
  if(pageMatch){pages=Number(pageMatch[1]);line=line.slice(0,pageMatch.index).trim()}
  line=line.replace(/\s*\(WILD MAGE ONLY\)\s*$/i,'').trim();
  const levelMatch=line.match(/\s*\(level\s+(\d)\)\s*$/i);
  if(levelMatch){localLevel=Number(levelMatch[1]);line=line.slice(0,levelMatch.index).trim()}
  const alias=normalizeName(line)==="hornung's random dispatcher"?'homung':normalizeName(line)==="nahal's nonsensical nullifier"?"nahal's nonsensical nulifier":normalizeName(line);
  const matches=catalogue.filter(x=>normalizeName(x.name)===alias&&(!localLevel||x.level===localLevel));
  if(!matches.length){unmatched.push(raw.trim());continue}
  if(matches.length>1){ambiguous.push(line+' (levels '+matches.map(x=>x.level).join(', ')+')');continue}
  const spell=matches[0];if(seen.has(spell.key)){duplicates++;continue}
  seen.add(spell.key);
  if(pages!==null&&(pages<spell.level||pages>spell.level+5)){invalidPages.push(spell.name);pages=null}
  result.push({...spell,origin:starting?'Starting':'Imported',pages:pages===null?spell.level+die(6)-1:pages});
 }
 return {spells:result.sort(compareBookSpells),unmatched,ambiguous,invalidPages,duplicates};
}
function generateBook(config){
 const {level,intelligence,capacity,starting,perLevel,extra,school,learnRoll,essentials,specialist='Mage',specialtyBonus=true}=config;
 const p=profile(specialist),validInt=intelligence>=minInt(p);
 const [intLimit,chance,cap]=validInt?(intTable[intelligence]||[0,0,0]):[0,0,0];
 const pool=wizardPool(p,school);
 const learned=[];const counts=Array(10).fill(0);const seen=new Set();const attemptLog=[];
 let attempted=new Set();
 const available=limit=>pool.filter(s=>s.level<=limit&&counts[s.level]<cap&&!seen.has(s.key)&&!attempted.has(s.key));
 const acquire=(s,origin,at,roll=null,chanceUsed=null)=>{
  learned.push({...s,origin,at,roll,chanceUsed,pages:s.level+die(6)-1,specialty:isSpecialty(s,p),elements:elementsOf(s)});counts[s.level]++;seen.add(s.key);
 };
 const attempt=(at,origin)=>{
  const eligible=available(Math.min(intLimit,maxAccess(at)));
  if(!eligible.length){attemptLog.push({at,origin,success:false,reason:'No eligible spell remaining'});return}
  const chosenLevel=pick([...new Set(eligible.map(s=>s.level))]);
  const spell=pickPreferred(eligible.filter(s=>s.level===chosenLevel),p);attempted.add(spell.key);
  const chanceUsed=spellChance(spell,p,chance),modifier=learnModifier(spell,p);
  const roll=learnRoll?die(100):null,success=!learnRoll||roll<=chanceUsed;
  attemptLog.push({at,origin,spell,roll,success,chance:chanceUsed,modifier,specialty:isSpecialty(spell,p)});
  if(success)acquire(spell,origin,at,roll,chanceUsed);
 };
 if(essentials)for(const name of ['Read Magic','Detect Magic']){
  if(learned.length>=starting)break;
  const found=available(Math.min(1,intLimit)).find(s=>s.name.toLowerCase()===name.toLowerCase());
  if(found)acquire(found,'Starting',1);
 }
 // Include one specialty spell in the starting allocation if space and an eligible spell remain.
 if(learned.length<starting&&p.type!=='mage'&&!learned.some(s=>s.specialty)){
  const own=available(Math.min(1,intLimit)).filter(s=>isSpecialty(s,p));
  if(own.length)acquire(pick(own),'Starting',1);
 }
 while(learned.length<starting){
  const eligible=available(Math.min(1,intLimit));
  if(!eligible.length)break;
  acquire(pickPreferred(eligible,p),'Starting',1);
 }
 const startingLearned=learned.length;
 let bonusLearned=0;
 for(let at=2;at<=level;at++){
  attempted=new Set();
  const limit=Math.min(intLimit,maxAccess(at)),previous=Math.min(intLimit,maxAccess(at-1));
  // The PHB core specialists receive one guaranteed spell in each newly unlocked spell level.
  if(specialtyBonus&&p.type==='school'&&limit>previous){
   const own=available(limit).filter(s=>s.level===limit&&isSpecialty(s,p));
   if(own.length){acquire(pick(own),'Specialty bonus',at);bonusLearned++}
  }
  for(let i=0;i<perLevel;i++)attempt(at,'Level-up')
 }
 for(let i=0;i<extra;i++)attempt(level,'Found');
 learned.sort(compareBookSpells);
 const volumes=packVolumes(learned,capacity);
 return {config:{...config,specialist,specialtyBonus},profile:p,learned,volumes,attemptLog,counts,startingLearned,bonusLearned,chance,cap,maxLevel:Math.min(intLimit,maxAccess(level)),intLimit,success:attemptLog.filter(x=>x.success).length,totalPages:learned.reduce((n,s)=>n+s.pages,0)};
}
const escape=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const spellNameHtml=s=>escape(s.name)+(s.wildOnly?' <span class="wild-tag">WILD MAGE ONLY</span>':'');
const html=(id,v)=>$(id).innerHTML=v;
const field=id=>$(id).value;
function numberField(id,min,max,fallback){const a=$(id);let n=Number(a.value);if(a.value===''||!Number.isFinite(n))n=fallback;n=Math.max(min,Math.min(max,Math.floor(n)));a.value=n;return n}
function options(id,values,allLabel){
 const el=$(id),prev=el.value;el.replaceChildren();
 if(allLabel!==null){el.add(new Option(allLabel,''))}
 for(const val of values){const [value,label]=Array.isArray(val)?val:[val,val];el.add(new Option(label,value))}
 if([...el.options].some(x=>x.value===prev))el.value=prev;
}
const all=grouped(data),schools=uniq(data.map(s=>s.school)),spheres=uniq(data.flatMap(s=>s.spheres));
$('catalogueCount').textContent=all.length+' unique spells · local catalogue';
const readFilters=()=>({kind:field('spellClass'),level:field('spellLevel'),school:field('school'),sphere:field('sphere'),source:field('source'),wild:field('wildFilter')});
function refreshFilters(){
 const kind=field('spellClass'),rows=data.filter(s=>!kind||s.kind===kind),levels=[...new Set(rows.map(s=>s.level))].sort((a,b)=>a-b);
 options('spellLevel',levels.map(n=>[n,ordinal(n)+' level']),'Any level');
 options('school',uniq(rows.map(s=>s.school)),'Any school');
 options('sphere',uniq(rows.flatMap(s=>s.spheres)),'Any sphere');
 options('source',uniq(rows.map(s=>s.source)),'All sources');
 $('sphere').disabled=kind==='Wizard';
 updateMatches();
}
function updateMatches(){
 const pool=grouped(selectedRows(readFilters()));
 $('matchCount').textContent=pool.length;$('rollSpell').disabled=pool.length===0;
}
$('spellClass').addEventListener('change',refreshFilters);
for(const id of ['spellLevel','school','sphere','source','wildFilter'])$(id).addEventListener('change',updateMatches);
let currentSpells=[],currentBook=null,volumeIndex=0;
function spellMeta(s){return [s.kind,s.schools.join(' / '),s.spheres.length?'Spheres: '+s.spheres.join(', '):''].filter(Boolean).join(' · ')}
function rollSpells(){
 const pool=grouped(selectedRows(readFilters()));
 const wanted=numberField('quantity',1,100,1),n=Math.min(wanted,pool.length),result=[];
 for(let i=0;i<n;i++){const idx=Math.floor(Math.random()*pool.length);result.push(pool.splice(idx,1)[0])}
 currentSpells=result;
 $('spellSubtitle').textContent=n+' spell'+(n===1?'':'s')+' rolled without replacement'+(wanted>n?' · Only '+n+' matching spells available':'');
 $('copySpells').disabled=!n;
 html('spellResults',result.map(s=>'<article class="spell-card"><div class="level-glyph">'+s.level+'<small>Level</small></div><div><h3 class="spell-name">'+spellNameHtml(s)+'</h3><p class="spell-meta">'+escape(spellMeta(s))+'</p></div><span class="source-tag">'+escape(s.sources.join(' / '))+'</span></article>').join('')||'<div class="empty"><div><h3>No matching spells</h3><p>Change the filters and try again.</p></div></div>');
}
$('rollSpell').addEventListener('click',rollSpells);
$('resetSpell').addEventListener('click',()=>{$('spellClass').value='';refreshFilters();for(const id of ['spellLevel','school','sphere','source','wildFilter'])$(id).value='';$('quantity').value=1;updateMatches();});
options('intelligence',Array.from({length:25},(_,i)=>i+1),null);$('intelligence').value='15';
options('specialist',Object.entries(specialistProfiles).filter(([id])=>id!=='Mage').map(([id,p])=>[id,p.name]),null);
$('specialist').value='Abjurer';
const selectedSpecialist=()=>$('specialistEnabled').checked?field('specialist'):'Mage';
function refreshBookSchools(){
 const p=profile(selectedSpecialist()),allowed=uniq(wizardPool(p,'').flatMap(s=>s.schools));
 options('bookSchool',allowed.map(sc=>[sc,p.name==='Conjurer'&&sc==='Divination'?'Divination (levels 1–4)':sc]),'All permitted schools');
}
function chanceText(base,p){
 if(p.type==='school')return adjustedChance(base,15)+'% specialty / '+adjustedChance(base,-15)+'% other';
 if(p.type==='wild')return adjustedChance(base,10)+'% wild / '+adjustedChance(base,-5)+'% other';
 if(p.type==='element')return adjustedChance(base,25)+'% '+p.element+' / '+adjustedChance(base,15)+'% other elements / '+adjustedChance(base,-25)+'% non-elemental';
 return base+'%';
}
function updateInt(){
 const intelligence=Number(field('intelligence')),level=Math.max(1,Math.min(30,Math.floor(Number(field('wizardLevel')))||1));
 const p=profile(selectedSpecialist()),valid=intelligence>=minInt(p);
 const [limit,chance,cap]=valid?(intTable[intelligence]||[0,0,0]):[0,0,0];
 $('chance').textContent=valid?chance+'%':'—';
 $('maxLevel').textContent=limit?ordinal(Math.min(limit,maxAccess(level))):'—';
 $('maxLevel').title=limit?'Intelligence cap: '+ordinal(limit)+' level; wizard level cap: '+ordinal(maxAccess(level))+' level':'Minimum INT '+minInt(p)+' required for this wizard.';
 $('maxKnown').textContent=valid?(cap===Infinity?'All':cap):'—';
 $('specialistControls').hidden=p.type==='mage';
 $('bonusControl').hidden=p.type!=='school';
 $('wildAccess').textContent=p.type==='wild'?'Wild Mage-only spells are available and favored.':'Wild Mage-only spells are excluded.';
 if(p.type!=='mage'){
  const school=p.type==='school'?p.school:p.type==='wild'?'Wild Magic':'Elemental '+p.element;
  const opposition=p.opposition.length?p.opposition.join(' · '):'None';
  const details=(!valid?'Minimum Intelligence '+minInt(p)+' required.':chanceText(chance,p));
  html('specialistInfo','<div class="specialist-info-title">'+escape(school)+'</div><div class="specialist-line"><span>Learn chance</span><strong>'+escape(details)+'</strong></div><div class="specialist-line"><span>Opposition</span><strong>'+escape(opposition)+'</strong></div>'+(p.requirement?'<div class="field-note">Class prerequisite: '+escape(p.requirement)+(p.type==='school'?' (not checked by spellbook tool)':'')+'</div>':'')+(p.name==='Conjurer'?'<div class="field-note">Lesser divination (levels 1–4) is allowed.</div>':'')+(p.type==='element'?'<div class="field-note">Element tags are matched to the catalogue; unclassified spells count as non-elemental.</div>':''));
 }
 $('rollBook').disabled=p.type==='wild'&&!valid;
}
function changeSpecialist(){refreshBookSchools();updateInt()}
$('wizardLevel').addEventListener('input',updateInt);$('intelligence').addEventListener('change',updateInt);
$('specialistEnabled').addEventListener('change',changeSpecialist);$('specialist').addEventListener('change',changeSpecialist);
changeSpecialist();
function bookConfig(){
 return {level:numberField('wizardLevel',1,30,5),intelligence:Number(field('intelligence')),capacity:Number(field('capacity')),starting:numberField('starting',0,30,5),perLevel:numberField('perLevel',0,20,3),extra:numberField('extra',0,200,3),school:field('bookSchool'),specialist:selectedSpecialist(),specialtyBonus:$('specialtyBonus').checked,learnRoll:$('learnRoll').checked,essentials:$('essentials').checked};
}
function rollBook(){
 if($('rollBook').disabled)return;
 currentBook=generateBook(bookConfig());volumeIndex=0;travelSelection.generated.clear();updateInt();renderBook();
}
$('rollBook').addEventListener('click',rollBook);
$('resetBook').addEventListener('click',()=>{for(const [id,v] of Object.entries({wizardLevel:5,intelligence:15,capacity:100,starting:5,perLevel:3,extra:3,bookSchool:'',specialist:'Abjurer'}))$(id).value=v;$('specialistEnabled').checked=false;$('learnRoll').checked=$('essentials').checked=$('specialtyBonus').checked=true;changeSpecialist()});
const wizardTitle=c=>c.specialist&&c.specialist!=='Mage'?profile(c.specialist).name:'wizard';
function renderBook(){
 const b=currentBook,c=b.config,v=b.volumes[volumeIndex],volCount=b.volumes.length;
 $('bookSubtitle').textContent='Level '+c.level+' '+wizardTitle(c)+' · INT '+c.intelligence+' · '+c.capacity+' pages per volume';
 $('copyBook').disabled=b.learned.length===0; $('openTravel').disabled=b.learned.length===0;
 let last='';
 const rows=v.spells.map(s=>{let group='';const label=spellGroup(s);if(label!==last){last=label;group='<tr class="level-divider"><td colspan="4">'+label+'</td></tr>'}
 return group+'<tr><td>'+spellNameHtml(s)+(s.specialty?'<span class="specialty-tag">SPECIALTY</span>':'')+'<span class="table-sub">'+escape(s.schools.join(' / '))+' · '+escape(s.sources.join(' / '))+(b.profile.type==='element'&&s.elements.length?' · '+escape(s.elements.join(' / ')):'')+'</span></td><td class="num">'+s.start+(s.start===s.end?'':'–'+s.end)+'</td><td class="num">'+s.pages+'</td><td>'+escape(s.origin)+(s.origin==='Level-up'||s.origin==='Specialty bonus'?' · L'+s.at:'')+'</td></tr>'}).join('');
 const notes=b.startingLearned<c.starting?'<div class="notice">Only '+b.startingLearned+' starting spells could be learned under the selected Intelligence or school limit.</div>':'';
 html('bookResults','<div class="stats"><div><small>Spells learned</small><strong>'+b.learned.length+'</strong></div><div><small>Total pages used</small><strong>'+b.totalPages+'</strong></div><div><small>Volumes</small><strong>'+volCount+'</strong></div></div><p class="summary-note">'+b.startingLearned+' starting spells · '+b.success+' of '+b.attemptLog.length+' later attempts successful'+(b.bonusLearned?' · '+b.bonusLearned+' automatic specialty spells':'')+(b.profile.type!=='mage'?' · '+b.learned.filter(s=>s.specialty).length+' specialty spells':'')+(c.learnRoll?' · '+chanceText(b.chance,b.profile):' · Learn rolls disabled')+'</p>'+notes+(volCount>1?'<div class="volume-tabs" aria-label="Spellbook volumes">'+b.volumes.map((x,i)=>'<button class="volume-tab '+(i===volumeIndex?'active':'')+'" data-volume="'+i+'">Volume '+(i+1)+' · '+x.used+'/'+c.capacity+' pg</button>').join('')+'</div>':'')+'<div class="volume-header"><h3>Spellbook'+(volCount>1?' '+(volumeIndex+1):'')+'</h3><button class="copy" id="copyVolume" '+(!v.spells.length?'disabled':'')+'>Copy volume</button></div><div class="page-info"><span>'+v.used+' / '+c.capacity+' pages used</span><span>'+(c.capacity-v.used)+' blank pages</span></div><div class="meter" role="progressbar" aria-label="Pages used" aria-valuenow="'+v.used+'" aria-valuemax="'+c.capacity+'"><div style="width:'+v.used/c.capacity*100+'%"></div></div>'+(v.spells.length?'<div class="table-wrap"><table><thead><tr><th>Spell</th><th class="num">Page range</th><th class="num">Pages</th><th>Acquired</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty"><div><h3>Empty spellbook</h3><p>No spells were learned. Change the settings or generate again.</p></div></div>')+'<details class="roll-details"><summary>View learning rolls ('+b.attemptLog.length+')</summary><ul>'+b.attemptLog.map(a=>'<li>L'+a.at+' · '+escape(a.origin)+' · '+(a.spell?spellNameHtml(a.spell)+(a.roll===null?'':' · d100: '+a.roll+' vs '+a.chance+'%'+(a.modifier?' ('+(a.modifier>0?'+':'')+a.modifier+' pts)':''))+(a.success?' — Learned':' — Failed'):escape(a.reason))+'</li>').join('')+'</ul></details>');
 for(const el of document.querySelectorAll('[data-volume]'))el.addEventListener('click',()=>{volumeIndex=Number(el.dataset.volume);renderBook()});
 $('copyVolume').addEventListener('click',()=>copyText(formatBook(b,volumeIndex)));
}
function formatSpells(spells){
 const out=[];let last='';
 for(const s of spells){const label=spellGroup(s);if(label!==last){out.push('',label);last=label}
 out.push('\t'+spellNameText(s)+' — '+s.pages+' page'+(s.pages===1?'':'s')+' (p. '+s.start+(s.start===s.end?'':'–'+s.end)+')')}
 return out;
}
function formatBook(b,index=null){
 const c=b.config;return ['Wizard Spellbook — Level '+c.level+', INT '+c.intelligence+(c.specialist!=='Mage'?', '+wizardTitle(c):''),...b.volumes.flatMap((v,i)=>index!==null&&i!==index?[]:['','Volume '+(i+1)+' ('+v.used+'/'+c.capacity+' pages; '+(c.capacity-v.used)+' blank)',...formatSpells(v.spells)])].join('\n');
}
let toastTimer;function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').hidden=true,2500)}
async function copyText(value){try{await navigator.clipboard.writeText(value);toast('Copied to clipboard')}catch(e){const ta=document.createElement('textarea');ta.value=value;ta.style.position='fixed';ta.style.opacity='0';document.body.append(ta);ta.select();let success=false;try{success=document.execCommand('copy')}catch{}ta.remove();toast(success?'Copied to clipboard':'Copy unavailable in this browser')}}
$('copySpells').addEventListener('click',()=>copyText(currentSpells.map(s=>spellNameText(s)+' — '+ordinal(s.level)+' level ('+spellMeta(s)+') · '+s.sources.join(' / ')).join('\n')));
$('copyBook').addEventListener('click',()=>copyText(formatBook(currentBook)));
const travelSelection={generated:new Set(),pasted:new Set()};
let importedSpells=[];
const travelKind=()=>field('travelSource');
const travelCapacity=()=>Number(field('travelCapacity'));
const travelPool=()=>travelKind()==='generated'?(currentBook?.learned||[]):importedSpells;
const travelSelected=()=>travelSelection[travelKind()];
const selectedTravelSpells=()=>travelPool().filter(s=>travelSelected().has(s.key)).sort(compareBookSpells);
const usedTravel=()=>selectedTravelSpells().reduce((n,s)=>n+s.pages,0);
const visibleTravelPool=()=>travelPool().filter(s=>(!field('travelLevel')||Number(field('travelLevel'))===s.level)&&normalizeName(s.name).includes(normalizeName(field('travelSearch'))));
options('travelLevel',Array.from({length:9},(_,i)=>[i+1,ordinal(i+1)+' level']),'Any level');
function renderTravelPool(){
 const pool=visibleTravelPool(),selected=travelSelected();
 $('travelPoolCount').textContent=pool.length+' of '+travelPool().length;
 let last='';
 html('travelPool',pool.map(s=>{
  const label=spellGroup(s),heading=label!==last?'<div class="travel-group">'+label+'</div>':'';last=label;
  return heading+'<label class="travel-choice"><input type="checkbox" data-travel-key="'+escape(s.key)+'" '+(selected.has(s.key)?'checked':'')+'><span class="choice-name">'+spellNameHtml(s)+'<small>'+escape(s.schools.join(' / '))+'</small></span><span class="choice-pages">'+s.pages+' pg</span></label>';
 }).join('')||'<div class="pool-empty">'+(travelPool().length?'No spells match your filters.':'No spells loaded. Generate a wizard collection or paste a list.')+'</div>');
 for(const el of document.querySelectorAll('[data-travel-key]'))el.addEventListener('change',()=>{
  const key=el.dataset.travelKey,s=travelPool().find(x=>x.key===key);
  if(el.checked){if(usedTravel()+s.pages<=travelCapacity())selected.add(key);else el.checked=false}else selected.delete(key);
  updateTravelResult();
 });
}
function updateTravelResult(){
 const chosen=selectedTravelSpells(),v=layoutSpells(chosen),capacity=travelCapacity(),remaining=capacity-v.used;
 $('copyTravel').disabled=!chosen.length||remaining<0;
 $('randomTravel').disabled=!visibleTravelPool().some(s=>!travelSelected().has(s.key)&&s.pages<=remaining);
 $('clearTravel').disabled=!chosen.length;
 for(const el of document.querySelectorAll('[data-travel-key]')){
  const s=travelPool().find(x=>x.key===el.dataset.travelKey);
  el.checked=travelSelected().has(s.key);el.disabled=!el.checked&&s.pages>remaining;
 }
 let last='';
 const rows=v.spells.map(s=>{const label=spellGroup(s);const group=label!==last?'<tr class="level-divider"><td colspan="4">'+label+'</td></tr>':'';last=label;
 return group+'<tr><td>'+spellNameHtml(s)+'<span class="table-sub">'+escape(s.schools.join(' / '))+'</span></td><td class="num">'+s.start+(s.start===s.end?'':'–'+s.end)+'</td><td class="num">'+s.pages+'</td><td class="num"><button class="remove-travel" data-remove-key="'+escape(s.key)+'" aria-label="Remove '+escape(s.name)+'">×</button></td></tr>'}).join('');
 html('travelResults','<div class="stats travel-count-summary"><div><small>Selected spells</small><strong>'+chosen.length+'</strong></div><div><small>Pages used</small><strong>'+v.used+'</strong></div><div><small>Blank pages</small><strong>'+Math.max(0,remaining)+'</strong></div></div><div class="'+(remaining<0?'over-limit':'')+'"><div class="page-info"><span>'+v.used+' / '+capacity+' pages used</span><span>'+(remaining<0?(-remaining)+' pages over capacity':remaining+' blank pages')+'</span></div><div class="meter" role="progressbar" aria-label="Pages used" aria-valuenow="'+Math.min(v.used,capacity)+'" aria-valuemax="'+capacity+'"><div style="width:'+Math.min(100,v.used/capacity*100)+'%"></div></div></div>'+(remaining<0?'<div class="notice">Remove spells until the selection fits the chosen book capacity.</div>':'')+(rows?'<div class="table-wrap travel-result"><table><thead><tr><th>Spell</th><th class="num">Page range</th><th class="num">Pages</th><th class="num"></th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty"><div><div class="empty-icon" aria-hidden="true">▥</div><h3>No spells selected</h3><p>Choose spells from the list or use Random fill.</p></div></div>'));
 for(const el of document.querySelectorAll('[data-remove-key]'))el.addEventListener('click',()=>{travelSelected().delete(el.dataset.removeKey);updateTravelResult()});
}
function renderTravel(){
 const isGenerated=travelKind()==='generated';
 $('generatedSource').hidden=!isGenerated;$('pastedSource').hidden=isGenerated;
 if(isGenerated&&!currentBook)rollBook();
 if(isGenerated&&!currentBook){html('generatedInfo','<strong>No valid wizard collection</strong><br>Check Intelligence and specialization in Wizard Spellbook.');renderTravelPool();updateTravelResult();return;}
 if(isGenerated){const c=currentBook.config;html('generatedInfo','<strong>Level '+c.level+' '+wizardTitle(c)+' · INT '+c.intelligence+'</strong><br>'+currentBook.learned.length+' known spells across '+currentBook.volumes.length+' volume'+(currentBook.volumes.length===1?'':'s'))}
 renderTravelPool();updateTravelResult();
}
$('travelSource').addEventListener('change',()=>{renderTravel()});
for(const id of ['travelLevel','travelSearch'])$(id).addEventListener(id==='travelSearch'?'input':'change',()=>{renderTravelPool();updateTravelResult()});
$('travelCapacity').addEventListener('change',updateTravelResult);
$('loadPasted').addEventListener('click',()=>{
 const r=parseKnownSpells(field('pastedSpells'));importedSpells=r.spells;travelSelection.pasted.clear();
 const notes=['<p>'+r.spells.length+' unique wizard spells loaded.</p>'];
 if(r.duplicates)notes.push('<p>'+r.duplicates+' duplicate entries skipped.</p>');
 for(const [list,label] of [[r.unmatched,'Unmatched'],[r.ambiguous,'Ambiguous (add spell level)'],[r.invalidPages,'Invalid page costs rerolled']])if(list.length)notes.push('<p class="import-warning">'+label+': '+list.map(escape).join('; ')+'</p>');
 html('importNote',notes.join(''));renderTravel();
});
$('randomTravel').addEventListener('click',()=>{fillTravel(visibleTravelPool(),travelSelected(),travelCapacity(),usedTravel());updateTravelResult()});
$('clearTravel').addEventListener('click',()=>{travelSelected().clear();updateTravelResult()});
$('copyTravel').addEventListener('click',()=>{const v=layoutSpells(selectedTravelSpells()),capacity=travelCapacity();if(v.used<=capacity&&v.spells.length)copyText(['Traveling Spellbook ('+v.used+'/'+capacity+' pages; '+(capacity-v.used)+' blank)',...formatSpells(v.spells)].join('\n'))});
function switchMode(mode){
 for(const el of document.querySelectorAll('.tab')){const active=el.dataset.mode===mode;el.classList.toggle('active',active);el.setAttribute('aria-selected',String(active))}
 for(const name of ['spell','book','travel'])$(name+'Mode').hidden=mode!==name;
 if(mode==='book'&&!currentBook)rollBook();
 if(mode==='travel')renderTravel();
}
$('openTravel').addEventListener('click',()=>{$('travelSource').value='generated';switchMode('travel')});
$('goToBook').addEventListener('click',()=>switchMode('book'));
for(const button of document.querySelectorAll('.tab'))button.addEventListener('click',()=>switchMode(button.dataset.mode));
refreshFilters();rollSpells();
