const assert = require('node:assert/strict');
global.window = {};
require('./v2-world.js');require('./v2-arena.js');require('./v2-engine.js');
const {PIKA_ENGINE:E,PIKA_WORLD:W,PIKA_ARENA:A}=window;
let data=new Map([['pika_stage','4'],['pika_coins','49'],['pika_owned','["hair:ribbon"]']]);
const storage={getItem:k=>data.get(k)??null};
const s=E.load(storage),p=s.pets[0];
assert.equal(p.id,'raichu');assert.equal(s.coins,49);assert.equal(data.get('pika_stage'),'4');
assert.equal(Object.keys(W.species).length,57);assert.equal(W.regions.flatMap(x=>x.spots).length,42);
assert.equal(new Set(W.regions.flatMap(x=>x.spots.flatMap(z=>z.pool))).size,57);
const mild=E.makePet('pichu',{energy:80,bond:18,mood:62});
assert.equal(E.decideCommand(mild,'train',()=>.63).status,'alternate');
mild.traits.brave=85;
assert.equal(E.decideCommand(mild,'train',()=>.63).status,'followed');
mild.energy=8;
assert.equal(E.decideCommand(mild,'train',()=>0).status,'declined');
assert.equal(E.idle(mild,()=>0).act,'rest');
mild.energy=90;
assert.equal(E.idle(mild,()=>0).act,'train');
const endings=new Set();
for(let i=0;i<3;i++){const c=E.load({getItem:()=>null});const f=c.pets[0];f.id='pichu';
 const result=E.selectDay(c,f,E.dayCards(c)[0],i);
 endings.add(result.line);
 assert(f.traits[['kind','curious','brave'][i]]>0);
}
assert.equal(endings.size,3);
const other=E.makePet('eevee');s.pets.push(other);
E.grant(p,70);assert.equal(other.xp,0);p.days=6;p.traits.curious=90;
assert.equal(E.graduate(s,p),'마을 연구원');assert.equal(other.id,'eevee');assert.equal(s.album.length,1);
const hero={name:'피츄',level:3,type:'electric',bond:74,energy:90,traits:{brave:60,calm:30}};
let m=A.create(hero,{name:'꼬부기',type:'water',level:2});
for(let i=0;i<30&&!m.done;i++){
 const a=A.actions(m,hero).find(x=>x.id==='skill'&&!x.disabled)||A.actions(m,hero).find(x=>!x.disabled);
 m=A.step(m,a.id,hero,()=>.25).match;
}
assert(m.done);console.log('세계/수집, 저장 마이그레이션, 성향 명령 및 자율 차이, 육성 3분기, 개인 레벨, 졸업, 턴제 대련 확인');
