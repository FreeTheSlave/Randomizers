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
 // Player's Option: Spells & Magic, Tables 2 and 4 and class descriptions.
 Dimensionalist:{name:'Dimensionalist',type:'advanced',category:'effect',school:'Dimension',opposition:['Enchantment','Necromancy'],requirement:'INT 16',minInt:16},
 ForceMage:{name:'Force Mage',type:'advanced',category:'effect',school:'Force',opposition:['Alteration','Divination'],requirement:'INT 12, CON 15',minInt:12},
 Mentalist:{name:'Mentalist',type:'advanced',category:'effect',school:'Mentalism',opposition:['Alteration','Necromancy'],requirement:'INT 15, WIS 16',minInt:15},
 ShadowMage:{name:'Shadow Mage',type:'advanced',category:'effect',school:'Shadow',opposition:['Evocation','Abjuration'],requirement:'INT 15, WIS 16',minInt:15},
 Alchemist:{name:'Alchemist',type:'advanced',category:'thaumaturgy',school:'Alchemy',opposition:['Illusion','Necromancy'],requirement:'INT 15, DEX 14',minInt:15},
 Artificer:{name:'Artificer',type:'advanced',category:'thaumaturgy',school:'Artifice',opposition:['Enchantment (living beings)','Necromancy'],requirement:'INT 12, CON 15',minInt:12},
 Geometer:{name:'Geometer',type:'advanced',category:'thaumaturgy',school:'Geometry',opposition:['Enchantment','Illusion'],requirement:'INT 15, WIS 14',minInt:15},
 SongMage:{name:'Song Mage',type:'advanced',category:'thaumaturgy',school:'Song',opposition:['Necromancy','Divination','Evocation'],requirement:'INT 14, CHA 15',minInt:14},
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
// Player's Option: Spells & Magic, Appendix 3, schools of effect and thaumaturgy.
// Only classifications matched to existing catalogue spells are included.
const advancedTags={
 "1|affect normal fires":["Alchemy"],
 "1|alarm":["Geometry"],
 "1|armor":["Force"],
 "1|audible glamer":["Song"],
 "1|charm person":["Mentalism","Song"],
 "1|chill touch":["Shadow"],
 "1|chromatic orb":["Artifice"],
 "1|detect phase":["Dimension"],
 "1|dictation":["Geometry"],
 "1|enlarge":["Dimension"],
 "1|erase":["Geometry"],
 "1|find familiar":["Song"],
 "1|fire burst":["Alchemy"],
 "1|friends":["Song"],
 "1|gaze reflection":["Dimension"],
 "1|grease":["Alchemy"],
 "1|hypnotism":["Mentalism"],
 "1|magic missile":["Force"],
 "1|mending":["Artifice"],
 "1|metamorphose liquids":["Alchemy"],
 "1|patternweave":["Alchemy"],
 "1|protection from evil":["Alchemy"],
 "1|shield":["Force","Geometry"],
 "1|sleep":["Shadow","Song"],
 "1|spook":["Mentalism","Shadow"],
 "1|taunt":["Song"],
 "1|tenser's floating disc":["Force"],
 "2|bind":["Artifice"],
 "2|blur":["Shadow"],
 "2|darkness, 15' radius":["Shadow"],
 "2|deeppockets":["Dimension"],
 "2|displace self":["Dimension"],
 "2|esp":["Mentalism"],
 "2|fools' gold":["Alchemy"],
 "2|forget":["Mentalism","Song"],
 "2|glitterdust":["Alchemy"],
 "2|hornung's baneful deflector":["Geometry"],
 "2|hypnotic pattern":["Geometry"],
 "2|leomund's trap":["Artifice"],
 "2|levitate":["Force"],
 "2|melf's acid arrow":["Alchemy"],
 "2|moon rune":["Artifice","Geometry"],
 "2|pyrotechnics":["Alchemy"],
 "2|ray of enfeeblement":["Shadow"],
 "2|rope trick":["Dimension"],
 "2|scare":["Shadow"],
 "2|sense shifting":["Alchemy"],
 "2|spectral hand":["Shadow"],
 "2|stinking cloud":["Alchemy"],
 "2|summon swarm":["Song"],
 "2|tasha's uncontrollable hideous laughter":["Song"],
 "2|wall of gloom":["Shadow"],
 "2|whispering wind":["Song"],
 "3|alamir's fundamental breakdown":["Alchemy"],
 "3|blink":["Dimension"],
 "3|clairaudience":["Mentalism"],
 "3|clairvoyance":["Mentalism"],
 "3|fireflow":["Song"],
 "3|flame arrow":["Alchemy","Artifice"],
 "3|hold person":["Song"],
 "3|item":["Artifice"],
 "3|lance of disruption":["Force"],
 "3|lesser sign of sealing":["Geometry"],
 "3|lorloveim's creeping shadow":["Shadow"],
 "3|melf's minute meteors":["Alchemy","Artifice"],
 "3|monster summoning i":["Song"],
 "3|non-detection":["Shadow"],
 "3|phantom steed":["Shadow"],
 "3|protection from evil, 10' radius":["Alchemy"],
 "3|secret page":["Geometry"],
 "3|sepia snake sigil":["Geometry"],
 "3|solvent of corrosion":["Alchemy"],
 "3|spirit armor":["Shadow"],
 "3|suggestion":["Mentalism","Song"],
 "3|wraithform":["Shadow"],
 "4|charm monster":["Mentalism","Song"],
 "4|confusion":["Song"],
 "4|conjure elemental-kin":["Geometry"],
 "4|dimension door":["Dimension","Shadow"],
 "4|emotion":["Song"],
 "4|enchanted weapon":["Alchemy","Artifice"],
 "4|enervation":["Shadow"],
 "4|evard's black tentacles":["Shadow"],
 "4|explosive runes":["Artifice","Geometry"],
 "4|fear":["Shadow"],
 "4|fire charm":["Alchemy"],
 "4|fire trap":["Alchemy","Geometry"],
 "4|lesser geas":["Song"],
 "4|magic mirror":["Artifice"],
 "4|minor creation":["Shadow"],
 "4|minor globe of invulnerability":["Geometry"],
 "4|monster summoning ii":["Song"],
 "4|mordenkainen's force missiles":["Force"],
 "4|otiluke's resilient sphere":["Force"],
 "4|phantasmal killer":["Mentalism"],
 "4|psychic protection":["Mentalism"],
 "4|rainbow pattern":["Geometry"],
 "4|rary's mnemonic enhancer":["Mentalism"],
 "4|shadow monsters":["Shadow"],
 "4|shout":["Song"],
 "4|summon lycanthrope":["Song"],
 "4|thunder staff":["Artifice","Geometry"],
 "4|vitriolic sphere":["Alchemy"],
 "5|animate dead":["Geometry"],
 "5|avoidance":["Geometry"],
 "5|bigby's interposing hand":["Force"],
 "5|chaos":["Song"],
 "5|cloudkill":["Alchemy"],
 "5|conjure elemental":["Geometry"],
 "5|demishadow monsters":["Shadow"],
 "5|dismissal":["Song"],
 "5|distance distortion":["Dimension"],
 "5|domination":["Mentalism"],
 "5|fabricate":["Alchemy"],
 "5|feeblemind":["Mentalism"],
 "5|hold monster":["Song"],
 "5|improved blink":["Dimension"],
 "5|khazid's procurement":["Geometry"],
 "5|leomund's lamentable belaborment":["Song"],
 "5|leomund's secret chest":["Dimension"],
 "5|magic jar":["Mentalism"],
 "5|magic staff":["Artifice"],
 "5|major creation":["Shadow"],
 "5|monster summoning iii":["Song"],
 "5|mordenkainen's faithful hound":["Shadow"],
 "5|passwall":["Shadow"],
 "5|rusting grasp":["Alchemy"],
 "5|sending":["Mentalism"],
 "5|shadow door":["Shadow"],
 "5|shadow magic":["Shadow"],
 "5|telekinesis":["Force"],
 "5|tenser's destructive resonance":["Force"],
 "5|vandarien's vile venom":["Alchemy"],
 "5|von gasik's refusal":["Geometry"],
 "5|wall of force":["Force"],
 "6|arrow of bone":["Artifice"],
 "6|bigby's forceful hand":["Force"],
 "6|bloodstone's spectral steed":["Shadow"],
 "6|control weather":["Song"],
 "6|death fog":["Alchemy"],
 "6|demishadow magic":["Shadow"],
 "6|dimensional blade":["Dimension","Artifice"],
 "6|ensnarement":["Geometry"],
 "6|etherealness":["Dimension"],
 "6|eyebite":["Mentalism"],
 "6|geas":["Mentalism"],
 "6|glassee":["Alchemy"],
 "6|globe of invulnerability":["Geometry"],
 "6|greater sign of sealing":["Geometry"],
 "6|guards and wards":["Geometry"],
 "6|lorloveim's shadowy transformation":["Shadow"],
 "6|mass suggestion":["Mentalism","Song"],
 "6|monster summoning iv":["Song"],
 "6|repulsion":["Force"],
 "6|shades":["Shadow"],
 "6|stone to flesh":["Alchemy"],
 "6|transmute water to dust":["Alchemy"],
 "7|acid storm":["Alchemy"],
 "7|banishment":["Song"],
 "7|bigby's grasping hand":["Force"],
 "7|charm plants":["Song"],
 "7|descent into madness":["Mentalism"],
 "7|drawmij's instant summons":["Dimension"],
 "7|duo-dimension":["Dimension","Shadow"],
 "7|forcecage":["Force"],
 "7|monster summoning v":["Song"],
 "7|mordenkainen's magnificent mansion":["Dimension"],
 "7|mordenkainen's sword":["Force"],
 "7|neutralize gas":["Alchemy"],
 "7|phase door":["Dimension","Shadow","Geometry"],
 "7|power word, stun":["Song"],
 "7|sequester":["Geometry"],
 "7|shadow walk":["Dimension","Shadow"],
 "7|shadowcat":["Shadow"],
 "7|spell shape":["Song"],
 "7|statue":["Alchemy"],
 "7|steal enchantment":["Artifice"],
 "7|vanish":["Geometry"],
 "8|analyze dweomer":["Artifice"],
 "8|antipathy-sympathy":["Artifice"],
 "8|bigby's clenched fist":["Force"],
 "8|binding":["Geometry","Song"],
 "8|demand":["Mentalism"],
 "8|glassteel":["Alchemy"],
 "8|incendiary cloud":["Alchemy"],
 "8|mass charm":["Song"],
 "8|maze":["Dimension","Shadow","Geometry"],
 "8|mind blank":["Mentalism"],
 "8|monster summoning vi":["Song"],
 "8|otiluke's telekinetic sphere":["Force"],
 "8|otto's irresistible dance":["Song"],
 "8|power word, blind":["Song"],
 "8|symbol":["Geometry"],
 "8|trap the soul":["Geometry"],
 "9|bigby's crushing hand":["Force"],
 "9|crystalbrittle":["Alchemy"],
 "9|energy drain":["Shadow"],
 "9|gate":["Dimension","Geometry"],
 "9|monster summoning vii":["Song"],
 "9|power word, kill":["Song"],
 "9|programmed amnesia":["Mentalism"],
 "9|shape change":["Artifice","Geometry"],
 "9|sphere of ultimate destruction":["Dimension"],
 "9|time stop":["Dimension"],
 "9|wail of the banshee":["Song"]
};
const spellTagKey=s=>s.level+'|'+s.name.trim().toLowerCase();
const advancedSchoolsOf=s=>s.kind==='Wizard'?(advancedTags[spellTagKey(s)]||[]):[];
const universalMagic=new Set(["1|cantrip","1|comprehend languages","1|detect magic","1|hold portal","1|identify","1|read magic","1|wizard mark","2|knock","2|protection from cantrips","2|wizard lock","3|dispel magic","4|remove curse","5|teleport","6|enchant an item","7|teleport without error","8|greater permanency","9|astral spell"]);
const isUniversal=s=>s.kind==='Wizard'&&universalMagic.has(spellTagKey(s));
// Artificers may enchant objects, but not living beings. Unknown enchantment effects
// are treated conservatively as barred; these item-only spells are verified.
const artificerItemSpells=new Set(['2|bind','2|deeppockets','4|enchanted weapon','5|magic staff','7|steal enchantment']);
const isStandardSpecialist=p=>p.type==='school'||p.type==='advanced';
const allSchoolTags=s=>uniq([...s.schools,...advancedSchoolsOf(s)]);
const fullSchool=(school,level)=>school==='Divination'&&level>=5?'Greater Divination':school;
const isStarterEssential=s=>s.kind==='Wizard'&&s.level===1&&['read magic','detect magic'].includes(s.name.trim().toLowerCase());
function barredSpell(s,p){
 if(isStarterEssential(s))return false;
 if(s.wildOnly&&p.type!=='wild')return true;
 if(p.type==='school')return s.schools.some(sc=>p.opposition.includes(fullSchool(sc,s.level)));
 if(p.type==='advanced'){
  // Universal magic replaces lesser divination for the supplemental schools.
  if(isUniversal(s))return false;
  return s.schools.some(sc=>p.opposition.includes(sc)||(sc==='Enchantment'&&p.school==='Artifice'&&!artificerItemSpells.has(spellTagKey(s))));
 }
 // Generic all-element spells remain available in their permitted elemental form.
 if(p.type==='element'){const tags=elementsOf(s);return tags.length!==4&&tags.some(e=>p.opposition.includes(e))}
 return false;
}
function isSpecialty(s,p){
 return p.type==='school'?s.schools.includes(p.school):p.type==='advanced'?advancedSchoolsOf(s).includes(p.school):p.type==='wild'?s.wildOnly:p.type==='element'?elementsOf(s).includes(p.element):false;
}
function learnModifier(s,p){
 if(isStandardSpecialist(p))return isSpecialty(s,p)?15:-15;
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
 return grouped(data.filter(s=>s.kind==='Wizard')).filter(s=>!barredSpell(s,p)&&(!school||allSchoolTags(s).includes(school)));
}

function selectedRows(filters){
 return data.filter(s=>(!filters.kind||s.kind===filters.kind)&&(!filters.level||s.level===Number(filters.level))&&(!filters.school||s.school===filters.school||advancedSchoolsOf(s).includes(filters.school))&&(!filters.sphere||s.spheres.includes(filters.sphere))&&(!filters.source||s.source===filters.source)&&(!filters.wild||(filters.wild==='only'?!!s.wildOnly:!s.wildOnly)));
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
 const {level,intelligence,capacity,perLevel,extra,school,learnRoll,specialist='Mage',specialtyBonus=true}=config;
 const starting=Math.max(2,Math.floor(Number(config.starting)||2));
 const p=profile(specialist),validInt=intelligence>=minInt(p);
 const [intLimit,chance,cap]=validInt?(intTable[intelligence]||[0,0,0]):[0,0,0];
 const pool=wizardPool(p,school);
 const learned=[];const counts=Array(10).fill(0);const seen=new Set();const attemptLog=[];
 let attempted=new Set();
 const available=limit=>pool.filter(s=>s.level<=limit&&counts[s.level]<cap&&!seen.has(s.key)&&!attempted.has(s.key));
 const acquire=(s,origin,at,roll=null,chanceUsed=null,given=false)=>{
  learned.push({...s,origin,at,roll,chanceUsed,given,pages:s.level+die(6)-1,specialty:isSpecialty(s,p),elements:elementsOf(s)});counts[s.level]++;seen.add(s.key);
 };
 const attempt=(at,origin,preferSpecialty=false)=>{
  const eligible=available(Math.min(intLimit,maxAccess(at)));
  if(!eligible.length){attemptLog.push({at,origin,success:false,reason:'No eligible spell remaining'});return}
  const chosenLevel=pick([...new Set(eligible.map(s=>s.level))]);
  const choices=eligible.filter(s=>s.level===chosenLevel),own=preferSpecialty?choices.filter(s=>isSpecialty(s,p)):[];
  const spell=pickPreferred(own.length?own:choices,p);attempted.add(spell.key);
  const chanceUsed=spellChance(spell,p,chance),modifier=learnModifier(spell,p);
  // All non-essential starting spells ALWAYS require a learning roll.
  // The later-roll toggle applies only to level-up and found spells.
  const mustRoll=origin==='Starting'||learnRoll;
  const roll=mustRoll?die(100):null,success=!mustRoll||roll<=chanceUsed;
  attemptLog.push({at,origin,spell,roll,success,chance:chanceUsed,modifier,specialty:isSpecialty(spell,p)});
  if(success)acquire(spell,origin,at,roll,chanceUsed);
 };
 // These two spells are given to every valid wizard, regardless of opposition
 // or optional school filter, and count toward the starting allocation and INT cap.
 if(intLimit>=1){
  const catalogue=grouped(data.filter(s=>s.kind==='Wizard'));
  for(const name of ['Read Magic','Detect Magic']){
   const found=catalogue.find(s=>isStarterEssential(s)&&s.name.trim().toLowerCase()===name.toLowerCase());
   if(found&&counts[1]<cap)acquire(found,'Starting',1,null,null,true);
  }
 }
 const startingGiven=learned.length;
 // Five default slots: two given spells plus three attempts. Failed rolls are
 // not replaced. Specialists may try a specialty spell first, but never gain it automatically.
 for(let i=0;i<starting-2;i++)attempt(1,'Starting',i===0&&p.type!=='mage'&&!learned.some(s=>s.specialty));
 const startingLearned=learned.length;
 const startingAttempts=attemptLog.length,startingSuccess=attemptLog.filter(a=>a.success).length;
 let bonusLearned=0;
 for(let at=2;at<=level;at++){
  attempted=new Set();
  const limit=Math.min(intLimit,maxAccess(at)),previous=Math.min(intLimit,maxAccess(at-1));
  // A separately enabled PHB specialty bonus applies to subsequent spell-level unlocks only.
  if(specialtyBonus&&isStandardSpecialist(p)&&limit>previous){
   const own=available(limit).filter(s=>s.level===limit&&isSpecialty(s,p));
   if(own.length){acquire(pick(own),'Specialty bonus',at);bonusLearned++}
  }
  for(let i=0;i<perLevel;i++)attempt(at,'Level-up')
 }
 for(let i=0;i<extra;i++)attempt(level,'Found');
 learned.sort(compareBookSpells);
 const volumes=packVolumes(learned,capacity),laterAttempts=attemptLog.length-startingAttempts,laterSuccess=attemptLog.filter(a=>a.origin!=='Starting'&&a.success).length;
 return {config:{...config,starting,specialist,specialtyBonus},profile:p,learned,volumes,attemptLog,counts,startingLearned,startingGiven,startingAttempts,startingSuccess,laterAttempts,laterSuccess,bonusLearned,chance,cap,maxLevel:Math.min(intLimit,maxAccess(level)),intLimit,success:startingSuccess+laterSuccess,totalPages:learned.reduce((n,s)=>n+s.pages,0)};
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
 options('school',uniq(rows.flatMap(s=>[s.school,...advancedSchoolsOf(s)])),'Any school');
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
function spellMeta(s){return [s.kind,allSchoolTags(s).join(' / '),s.spheres.length?'Spheres: '+s.spheres.join(', '):''].filter(Boolean).join(' · ')}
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
function populateSpecialists(){
 const el=$('specialist');el.replaceChildren();
 const groups=[
  ['Schools of Philosophy',Object.keys(specialistProfiles).filter(id=>specialistProfiles[id].type==='school')],
  ['Schools of Effect',['AirElementalist','EarthElementalist','FireElementalist','WaterElementalist',...Object.keys(specialistProfiles).filter(id=>specialistProfiles[id].category==='effect')]],
  ['Schools of Thaumaturgy',[...Object.keys(specialistProfiles).filter(id=>specialistProfiles[id].category==='thaumaturgy'),'WildMage']]
 ];
 for(const [label,ids] of groups){
  const group=document.createElement('optgroup');group.label=label;
  for(const id of ids)group.appendChild(new Option(specialistProfiles[id].name,id));
  el.appendChild(group);
 }
}
populateSpecialists();
$('specialist').value='Abjurer';
const selectedSpecialist=()=>$('specialistEnabled').checked?field('specialist'):'Mage';
function refreshBookSchools(){
 const p=profile(selectedSpecialist()),allowed=uniq(wizardPool(p,'').flatMap(s=>allSchoolTags(s).filter(sc=>!p.opposition.includes(sc))));
 options('bookSchool',allowed.map(sc=>[sc,p.name==='Conjurer'&&sc==='Divination'?'Divination (levels 1–4)':sc]),'All permitted schools');
}
function chanceText(base,p){
 if(isStandardSpecialist(p))return adjustedChance(base,15)+'% specialty / '+adjustedChance(base,-15)+'% other';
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
 $('bonusControl').hidden=!isStandardSpecialist(p);
 $('wildAccess').textContent=p.type==='wild'?'Wild Mage-only spells are available and favored.':'Wild Mage-only spells are excluded.';
 if(p.type!=='mage'){
  const school=isStandardSpecialist(p)?p.school:p.type==='wild'?'Wild Magic':'Elemental '+p.element;
  const opposition=p.opposition.length?p.opposition.join(' · '):'None';
  const details=(!valid?'Minimum Intelligence '+minInt(p)+' required.':chanceText(chance,p));
  html('specialistInfo','<div class="specialist-info-title">'+escape(school)+'</div><div class="specialist-line"><span>Learn chance</span><strong>'+escape(details)+'</strong></div><div class="specialist-line"><span>Opposition</span><strong>'+escape(opposition)+'</strong></div>'+(p.requirement?'<div class="field-note">Class prerequisite: '+escape(p.requirement)+(p.type==='school'?' (not checked by spellbook tool)':p.type==='advanced'&&p.requirement.includes(',')?' (other ability not checked)':'')+'</div>':'')+(p.name==='Conjurer'?'<div class="field-note">Lesser divination (levels 1–4) is allowed.</div>':'')+(p.type==='advanced'?'<div class="field-note">Uses the supplemental school spell list. Universal magic is allowed; unmapped spells are treated as other schools.</div>':'')+(p.type==='element'?'<div class="field-note">Element tags are matched to the catalogue; unclassified spells count as non-elemental.</div>':''));
 }
 $('rollBook').disabled=!!p.minInt&&!valid;
}
function changeSpecialist(){refreshBookSchools();updateInt()}
$('wizardLevel').addEventListener('input',updateInt);$('intelligence').addEventListener('change',updateInt);
$('specialistEnabled').addEventListener('change',changeSpecialist);$('specialist').addEventListener('change',changeSpecialist);
changeSpecialist();
function bookConfig(){
 return {level:numberField('wizardLevel',1,30,5),intelligence:Number(field('intelligence')),capacity:Number(field('capacity')),starting:numberField('starting',2,30,5),perLevel:numberField('perLevel',0,20,3),extra:numberField('extra',0,200,3),school:field('bookSchool'),specialist:selectedSpecialist(),specialtyBonus:$('specialtyBonus').checked,learnRoll:$('learnRoll').checked};
}
function rollBook(){
 if($('rollBook').disabled)return;
 currentBook=generateBook(bookConfig());volumeIndex=0;travelSelection.generated.clear();updateInt();renderBook();
}
$('rollBook').addEventListener('click',rollBook);
$('resetBook').addEventListener('click',()=>{for(const [id,v] of Object.entries({wizardLevel:5,intelligence:15,capacity:100,starting:5,perLevel:3,extra:3,bookSchool:'',specialist:'Abjurer'}))$(id).value=v;$('specialistEnabled').checked=false;$('learnRoll').checked=$('specialtyBonus').checked=true;changeSpecialist()});
const wizardTitle=c=>c.specialist&&c.specialist!=='Mage'?profile(c.specialist).name:'wizard';
function renderBook(){
 const b=currentBook,c=b.config,v=b.volumes[volumeIndex],volCount=b.volumes.length;
 $('bookSubtitle').textContent='Level '+c.level+' '+wizardTitle(c)+' · INT '+c.intelligence+' · '+c.capacity+' pages per volume';
 $('copyBook').disabled=b.learned.length===0; $('openTravel').disabled=b.learned.length===0;
 let last='';
 const rows=v.spells.map(s=>{let group='';const label=spellGroup(s);if(label!==last){last=label;group='<tr class="level-divider"><td colspan="4">'+label+'</td></tr>'}
 return group+'<tr><td>'+spellNameHtml(s)+(s.specialty?'<span class="specialty-tag">SPECIALTY</span>':'')+'<span class="table-sub">'+escape(s.schools.join(' / '))+' · '+escape(s.sources.join(' / '))+(b.profile.type==='advanced'&&advancedSchoolsOf(s).length?' · '+escape(advancedSchoolsOf(s).join(' / ')):'')+(b.profile.type==='advanced'&&isUniversal(s)?' · Universal magic':'')+(b.profile.type==='element'&&s.elements.length?' · '+escape(s.elements.join(' / ')):'')+'</span></td><td class="num">'+s.start+(s.start===s.end?'':'–'+s.end)+'</td><td class="num">'+s.pages+'</td><td>'+escape(s.origin)+(s.given?' · Given':s.origin==='Starting'?' · Rolled':s.origin==='Level-up'||s.origin==='Specialty bonus'?' · L'+s.at:'')+'</td></tr>'}).join('');
 const notes=b.startingLearned<c.starting?'<div class="notice">'+b.startingLearned+' of '+c.starting+' starting spells acquired. Failed or unavailable starting spell attempts are not replaced.</div>':'';
 html('bookResults','<div class="stats"><div><small>Spells learned</small><strong>'+b.learned.length+'</strong></div><div><small>Total pages used</small><strong>'+b.totalPages+'</strong></div><div><small>Volumes</small><strong>'+volCount+'</strong></div></div><p class="summary-note">'+b.startingLearned+' starting spells ('+b.startingGiven+' given; '+b.startingSuccess+'/'+b.startingAttempts+' learning attempts successful) · '+b.laterSuccess+' of '+b.laterAttempts+' later attempts successful'+(b.bonusLearned?' · '+b.bonusLearned+' automatic specialty spells':'')+(b.profile.type!=='mage'?' · '+b.learned.filter(s=>s.specialty).length+' specialty spells':'')+(c.learnRoll?' · '+chanceText(b.chance,b.profile):' · Later learning rolls disabled')+'</p>'+notes+(volCount>1?'<div class="volume-tabs" aria-label="Spellbook volumes">'+b.volumes.map((x,i)=>'<button class="volume-tab '+(i===volumeIndex?'active':'')+'" data-volume="'+i+'">Volume '+(i+1)+' · '+x.used+'/'+c.capacity+' pg</button>').join('')+'</div>':'')+'<div class="volume-header"><h3>Spellbook'+(volCount>1?' '+(volumeIndex+1):'')+'</h3><button class="copy" id="copyVolume" '+(!v.spells.length?'disabled':'')+'>Copy volume</button></div><div class="page-info"><span>'+v.used+' / '+c.capacity+' pages used</span><span>'+(c.capacity-v.used)+' blank pages</span></div><div class="meter" role="progressbar" aria-label="Pages used" aria-valuenow="'+v.used+'" aria-valuemax="'+c.capacity+'"><div style="width:'+v.used/c.capacity*100+'%"></div></div>'+(v.spells.length?'<div class="table-wrap"><table><thead><tr><th>Spell</th><th class="num">Page range</th><th class="num">Pages</th><th>Acquired</th></tr></thead><tbody>'+rows+'</tbody></table></div>':'<div class="empty"><div><h3>Empty spellbook</h3><p>No spells were learned. Change the settings or generate again.</p></div></div>')+'<details class="roll-details"><summary>View learning rolls ('+b.attemptLog.length+')</summary><ul>'+b.attemptLog.map(a=>'<li>L'+a.at+' · '+escape(a.origin)+' · '+(a.spell?spellNameHtml(a.spell)+(a.roll===null?'':' · d100: '+a.roll+' vs '+a.chance+'%'+(a.modifier?' ('+(a.modifier>0?'+':'')+a.modifier+' pts)':''))+(a.success?' — Learned':' — Failed'):escape(a.reason))+'</li>').join('')+'</ul></details>');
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
