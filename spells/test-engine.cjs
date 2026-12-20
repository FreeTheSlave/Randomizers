const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const context=vm.createContext({window:{},console,Math});
vm.runInContext(fs.readFileSync(__dirname+'/spells.js','utf8'),context);
const source=fs.readFileSync(__dirname+'/app.js','utf8').split('const escape=')[0];
vm.runInContext(source+';globalThis.test={generateBook,grouped,selectedRows,all: data,intTable,maxAccess,parseKnownSpells,fillTravel,layoutSpells,compareBookSpells,specialistProfiles,profile,barredSpell,isSpecialty,learnModifier,spellChance,pickPreferred,wizardPool,elementsOf};',context);
const {generateBook,grouped,selectedRows,all,intTable,maxAccess,parseKnownSpells,fillTravel,layoutSpells,compareBookSpells}=context.test;
assert.equal(all.length,892);assert.equal(grouped(all).length,873);
for(let i=0;i<1400;i++){
 const intelligence=1+i%25,level=1+i%30,capacity=i%2?50:100,school=i%3?'':'Divination',c={level,intelligence,capacity,starting:i%9,perLevel:3,extra:i%20,school,learnRoll:i%4!==0,essentials:true};
 const b=generateBook(c),[max,_,cap]=intTable[intelligence]||[0,0,0];
 assert.equal(new Set(b.learned.map(s=>s.key)).size,b.learned.length);
 assert.equal(b.attemptLog.length,(level-1)*3+c.extra);
 assert.equal(b.totalPages,b.volumes.reduce((n,v)=>n+v.used,0));
 assert(b.learned.slice(0,b.startingLearned).every(s=>s.origin==='Starting'));
 assert(b.learned.slice(b.startingLearned).every(s=>s.origin!=='Starting'));
 assert(b.learned.every((s,i)=>!i||compareBookSpells(b.learned[i-1],s)<=0));
 const selection=fillTravel(b.learned,new Set(),capacity,0);
 const travel=layoutSpells(b.learned.filter(s=>selection.has(s.key)));
 assert(travel.used<=capacity);
 assert(travel.spells.every(s=>b.learned.find(x=>x.key===s.key).pages===s.pages));
 assert(b.learned.every(s=>selection.has(s.key)||s.pages>capacity-travel.used));
 for(const s of b.learned){assert(s.level<=max);assert(s.level<=maxAccess(s.at));assert(s.pages>=s.level&&s.pages<=s.level+5);if(school)assert(s.schools.includes(school));if(s.roll!==null)assert(s.roll<=b.chance)}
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
const {specialistProfiles,profile,barredSpell,isSpecialty,learnModifier,spellChance,pickPreferred,wizardPool,elementsOf}=context.test;
const rawWizard=grouped(selectedRows({kind:'Wizard'}));
const find=(name,level)=>rawWizard.find(s=>s.name.toLowerCase()===name.toLowerCase()&&(!level||s.level===level));
const necro=profile('Necromancer'),wildMage=profile('WildMage'),conjurer=profile('Conjurer'),diviner=profile('Diviner'),fireMage=profile('FireElementalist');
assert(!Object.keys(specialistProfiles).some(name=>/chrono/i.test(name)));
const expectedOpposition={Abjurer:['Alteration','Illusion'],Conjurer:['Greater Divination','Evocation'],Diviner:['Conjuration'],Enchanter:['Evocation','Necromancy'],Illusionist:['Necromancy','Evocation','Abjuration'],Invoker:['Enchantment','Conjuration'],Necromancer:['Illusion','Enchantment'],Transmuter:['Abjuration','Necromancy']};
for(const [id,opposition] of Object.entries(expectedOpposition)){
 assert.deepEqual(Array.from(profile(id).opposition),opposition);
 for(const s of rawWizard){
  const forbidden=s.wildOnly||s.schools.some(sc=>opposition.includes(sc==='Divination'&&s.level>=5?'Greater Divination':sc));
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
  for(const s of b.learned){if(s.roll!==null)assert(s.roll<=s.chanceUsed);if(s.origin==='Specialty bonus'){assert.equal(p.type,'school');assert(s.specialty);assert.equal(s.level,maxAccess(s.at));assert.equal(s.roll,null)}}
  if(p.type!=='school'||!b.config.specialtyBonus)assert.equal(b.bonusLearned,0);
 }
}
assert.equal(generateBook({...config,specialist:'WildMage',intelligence:15}).learned.length,0);
const lowWild=generateBook({...config,specialist:'WildMage',level:1});
assert(lowWild.learned.some(s=>s.wildOnly));
const lowNecro=generateBook({...config,specialist:'Necromancer',level:1});
assert(lowNecro.learned.some(s=>s.specialty));
assert.equal(generateBook({...config,specialist:'Necromancer',school:'Illusion'}).learned.length,0);
console.log('PASS: '+totalSpecialistBooks+' specialist/generalist spellbooks, all opposition schools, adjusted chances, weighted selection, level unlock bonuses, wild access and elemental opposition.');
