const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const context=vm.createContext({window:{},console,Math});
vm.runInContext(fs.readFileSync(__dirname+'/spells.js','utf8'),context);
const source=fs.readFileSync(__dirname+'/app.js','utf8').split('const escape=')[0];
vm.runInContext(source+';globalThis.test={generateBook,grouped,selectedRows,all: data,intTable,maxAccess,parseKnownSpells,fillTravel,layoutSpells,compareBookSpells,specialistProfiles,profile,barredSpell,isSpecialty,learnModifier,spellChance,pickPreferred,wizardPool,elementsOf,advancedSchoolsOf,isUniversal,isStandardSpecialist,isStarterEssential};',context);
const {generateBook,grouped,selectedRows,all,intTable,maxAccess,parseKnownSpells,fillTravel,layoutSpells,compareBookSpells}=context.test;
assert.equal(all.length,892);assert.equal(grouped(all).length,873);
for(let i=0;i<1400;i++){
 const intelligence=1+i%25,level=1+i%30,capacity=i%2?50:100,school=i%3?'':'Divination',c={level,intelligence,capacity,starting:i%9,perLevel:3,extra:i%20,school,learnRoll:i%4!==0,essentials:true};
 const b=generateBook(c),[max,_,cap]=intTable[intelligence]||[0,0,0];
 assert.equal(new Set(b.learned.map(s=>s.key)).size,b.learned.length);
 assert.equal(b.attemptLog.length,(level-1)*3+c.extra+Math.max(0,c.starting-2));
 assert.equal(b.totalPages,b.volumes.reduce((n,v)=>n+v.used,0));
 assert(b.learned.slice(0,b.startingLearned).every(s=>s.origin==='Starting'));
 assert(b.learned.slice(b.startingLearned).every(s=>s.origin!=='Starting'));
 assert(b.learned.every((s,i)=>!i||compareBookSpells(b.learned[i-1],s)<=0));
 const selection=fillTravel(b.learned,new Set(),capacity,0);
 const travel=layoutSpells(b.learned.filter(s=>selection.has(s.key)));
 assert(travel.used<=capacity);
 assert(travel.spells.every(s=>b.learned.find(x=>x.key===s.key).pages===s.pages));
 assert(b.learned.every(s=>selection.has(s.key)||s.pages>capacity-travel.used));
 for(const s of b.learned){assert(s.level<=max);assert(s.level<=maxAccess(s.at));assert(s.pages>=s.level&&s.pages<=s.level+5);if(school&&!s.given)assert(s.schools.includes(school));if(s.roll!==null)assert(s.roll<=b.chance)}
 assert(b.counts.every(n=>n<=cap));
 for(const v of b.volumes){assert(v.used<=capacity);let index=1;for(const s of v.spells){assert.equal(s.start,index);assert.equal(s.end,s.start+s.pages-1);index=s.end+1}assert.equal(index-1,v.used)}
}
const f=grouped(selectedRows({kind:'Cleric',level:3,sphere:'Healing'}));assert(f.length>0);assert(f.every(s=>s.kind==='Cleric'&&s.level===3&&s.spheres.includes('Healing')));
console.log('PASS: 892 catalogue records, 873 unique spells, 1400 generated spellbooks, and combined filters.');

const imported=parseKnownSpells('Wizard Spellbook — Level 6, INT 16\nVolume 1 (20/100 pages; 80 blank)\nStarting Spells\n\tRead Magic — 3 pages (p. 1–3)\n\tDetect Magic — 1 page (p. 4)\n1st Level Spells\nMagic Missile — 6 pages (p. 5–10)\n3rd Level Spells\nFireball — 4 pages (p. 11–14)\nFireball\nNot A Spell');
assert.equal(imported.spells.length,4);
assert.equal(imported.spells[0].name,'Read Magic');
assert.equal(imported.spells[0].pages,3);
assert.equal(imported.spells[1].origin,'Starting');
assert.equal(imported.spells[2].name,'Magic Missile');
assert.equal(imported.spells[3].pages,4);
assert.equal(imported.duplicates,1);
assert.equal(imported.unmatched.length,1);
const plain=parseKnownSpells('Read Magic\nMagic Missile\nFireball (level 3)');
assert.equal(plain.spells.length,3);
console.log('PASS: Starting-spell ordering, multi-volume layout, travel capacity and retained costs, and pasted lists.');

const wild=grouped(selectedRows({kind:'Wizard',wild:'only'}));
assert.equal(wild.length,21);
assert(wild.every(s=>s.wildOnly));
assert(wild.some(s=>s.name==="Nahal's Reckless Dweomer"));
assert(wild.some(s=>s.name==="Fireflow"));
assert(wild.some(s=>s.name==="Fool's Speech"));
assert(wild.some(s=>s.name==="Homung"&&s.level===8));
assert(!wild.some(s=>s.name==='Airboat'));
assert(grouped(selectedRows({kind:'Wizard',wild:'exclude'})).every(s=>!s.wildOnly));
for(let i=0;i<100;i++){
 const b=generateBook({level:18,intelligence:18,capacity:100,starting:5,perLevel:3,extra:3,school:'',wild:'exclude',learnRoll:false,essentials:true});
 assert(b.learned.every(s=>!s.wildOnly));
 assert(b.attemptLog.every(r=>!r.spell?.wildOnly));
}
const copiedWild=parseKnownSpells("1st Level Spells\nNahal's Reckless Dweomer (WILD MAGE ONLY) — 3 pages (p. 1–3)\nHornung's Guess (WILD MAGE ONLY)\n2nd Level Spells\nNahal's Nonsensical Nullifier\n8th Level Spells\nHornung's Random Dispatcher");
assert.equal(copiedWild.spells.length,4);
assert(copiedWild.spells.every(s=>s.wildOnly));
assert.equal(copiedWild.spells.find(s=>s.name==="Nahal's Reckless Dweomer").pages,3);
console.log('PASS: 21 Wild Mage-only classifications, filters, normal-wizard exclusion, and marked spell import.');

// Specialist selection and AD&D 2e learning modifiers.
const {specialistProfiles,profile,barredSpell,isSpecialty,learnModifier,spellChance,pickPreferred,wizardPool,elementsOf,advancedSchoolsOf,isUniversal,isStandardSpecialist,isStarterEssential}=context.test;
const rawWizard=grouped(selectedRows({kind:'Wizard'}));
const find=(name,level)=>rawWizard.find(s=>s.name.toLowerCase()===name.toLowerCase()&&(!level||s.level===level));
const necro=profile('Necromancer'),wildMage=profile('WildMage'),conjurer=profile('Conjurer'),diviner=profile('Diviner'),fireMage=profile('FireElementalist');
assert(!Object.keys(specialistProfiles).some(name=>/chrono/i.test(name)));
const expectedOpposition={Abjurer:['Alteration','Illusion'],Conjurer:['Greater Divination','Evocation'],Diviner:['Conjuration'],Enchanter:['Evocation','Necromancy'],Illusionist:['Necromancy','Evocation','Abjuration'],Invoker:['Enchantment','Conjuration'],Necromancer:['Illusion','Enchantment'],Transmuter:['Abjuration','Necromancy']};
for(const [id,opposition] of Object.entries(expectedOpposition)){
 assert.deepEqual(Array.from(profile(id).opposition),opposition);
 for(const s of rawWizard){
  const forbidden=!isStarterEssential(s)&&(s.wildOnly||s.schools.some(sc=>opposition.includes(sc==='Divination'&&s.level>=5?'Greater Divination':sc)));
  assert.equal(barredSpell(s,profile(id)),forbidden,id+' / '+s.name);
 }
}
assert.equal(barredSpell(find('Invisibility',2),necro),true);
assert.equal(barredSpell(find('Charm Person',1),necro),true);
assert.equal(barredSpell(find('Read Magic',1),conjurer),false);
assert.equal(learnModifier(find('Read Magic',1),diviner),15);
assert(rawWizard.some(s=>s.level>=5&&s.schools.includes('Divination')&&barredSpell(s,conjurer)));
assert.equal(spellChance(find('Magic Missile'),necro,65),50);
const necroSpell=rawWizard.find(s=>s.schools.includes('Necromancy')&&!barredSpell(s,necro));
assert.equal(spellChance(necroSpell,necro,65),80);
const wildSpell=find("Nahal's Reckless Dweomer");
assert.equal(spellChance(wildSpell,wildMage,70),80);
assert.equal(spellChance(find('Magic Missile'),wildMage,70),65);
assert.equal(spellChance(wildSpell,profile('Mage'),70),0);
assert.equal(spellChance(necroSpell,necro,95),100);
assert.equal(spellChance(find('Fireball'),fireMage,65),90);
assert.equal(spellChance(find('Fly'),fireMage,65),80);
assert.equal(spellChance(find('Magic Missile'),fireMage,65),40);
assert.equal(barredSpell(find('Ice Storm'),fireMage),true);
assert.equal(barredSpell(find('Conjure Elemental'),fireMage),false);
assert(elementsOf(find("Maximillian's Earthen Grasp")).includes('Earth'));
const random=Math.random;
try{
 Math.random=()=>0.74;assert.equal(pickPreferred([necroSpell,find('Magic Missile')],necro),necroSpell);
 Math.random=()=>0.76;assert.equal(pickPreferred([necroSpell,find('Magic Missile')],necro).name,'Magic Missile');
}finally{Math.random=random}
const config={level:20,intelligence:18,capacity:100,starting:5,perLevel:3,extra:10,school:'',learnRoll:true,essentials:true};
let totalSpecialistBooks=0;
for(const [id,p] of Object.entries(specialistProfiles)){
 for(let i=0;i<65;i++){
  const b=generateBook({...config,specialist:id,level:1+(i%30),intelligence:16+i%10,capacity:i%2?50:100,specialtyBonus:i%3!==0,learnRoll:i%4!==0});
  totalSpecialistBooks++;
  assert(b.learned.every(s=>!barredSpell(s,p)));
  assert(b.attemptLog.every(a=>!a.spell||!barredSpell(a.spell,p)));
  assert(b.learned.every(s=>s.level<=b.maxLevel&&s.level<=maxAccess(s.at)&&s.pages>=s.level&&s.pages<=s.level+5));
  assert(b.learned.every((s,i)=>!i||compareBookSpells(b.learned[i-1],s)<=0));
  assert(b.volumes.every(v=>v.used<=b.config.capacity));assert(b.counts.every(n=>n<=b.cap));
  assert.equal(new Set(b.learned.map(s=>s.key)).size,b.learned.length);
  for(const a of b.attemptLog){if(!a.spell)continue;assert.equal(a.chance,spellChance(a.spell,p,b.chance));assert.equal(a.success,a.roll===null||a.roll<=a.chance)}
  for(const s of b.learned){if(s.roll!==null)assert(s.roll<=s.chanceUsed);if(s.origin==='Specialty bonus'){assert(isStandardSpecialist(p));assert(s.specialty);assert.equal(s.level,maxAccess(s.at));assert.equal(s.roll,null)}}
  if(!isStandardSpecialist(p)||!b.config.specialtyBonus)assert.equal(b.bonusLearned,0);
 }
}
assert.equal(generateBook({...config,specialist:'WildMage',intelligence:15}).learned.length,0);
try {
 Math.random=()=>0;
 const lowWild=generateBook({...config,specialist:'WildMage',level:1,extra:0});
 assert(lowWild.learned.some(s=>s.wildOnly&&s.roll===1));
 const lowNecro=generateBook({...config,specialist:'Necromancer',level:1,extra:0});
 assert(lowNecro.learned.some(s=>s.specialty&&s.roll===1));
} finally {Math.random=random}
const restricted=generateBook({...config,specialist:'Necromancer',school:'Illusion'});
assert.equal(restricted.learned.length,2);assert(restricted.learned.every(s=>s.given));
console.log('PASS: '+totalSpecialistBooks+' specialist/generalist spellbooks, all opposition schools, adjusted chances, weighted selection, level unlock bonuses, wild access and elemental opposition.');

// Supplemental specialist school classifications and access rules.
const newProfiles={
 Dimensionalist:['Dimension',16,'Detect Phase','Charm Person'],
 ForceMage:['Force',12,'Magic Missile','Detect Phase'],
 Mentalist:['Mentalism',15,'Charm Person','Enlarge'],
 ShadowMage:['Shadow',15,'Spook','Magic Missile'],
 Alchemist:['Alchemy',15,'Grease','Phantasmal Force'],
 Artificer:['Artifice',12,'Mending','Charm Person'],
 Geometer:['Geometry',15,'Alarm','Charm Person'],
 SongMage:['Song',14,'Sleep','Magic Missile']
};
for(const [id,[school,intelligence,own,blocked]] of Object.entries(newProfiles)){
 const p=profile(id);
 assert.equal(p.type,'advanced');assert.equal(p.school,school);assert.equal(p.minInt,intelligence);
 const ownSpell=find(own),blockedSpell=find(blocked);
 assert(ownSpell&&blockedSpell);
 assert(advancedSchoolsOf(ownSpell).includes(school),own);
 assert(!barredSpell(ownSpell,p));assert(barredSpell(blockedSpell,p),id+' / '+blocked);
 assert.equal(spellChance(ownSpell,p,65),80);
 assert.equal(spellChance(blockedSpell,p,65),0);
 assert(wizardPool(p,school).every(s=>advancedSchoolsOf(s).includes(school)));
 assert(wizardPool(p,school).length>0);
 assert(grouped(selectedRows({kind:'Wizard',school})).every(s=>advancedSchoolsOf(s).includes(school)));
 const low=generateBook({...config,specialist:id,intelligence:intelligence-1,level:1});
 assert.equal(low.learned.length,0,id);
 const first=generateBook({...config,specialist:id,intelligence,level:1,extra:0});
 assert(first.learned.length>=2&&first.learned.length<=5);
 assert.equal(first.startingAttempts,3);
 assert(first.attemptLog.every(a=>!a.spell||a.roll!==null));
 assert(first.learned.some(s=>s.name==='Detect Magic'));
 assert(first.learned.some(s=>s.name==='Read Magic'));
}
assert.equal(barredSpell(find('ESP'),profile('ForceMage')),true);
assert.equal(barredSpell(find('Read Magic'),profile('ForceMage')),false);
assert.equal(barredSpell(find('Detect Magic'),profile('SongMage')),false);
assert.equal(barredSpell(find('Non-Detection'),profile('ShadowMage')),true);
assert.equal(barredSpell(find('Enchanted Weapon'),profile('Artificer')),false);
assert.equal(barredSpell(find('Magic Staff'),profile('Artificer')),false);
assert.equal(barredSpell(find('Enchant an Item'),profile('Artificer')),false);
assert.equal(barredSpell(find('Magic Jar'),profile('Artificer')),true);
assert(isUniversal(find('Greater Permanency',8)));
assert(advancedSchoolsOf(find('Explosive Runes',4)).includes('Geometry'));
assert(advancedSchoolsOf(find('Monster Summoning VII',9)).includes('Song'));
assert(barredSpell(find('Fireflow',3),profile('SongMage'))); // Wild Mage only, despite Song tag.
console.log('PASS: all eight supplemental schools, catalogue tags, Intelligence prerequisites, opposition, universal magic, and Artificer item enchantments.');

// Campaign starting-spell rule: two gifts, every other slot uses a real roll.
const startingConfig={...config,level:1,intelligence:16,starting:5,extra:0,learnRoll:false};
for(const [id,p] of Object.entries(specialistProfiles)){
 const starting={...startingConfig,specialist:id};
 try{
  Math.random=()=>0.99999;
  const failed=generateBook(starting);
  assert.deepEqual(Array.from(failed.learned,s=>s.name),['Read Magic','Detect Magic'],id);
  assert.equal(failed.startingGiven,2);assert.equal(failed.startingAttempts,3);
  assert.equal(failed.startingSuccess,0);assert.equal(failed.startingLearned,2);
  assert(failed.learned.every(s=>s.given&&s.roll===null));
  assert(failed.attemptLog.every(a=>a.origin==='Starting'&&a.roll===100&&!a.success));
  Math.random=()=>0;
  const succeeded=generateBook(starting);
  assert.equal(succeeded.startingGiven,2);
  assert.equal(succeeded.startingSuccess,3);
  assert.equal(succeeded.startingLearned,5);
  assert(succeeded.learned.slice(2).every(s=>!s.given&&s.roll===1&&s.chanceUsed===spellChance(s,p,succeeded.chance)));
  assert(succeeded.learned.slice(2).every(s=>s.level===1));
 }finally{Math.random=random}
}
const onlyGiven=generateBook({...startingConfig,starting:2,specialist:'Necromancer',school:'Necromancy'});
assert.equal(onlyGiven.learned.length,2);assert.equal(onlyGiven.attemptLog.length,0);
const startingFound=generateBook({...startingConfig,level:3,extra:2,learnRoll:false});
assert.equal(startingFound.startingAttempts,3);
assert.equal(startingFound.laterAttempts,8);
assert(startingFound.attemptLog.filter(a=>a.origin==='Starting'&&a.spell).every(a=>a.roll!==null));
assert(startingFound.attemptLog.filter(a=>a.origin!=='Starting'&&a.spell).every(a=>a.roll===null));
console.log('PASS: Read Magic and Detect Magic are the only starting gifts, failed rolls are not replaced, specialist chances apply, and starting rolls cannot be disabled.');
