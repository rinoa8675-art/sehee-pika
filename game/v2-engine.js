(() => {
  const KEY='pika_world_save_v2', W=window.PIKA_WORLD;
  const names={brave:'용기',kind:'다정함',curious:'호기심',calm:'차분함'};
  const roles={brave:'숲길 탐험가',kind:'포켓몬 돌봄 선생님',curious:'마을 연구원',calm:'작은 쉼터의 정원사'};
  const levels=[0,12,28,49,76,108,148,197,253,320,396,484,582,692,815,955,1110,1280,1470,1690];
  const commands={
    walk:{label:'산책하자',trait:'curious',energy:21,act:'walk',line:'새로운 길을 같이 걸어 보자!'},
    train:{label:'연습하자',trait:'brave',energy:34,act:'train',line:'하나, 둘! 오늘은 조금 더 높이!'},
    cheer:{label:'하이파이브!',trait:'kind',energy:9,act:'cheer',line:'짝! 하이파이브 성공!'},
    rest:{label:'쉬어 볼래?',trait:'calm',energy:0,act:'rest',line:'한숨 돌리고 나니까 마음이 편해.'},
    follow:{label:'이리 와!',trait:'kind',energy:8,act:'follow',line:'응! 네 옆으로 갈게.'},
    gather:{label:'열매를 찾아줘',trait:'curious',energy:24,act:'gather',line:'저기 잎 아래에 하나 찾았어!'}
  };
  const events=[
    {icon:'✿',title:'바람이 분 꽃밭',story:'밤새 바람이 불어 꽃밭이 어질러졌어. 뭘 해 볼까?',moves:[['꽃에 물 주기','kind','꽃이 고개를 들었어. 다음에도 같이 돌보자!',5,1,-3],['새 꽃씨 심기','curious','새 꽃씨는 어느 색일까? 표지판을 세웠어.',5,2,-5],['울타리 고치기','brave','피카츄가 친구들과 울타리를 튼튼하게 고쳤어.',6,3,-9]]},
    {icon:'◈',title:'책 속의 작은 별',story:'책에서 반짝이는 쪽지를 찾았어. 어딜 살펴볼까?',moves:[['수수께끼 풀기','curious','책 속에 숨은 별 세 개를 찾았어!',6,3,-6],['아기 친구에게 읽어주기','kind','작은 친구가 이야기를 듣고 편안히 잠들었어.',6,2,-3],['조용히 그림 그리기','calm','천천히 그린 별 그림을 벽에 걸었어.',5,2,7]]},
    {icon:'⚑',title:'숲속 운동회',story:'결승선을 앞두고 옆 친구가 잠깐 멈췄어.',moves:[['기록에 도전하기','brave','자기 최고 기록을 세웠어!',7,4,-13],['손 잡고 함께 걷기','kind','둘이 나란히 결승선을 통과했어.',6,2,-6],['쉬운 길 찾아주기','curious','친구들이 안전한 나무다리를 발견했어.',6,3,-8]]},
    {icon:'☂',title:'비가 오는 오후',story:'비가 내려 친구들이 작은 처마 밑에 모였어.',moves:[['쉼터 만들기','brave','비 맞지 않는 지붕을 함께 만들었어.',6,4,-11],['따뜻한 차 나누기','kind','따뜻한 잔을 나누며 웃었어.',6,2,2],['빗소리 듣기','calm','빗소리를 들으며 한숨 푹 쉬었어.',6,1,12]]},
    {icon:'✦',title:'별빛 마을 축제',story:'작은 무대가 비어 있어. 우리도 참여할까?',moves:[['무대에서 춤추기','brave','첫 박자엔 떨렸지만 친구들이 박수를 쳤어!',7,4,-10],['새 별자리 그리기','curious','별을 이어 모두 새로운 그림을 만들었어.',6,3,-5],['조용한 자리 준비하기','calm','시끄러운 곳이 힘든 친구들도 축제를 즐겼어.',6,2,7]]},
    {icon:'❋',title:'바닷가의 조개',story:'모래밭으로 조개가 굴러왔어.',moves:[['조개 소리 들어 보기','curious','바다처럼 웅웅 울려서 새 소리를 배웠어.',6,4,-6],['바다에 돌려보내기','kind','파도에 조개가 천천히 돌아갔어.',6,2,-4],['모래 위에서 쉬기','calm','구름을 보며 가볍게 쉬었어.',5,1,12]]},
    {icon:'⬟',title:'갈림길의 발자국',story:'낯선 발자국이 두 방향으로 이어져 있어.',moves:[['높은 곳에서 길 보기','brave','언덕에 오르니 발자국 끝이 보였어!',7,4,-13],['발자국 모양 그리기','curious','어떤 친구가 지나갔는지 힌트를 찾았어.',7,3,-8],['조용히 기다려 보기','calm','조용히 기다리니 친구가 먼저 다가왔어.',6,2,9]]},
    {icon:'☀',title:'마을의 아침 식탁',story:'햇빛이 들자 작은 도마와 바구니가 준비됐어.',moves:[['친구 몫도 차리기','kind','다 같이 모여 아침을 맛있게 먹었어.',6,2,5],['새로운 맛 연구하기','curious','두 가지 열매를 섞은 새 간식이 탄생했어.',6,4,-6],['느긋하게 아침 먹기','calm','천천히 먹으니 힘이 돌아왔어.',5,1,15]]}
  ];
  const clamp=(v,min=0,max=100)=>Math.max(min,Math.min(max,Number(v)||0));
  const traits=()=>({brave:0,kind:0,curious:0,calm:0});
  const nextLevel=x=>levels.find(n=>n>x)||null;
  const getLevel=x=>levels.reduce((n,v)=>n+(x>=v?1:0),0);
  const num=(stor,k,d=0)=>{try{const a=stor.getItem(k);return a===null||!Number.isFinite(Number(a))?d:Number(a)}catch{return d}};
  const json=(stor,k,d)=>{try{return JSON.parse(stor.getItem(k))??d}catch{return d}};
  const randomId=()=>globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2)+Date.now();
  const defaultRegion=W.regions[0].id;
  const species=id=>W.species[id]||W.species.pikachu;
  const keyOf=p=>Object.keys(names).sort((a,b)=>(p.traits[b]||0)-(p.traits[a]||0))[0];
  function personality(p){const k=keyOf(p);const n=p.traits[k]||0;return n<8?'마음을 알아가는 중':{brave:'씩씩한',kind:'다정한',curious:'호기심 많은',calm:'차분한'}[k]}
  function makePet(id='egg',past={}){
    const xp=Math.max(0,Number(past.xp)||0);
    return {uid:randomId(),id,xp,level:getLevel(xp),traits:Object.assign(traits(),past.traits||{}),bond:clamp(past.bond??12),energy:clamp(past.energy??90),hunger:clamp(past.hunger??77),mood:clamp(past.mood??80),days:Math.max(0,Number(past.days)||0),hatch:0,recent:[],history:[],action:'idle',...past,xp,level:getLevel(xp)};
  }
  function load(stor){
    const v=json(stor,KEY,null);
    if(v?.version===2&&Array.isArray(v.pets)&&v.pets.length&&v.pets.every(p=>p&&typeof p.uid==='string'&&(p.id==='egg'||W.species[p.id]))&&v.pets.some(p=>p.uid===v.active))return v;
    const stage=clamp(num(stor,'pika_stage'),0,4);
    const baseId=['egg','pichu','pikachu','pikachu','raichu'][Math.floor(stage)];
    const d=json(stor,'pika_stats',{}), t={brave:clamp(d?.power),kind:clamp(d?.kind),curious:clamp(d?.smart),calm:clamp(d?.style)};
    const xp=Math.max(stage===4?76:stage===3?49:stage===2?28:0,num(stor,'pika_xp')*2);
    const p=makePet(baseId,{xp,traits:t,bond:num(stor,'pika_hearts',12),energy:num(stor,'pika_energy',90),hunger:num(stor,'pika_hunger',77),mood:num(stor,'pika_happy',80)});
    const album=json(stor,'pika_album_v1',[]);
    return {version:2,active:p.uid,pets:[p],day:1,period:0,coins:Math.max(0,num(stor,'pika_coins',20)),seen:baseId==='egg'?[]:[baseId],places:{},region:defaultRegion,album:Array.isArray(album)?album.filter(a=>a&&roles[a.trait]).map(a=>({species:'pikachu',role:roles[a.trait],level:0})):[],pastGraduates:Math.max(0,num(stor,'pika_graduated')),wardrobe:json(stor,'pika_owned',[]),wear:json(stor,'pika_wear',{}),sound:!!num(stor,'pika_sound',1),tts:!!num(stor,'pika_tts',1),cloud:true};
  }
  function remember(p,msg){p.history.push(msg);p.history=p.history.slice(-10);}
  function grant(p,x){let before=p.level;p.xp=Math.min(99999,p.xp+x);p.level=getLevel(p.xp);
    let msg=before<p.level?' 레벨 '+p.level+'!':'';
    if(p.id==='pichu'&&p.level>=3){p.id='pikachu';msg+=' 피카츄로 자랐어!';}
    else if(p.id==='pikachu'&&p.level>=5&&p.days>=2){p.id='raichu';msg+=' 라이츄로 자랐어!';}
    return msg;
  }
  function plus(p,k,n){p.traits[k]=clamp(p.traits[k]+n);}
  function decideCommand(p,id,r=Math.random){
    const c=commands[id];if(!c||p.id==='egg')return null;
    if(id!=='rest'&&p.energy<c.energy)return {status:'declined',act:'rest',line:'지금은 조금 피곤해. 쉬고 나서 해 볼래? 💤'};
    if(id!=='rest'&&p.hunger<17)return {status:'declined',act:'idle',line:'꼬르륵. 간식 먼저 먹고 나서 해도 될까?'};
    const pFollow=id==='rest'?1:clamp(.38+p.bond/180+(p.traits[c.trait]||0)/225+(p.mood-45)/320, .24,.96);
    if(r()>pFollow) {
      if(id==='follow'||id==='cheer')return {status:'alternate',act:'idle',line:'여기서 손 흔들어 줄게. 안녕! 👋'};
      return {status:'alternate',act:'rest',line:'이번엔 잠깐 쉬고 싶어. 다음에 같이 하자!'};
    }
    return {status:'followed',act:c.act,line:c.line};
  }
  function command(p,id,r=Math.random){
    const plan=decideCommand(p,id,r);if(!plan)return null;
    if(plan.status==='followed'){
      const c=commands[id];p.energy=clamp(p.energy+(id==='rest'?21:-Math.round(c.energy/3)));
      p.bond=clamp(p.bond+2);
      const marker='cmd:'+id;
      if(!p.recent.includes(marker)){p.recent.push(marker);plus(p,c.trait,2);plan.line+=grant(p,2);}
    }
    if(plan.status==='alternate'&&plan.act==='rest')p.energy=clamp(p.energy+4);
    p.action=plan.act;return plan;
  }
  function care(p,id){
    const plan={feed:['eat','냠냠! 간식 정말 맛있었어.','kind'],pet:['cheer','쓰다듬어 줘서 기분이 좋아.','kind'],sleep:['rest','잘 쉬었어. 이제 다시 놀 수 있어!','calm']}[id];
    if(!plan||p.id==='egg')return null;
    if(id==='feed')p.hunger=clamp(p.hunger+25);
    if(id==='sleep')p.energy=clamp(p.energy+32);
    if(id==='pet')p.mood=clamp(p.mood+15);
    const marker='care:'+id;let l=plan[1];
    if(!p.recent.includes(marker)){p.recent.push(marker);plus(p,plan[2],3);p.bond=clamp(p.bond+4);l+=grant(p,2);}
    p.action=plan[0];return l;
  }
  function idle(p,r=Math.random){
    if(p.id==='egg')return {act:'idle',line:'알이 가끔 작게 꿈틀거려.'};
    if(p.energy<31)return {act:'rest',line:'잠깐 눈을 붙이고 있어.'};
    if(p.hunger<31)return {act:'idle',line:'간식 바구니를 슬쩍 바라봤어.'};
    const act={brave:['train','가만히 있던 친구가 작은 점프를 연습해.'],kind:['cheer','가까운 친구에게 천천히 손을 흔들어.'],curious:['walk','낯선 발자국을 따라 몇 걸음 걸어가.'],calm:['rest','햇빛이 비치는 자리에 앉아 쉬고 있어.']}[keyOf(p)];
    if(r()>.75||Math.max(...Object.values(p.traits))<8)return {act:'idle',line:'주변을 둘러보며 조용히 놀고 있어.'};
    return {act:act[0],line:act[1]};
  }
  function selectDay(s,p,i,choice){
    const e=events[i],m=e?.moves?.[choice];if(!m||p.id==='egg'||!dayCards(s).includes(i))return null;
    const [label,k,line,affinity,coins,energy]=m;
    const adj=energy<0&&p.energy<20?Math.ceil(energy/2):energy;
    plus(p,k,affinity);p.bond=clamp(p.bond+4);p.energy=clamp(p.energy+adj);p.hunger=clamp(p.hunger-9,18);p.mood=clamp(p.mood+5);
    p.action={brave:'train',kind:'cheer',curious:'walk',calm:'rest'}[k];p.days++;p.recent=[];
    const extra=grant(p,energy<0&&p.energy<18?8:12);
    s.coins+=coins; s.period++;if(s.period>=3){s.period=0;s.day++;p.energy=clamp(p.energy+16);}
    remember(p,e.title+' · '+label);
    return {line:line+extra,tag:names[k]+' +'+affinity+' · 별 '+coins+(adj?' · 기운 '+(adj>0?'+':'')+adj:''),action:p.action};
  }
  function dayCards(s){return [0,1,2].map(x=>((s.day-1)*3+s.period+x*3)%events.length)}
  function canGraduate(p){return p.id!=='egg'&&p.level>=6&&p.days>=5;}
  function graduate(s,p){
    if(!canGraduate(p)||s.active!==p.uid)return null;
    const job=roles[keyOf(p)];s.album.push({species:p.id,role:job,level:p.level,history:p.history.at(-1)||''});
    s.album=s.album.slice(-50);
    const egg=makePet();s.pets=s.pets.map(x=>x.uid===p.uid?egg:x);s.active=egg.uid;return job;
  }
  function safeLine(text){return typeof text==='string' && !/https?:|www\.|전화번호|비밀번호|집 주소|도로명|아무한테도 말하지|사진을 보내|(?:01[016789][ .-]*\d{3,4}[ .-]*\d{4})|(?:[\w.+-]+@[\w.-]+\.[a-z]{2,})/i.test(text);}
  function intent(text){
    const s=text.replace(/\s/g,'').toLowerCase();
    const cases=[['follow',/이리와|따라와|내옆에와/],['train',/연습하자|훈련해|점프해/],['cheer',/하이파이브|손흔들어|인사해/],['rest',/쉬어|잘자|자러가/],['walk',/산책하자|같이걸|산책가/],['gather',/열매찾|열매를찾/]];
    return cases.find(([,r])=>r.test(s))?.[0]||null;
  }
  window.PIKA_ENGINE={KEY,names,roles,commands,events,clamp,defaultRegion,makePet,load,species,personality,nextLevel,grant,care,idle,command,decideCommand,dayCards,selectDay,remember,canGraduate,graduate,safeLine,intent};
})();
