const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict');
const context=vm.createContext({window:{},console,Math});
vm.runInContext(fs.readFileSync(__dirname+'/spells.js','utf8'),context);
const source=fs.readFileSync(__dirname+'/app.js','utf8').split('const escape=')[0];
vm.runInContext(source+';globalThis.test={generateBook,grouped,selectedRows,all: data,intTable,maxAccess,parseKnownSpells,fillTravel,layoutSpells,compareBookSpells};',context);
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
