(() => {
  const W=window.PIKA_WORLD,E=window.PIKA_ENGINE,A=window.PIKA_ARENA;
  const $=id=>document.getElementById(id), main=$('main'), modal=$('modal');
  const esc=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const state=E.load(localStorage), pet=()=>state.pets.find(p=>p.uid===state.active), idx=u=>state.pets.findIndex(p=>p.uid===u);
  const spec=p=>p.id==='egg'?{name:'알',type:'normal',icon:'🥚'}:E.species(p.id);
  const types={electric:'전기',grass:'풀',fire:'불꽃',water:'물',rock:'바위',normal:'노말',psychic:'에스퍼',ghost:'고스트'};
  const color={electric:'⚡',grass:'🌿',fire:'🔥',water:'💧',rock:'🪨',normal:'✦',psychic:'🔮',ghost:'🌙'};
  let tab='home', noticeTimer=0, activeSince=Date.now(), bubble='', dayChoice=-1, dayResult=null, encounter=null, match=null, battleLog=[], reward='', filter='friends', chatSeq=0, chatAbort=null, voiceToken=0, cloudCooldown=0, movementTimer=0;
  const positions={};
  let freeMode=null,freeNear=-1;
  let region=W.regions.find(r=>r.id===state.region)||W.regions[0], seenExternal=false;
  const usedIds=new Set(Object.keys(W.species));
  const shirt=(p)=>p.wear?true:false;
  const eggArt='<svg viewBox="0 0 150 136" aria-hidden="true"><defs><radialGradient id="egg" cx=".34" cy=".23" r=".9"><stop stop-color="#fffdf6"/><stop offset="1" stop-color="#f4ac68"/></radialGradient></defs><ellipse cx="75" cy="117" rx="42" ry="10" fill="#372820" opacity=".22"/><path d="M75 17c22 0 38 36 38 63 0 25-15 36-38 36S37 105 37 80c0-27 16-63 38-63Z" fill="url(#egg)" stroke="#544233" stroke-width="3"/><path d="m71 44-13 26h16l-4 22 23-33H77l8-15Z" fill="#f8b13e" stroke="#a96723" stroke-width="2"/><ellipse cx="62" cy="40" rx="8" ry="13" fill="#fff" opacity=".68" transform="rotate(20 62 40)"/></svg>';
  function art(p,act=p.action){return p.id==='egg'?eggArt:W.art(p.id,{expr:act==='rest'?'rest':act==='train'||act==='cheer'?'happy':'idle',wear:shirt(p)});}
  function save(){
    if(seenExternal){notify('이 게임이 다른 탭에서 바뀌었어요. 진행을 지키려면 이 탭을 새로고침해 주세요.');return false;}
    if(pet().id!=='egg'&&!state.seen.includes(pet().id))state.seen.push(pet().id);
    try{localStorage.setItem(E.KEY,JSON.stringify(state));return true;}catch{notify('이 브라우저에서는 지금 진행을 저장할 수 없어요.');return false;}
  }
  window.addEventListener('storage',e=>{if(e.key===E.KEY&&e.newValue){seenExternal=true;notify('다른 탭에서 진행이 바뀌었어요. 새로고침하면 그 진행부터 이어져요.');}});
  const btn=(label,action,val='',klass='')=>'<button type="button" class="'+klass+'" data-action="'+esc(action)+'" data-value="'+esc(val)+'">'+label+'</button>';
  function notify(text){const n=$('notice');n.textContent=text;n.hidden=false;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>n.hidden=true,5400);}
  function say(line,voice=false){bubble=line;const node=$('bubble');if(node)node.textContent=line;if(voice)narrate(line);}
  function speakStop(){voiceToken++;try{speechSynthesis.cancel()}catch{}}
  function narrate(str){
    if(!state.sound||!state.tts)return;
    const line=String(str).replace(/[^가-힣ㄱ-ㅎㅏ-ㅣa-zA-Z0-9\s,.!?~]/gu,' ').replace(/\s+/g,' ').trim();
    if(!line)return;
    try {
      const a=speechSynthesis.getVoices().filter(v=>/^ko/i.test(v.lang||''));
      const v=a.find(x=>/natural|premium|enhanced|neural/i.test(x.name))||a.find(x=>x.localService)||a[0];
      if(!v)return;
      speakStop();
      const u=new SpeechSynthesisUtterance((line.match(/^.{1,72}?[.!?](?=\s|$)/)?.[0]||line).slice(0,78));
      u.voice=v;u.lang='ko-KR';u.rate=.92;u.pitch=1.04;
      speechSynthesis.speak(u);
    }catch{}
  }
  let ctx=null;
  function chime(good=1){
    if(!state.sound)return;
    try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();ctx.resume();const t=ctx.currentTime;
      (good?[587.3,783.99]:[440]).forEach((f,i)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+i*.075);g.gain.exponentialRampToValueAtTime(.105,t+i*.075+.018);g.gain.exponentialRampToValueAtTime(.0001,t+i*.075+.19);o.connect(g);g.connect(ctx.destination);o.start(t+i*.075);o.stop(t+i*.075+.2);});
    }catch{}
  }
  const meter=(label,n,m=100)=>'<div class="meter"><span>'+esc(label)+' · '+esc(n)+'/'+esc(m)+'</span><i aria-hidden="true"><b style="width:'+Math.max(0,Math.min(100,n*100/Math.max(1,m)))+'%"></b></i></div>';
  function top(){ $('clock').textContent='◷ '+state.day+'일차 · '+['아침','낮','저녁'][state.period]; $('balance').textContent='✦ '+state.coins; }
  function regionAvailable(r){return r===W.regions[0]||state.pets.some(p=>p.level>=(r.level||1));}
  function animate(act){
    if(movementTimer)clearTimeout(movementTimer);
    const p=pet(), node=$('figure');
    p.action=act;
    if(node){node.dataset.act='';void node.offsetWidth;node.dataset.act=act;node.innerHTML=art(p);}
    if(!['rest','idle'].includes(act))movementTimer=setTimeout(()=>{if(p.uid===state.active&&p.action===act){p.action='idle';const f=$('figure');if(f){f.dataset.act='idle';f.innerHTML=art(p);}}},2850);
  }
  function scene(p=pet(),r=region){
    const n=spec(p);
    return '<section class="scene"><div class="scenery">'+W.landscape(r.id)+'</div><div class="scene-head"><b class="zone-tag">'+esc(r.icon)+' '+esc(r.name)+'</b><b class="zone-tag">'+(p.id==='egg'?'부화 준비':'Lv. '+p.level+' · '+esc(n.name))+'</b></div><div class="field"><button class="figure" id="figure" type="button" data-action="touch" aria-label="'+(p.id==='egg'?'알 톡톡 두드리기':'포켓몬 쓰다듬기')+'" data-act="'+esc(p.action)+'">'+art(p)+'</button></div><div class="scene-message" id="bubble" role="status" aria-live="polite">'+esc(bubble||(p.id==='egg'?'알을 세 번 톡톡 두드려 봐!':E.idle(p,()=>1).line))+'</div></section>';
  }
  function home(){
    const p=pet(),n=spec(p),next=E.nextLevel(p.xp);
    return '<div class="grid">'+scene()+'<section class="panel home-panel"><div class="pet-info"><div class="row"><strong>'+esc(n.name)+'</strong><span class="chip">Lv. '+p.level+'</span><span class="chip">'+esc(E.personality(p))+'</span></div>'+meter('경험치',p.xp,next||p.xp)+'</div><div class="meters">'+meter('배부름',p.hunger)+meter('기운',p.energy)+meter('기분',p.mood)+meter('친밀도',p.bond)+'</div><div class="actions">'+(p.id==='egg'?btn('🥚 알 톡톡','touch','','primary'):btn('🍎 밥 주기','care','feed','primary')+btn('💛 쓰다듬기','care','pet')+btn('💤 쉬기','care','sleep'))+'</div><div class="mini-panel"><div class="panel-title"><h3>부탁하기</h3><small>성향과 기분에 따라 반응해요</small></div><div class="commands">'+Object.entries(E.commands).map(([k,c])=>btn(esc(c.label),'command',k,'soft')).join('')+'</div></div><div class="panel-title"><h3>대화하기</h3><small>무료 AI · 연결 안 되면 기본 답변</small></div><form class="chat" id="chat-form"><input id="chat-input" maxlength="120" autocomplete="off" placeholder="예: 같이 산책하자" aria-label="피카츄에게 할 말"><button type="button" data-action="mic" aria-label="마이크">🎙️</button><button class="primary" type="submit">보내기</button></form><p class="tip">대답은 말풍선에 보여요. ⚙에서 읽어주기를 바꿀 수 있어요.</p></section></div>';
  }
  function day(){
    const p=pet();const e=E.events[dayChoice];
    const inner=dayResult?'<div class="result"><h3>'+esc(dayResult.line)+'</h3><p>'+esc(dayResult.tag)+'</p>'+btn('다음 일과 보기','day-next','','primary')+'</div>':e?'<div><h2>'+e.icon+' '+esc(e.title)+'</h2><p class="sub">'+esc(e.story)+'</p><div class="choice-grid">'+e.moves.map((m,i)=>btn('<b>'+esc(m[0])+'</b><small>'+esc(E.names[m[1]])+' 성장</small>','day-choose',i)).join('')+'</div></div>':'<div><h2>오늘은 뭘 같이 할까?</h2><p class="sub">세 가지 일과 중 하나를 골라요. 일과를 마칠 때마다 성향과 하루가 자라요.</p><div class="choice-grid">'+E.dayCards(state).map(i=>btn('<span class="big">'+E.events[i].icon+'</span><b>'+esc(E.events[i].title)+'</b><small>'+esc(E.events[i].story)+'</small>','day-open',i)).join('')+'</div></div>';
    const stats='<div class="mini-panel"><div class="panel-title"><h3>'+esc(E.personality(p))+' '+esc(spec(p).name)+'</h3><small>Lv. '+p.level+'</small></div><div class="meters">'+Object.entries(E.names).map(([k,n])=>meter(n,p.traits[k])).join('')+'</div><p class="tip">친밀도와 기운도 부탁을 따를지에 영향을 줘요.</p></div>';
    return '<div class="grid">'+scene()+'<section class="panel choices-shell">'+(p.id==='egg'?'<h2>알에서 깨어나면 일과가 열려요.</h2>'+btn('돌봄으로 가기','nav','home','primary'):inner+stats+(E.canGraduate(p)?btn('🎓 졸업식: 새 출발','graduation','','gold'):'<p class="tip">레벨 6, 함께한 일과 5회면 독립할 수 있어요. 꼭 보낼 필요는 없어요.</p>'))+'</section></div>';
  }
  function map(){
    const r=region;const go=regionAvailable(r); const pos=positions[r.id]||{x:50,y:73};
    return '<div class="map-shell"><section class="scene map-scene" id="world-scene" tabindex="0" aria-label="탐험 지도. 방향키로 이동하거나 화면에서 걸을 곳을 누르세요."><div class="scenery">'+W.landscape(r.id)+'</div><div class="map-walker" id="map-walker" style="--x:'+pos.x+'%;--y:'+pos.y+'%" aria-hidden="true">'+art(pet(),'idle')+'</div><h2>'+esc(r.icon)+' '+esc(r.name)+'</h2>'+(go?r.spots.map((s,i)=>'<button type="button" class="map-pin" data-action="explore" data-value="'+i+'" style="--x:'+E.clamp(s.x??20+i*11,4,96)+'%;--y:'+E.clamp(s.y??40+i%2*18,8,87)+'%" aria-label="'+esc(s.name)+' 탐험"><b>'+String(i+1).padStart(2,'0')+'</b><span>'+esc(s.name)+'</span></button>').join(''):'')+'</section><section class="panel"><div class="panel-title"><h2>월드맵</h2><span class="chip">'+W.regions.length+'개 지역</span></div><div class="region-grid">'+W.regions.map(z=>'<button type="button" data-action="region" data-value="'+esc(z.id)+'" aria-pressed="'+(r.id===z.id)+'"><b>'+esc(z.icon)+' '+esc(z.name)+'</b><small>'+(regionAvailable(z)?'탐험 가능':'Lv. '+esc(z.level)+' 필요')+'</small></button>').join('')+'</div><p class="sub">'+esc(r.desc)+'</p>'+(go?'<div class="row">'+btn('🎮 3D 자유탐험','free','','primary')+'</div>':'')+(go?'<div class="spot-list">'+r.spots.map((s,i)=>btn('<b>'+String(i+1).padStart(2,'0')+' · '+esc(s.name)+'</b><small>'+(state.places[r.id+':'+i]||0)+'회 방문</small>','explore',i)).join('')+'</div>':'<div class="mini-panel">친구 한 마리를 레벨 '+esc(r.level)+'까지 키우면 열려요.</div>')+'</section></div>';
  }
  function dex(){
    const p=pet(),entries=Object.entries(W.species), owned=new Set(state.pets.map(x=>x.id));
    const cards=filter==='friends'?state.pets.map(x=>'<button class="dex-card" type="button" data-action="switch" data-value="'+esc(x.uid)+'" aria-pressed="'+(x.uid===p.uid)+'">'+art(x,'idle')+'<b>'+esc(spec(x).name)+'</b><small>Lv. '+x.level+' · '+esc(E.personality(x))+'</small></button>').join(''):entries.map(([id,s])=>'<div class="mini-panel dex-card'+(state.seen.includes(id)?'':' unknown')+'">'+(state.seen.includes(id)?W.art(id)+'<strong>'+esc(s.name)+'</strong>':'<b>?</b><small>아직 만나지 않았어요</small>')+'<small>'+esc(types[s.type])+(owned.has(id)?' · 함께 살아요':'')+'</small></div>').join('');
    const albums=state.album.length?'<section class="mini-panel album"><h3>🎓 졸업 앨범</h3><ul>'+state.album.slice().reverse().map(a=>'<li>'+esc(E.species(a.species).name)+' · '+esc(a.role)+(a.level?' · Lv. '+esc(a.level):'')+(a.history?'<br><small>'+esc(a.history)+'</small>':'')+'</li>').join('')+'</ul></section>':'';
    return '<section class="panel"><div class="panel-title"><h2>우리 친구들</h2><span class="chip">발견 '+state.seen.length+' / '+entries.length+'</span></div><p class="sub">친구를 누르면 돌보는 포켓몬이 바뀌어요. 각자의 레벨과 성향은 따로 저장돼요.</p><div class="row">'+btn('함께 사는 친구 '+state.pets.length,'dex-filter','friends',filter==='friends'?'primary':'')+btn('모험 도감','dex-filter','all',filter==='all'?'primary':'')+btn('옷장','wardrobe')+'</div><div class="dex-grid">'+cards+'</div>'+albums+'</section>';
  }
  function battle(){
    const p=pet();
    if(!match){
      const rivalIds=['bulbasaur','charmander','squirtle','geodude','gastly','jigglypuff'].filter(id=>usedIds.has(id));
      return '<section class="panel"><div class="panel-title"><h2>연습 대련장</h2><span class="chip">Lv. '+p.level+'</span></div><p class="sub">상대가 다음에 뭘 할지 먼저 보여요. 유형·집중력·성향을 보고 기술이나 방어를 골라요. 친구끼리 하는 연습이라 지면 기운만 조금 써요.</p>'+(p.id==='egg'?btn('먼저 알 부화시키기','nav','home','primary'):'<div class="opponents">'+rivalIds.map((id,i)=>{const a=E.species(id);return btn('<b>'+color[a.type]+' '+esc(a.name)+'</b><small>'+esc(types[a.type])+' · 상대 Lv. '+Math.max(1,p.level+(i<3?i-1:1))+'</small>','battle-start',id+':'+Math.max(1,p.level+(i<3?i-1:1)));}).join('')+'</div>')+'</section>';
    }
    const m=match, enemyId=m.enemy.speciesId;
    return '<div class="grid"><section class="panel"><div class="panel-title"><h2>연습 대련</h2><span class="chip">'+m.turn+'턴</span></div><div class="duel"><section>'+art(p,'train')+'<h3>'+esc(m.pet.name)+'</h3>'+meter('체력',m.pet.hp,m.pet.maxHp)+meter('집중력',m.pet.focus,m.pet.maxFocus)+'</section><section>'+W.art(enemyId)+'<h3>'+esc(m.enemy.name)+'</h3>'+meter('체력',m.enemy.hp,m.enemy.maxHp)+meter('집중력',m.enemy.focus,m.enemy.maxFocus)+'</section></div><div class="log" role="status">'+battleLog.slice(-6).map(l=>'<p>'+esc(l)+'</p>').join('')+'</div></section><section class="panel"><h2>'+(m.done?'대련 결과':'다음 행동은?')+'</h2>'+(m.done?'<div class="result"><p>'+esc(reward)+'</p>'+btn('대련장으로','battle-end','','primary')+'</div>':'<div class="tell"><strong>상대의 예고 · '+esc(m.tell.label)+'</strong><p>'+esc(m.tell.desc)+'</p></div><div class="move-grid">'+A.actions(m,combatant(p)).map(x=>'<button type="button" data-action="battle-move" data-value="'+esc(x.id)+'"'+(x.disabled?' disabled':'')+'><b>'+esc(x.label)+'</b><small>'+esc(x.desc)+'</small></button>').join('')+'</div><p>'+btn('대련에서 나오기','battle-quit')+'</p>')+'</section></div>';
  }
  function render(){
    top();
    document.querySelectorAll('[data-tab]').forEach(b=>b.setAttribute('aria-current',b.dataset.tab===tab?'page':'false'));
    main.innerHTML={home,day,map,dex,arena:battle}[tab]();
    if(tab==='map'){
      const field=$('world-scene');
      field.addEventListener('click',e=>{if(!e.target.closest('button')&&regionAvailable(region)){const b=field.getBoundingClientRect();moveMap((e.clientX-b.left)*100/b.width,(e.clientY-b.top)*100/b.height);}});
      field.addEventListener('keydown',e=>{const d={ArrowLeft:[-4,0],ArrowRight:[4,0],ArrowUp:[0,-4],ArrowDown:[0,4]}[e.key];if(d&&regionAvailable(region)){e.preventDefault();const x=positions[region.id]||{x:50,y:73};moveMap(x.x+d[0],x.y+d[1]);}});
    }
    if(tab==='home')$('chat-form').addEventListener('submit',e=>{e.preventDefault();const f=$('chat-input');chat(f.value);f.value='';});
  }
  function go(t){if(!['home','day','map','dex','arena'].includes(t))return; tab=t;render();main.scrollTop=0;window.scrollTo({top:0,behavior:'instant'});}
  function changed(line,act,voice=false){
    bubble=line||bubble;activeSince=Date.now();save();render();if(act)animate(act);if(voice)narrate(line);chime();
  }
  function open(cont){$('modal-content').innerHTML=cont;if(!modal.open)modal.showModal();}
  function stopFree(){
    if(freeMode){freeMode.dispose();freeMode=null;}
    freeNear=-1;modal.classList.remove('free-room');
  }
  function close(){stopFree();if(modal.open)modal.close();}
  modal.addEventListener('close',()=>{if(!modal.open)stopFree();});
  function openFree(){
    if(!regionAvailable(region))return;
    if(pet().id==='egg'){notify('알을 깨우면 친구와 자유탐험을 갈 수 있어요.');return;}
    const activeRegion=region;
    freeNear=-1;
    modal.classList.add('free-room');
    open('<div class="free-layout"><canvas id="free-canvas" tabindex="0" aria-label="카메라를 돌리고 자유롭게 이동하는 실제 3D 마을"></canvas><div class="free-top"><div><b>'+esc(region.name)+'</b><small>3D 자유탐험</small></div>'+btn('지도에 돌아가기','close')+'</div><div class="free-caption" id="free-caption" role="status">깃발 근처에 가면 주변을 살펴볼 수 있어요.</div><div class="free-stick" id="free-stick" aria-label="이동 조이스틱"><i id="free-thumb"></i><span>이동</span></div><div class="free-buttons">'+btn('카메라 정면','free-center')+btn('점프','free-jump','','gold')+'<button type="button" class="primary" data-action="free-search" id="free-search" disabled>살펴보기</button></div><div class="free-tip">오른쪽 화면을 밀어 카메라를 돌려요 · PC는 WASD / Q·E / 스페이스바</div></div>');
    const canvas=$('free-canvas'),stick=$('free-stick'), thumb=$('free-thumb'),search=$('free-search');
    const mode=window.PIKA_FREE?.init(canvas,{region:activeRegion,regionIndex:W.regions.indexOf(activeRegion),coat:spec(pet()).color,accent:spec(pet()).accent,form:spec(pet()).form,id:pet().id,
      onNear:(i,name)=>{freeNear=i;search.disabled=i<0;$('free-caption').textContent=i<0?'깃발 근처에 가면 주변을 살펴볼 수 있어요.':name+' 근처에 왔어요!';},
      onError:()=>{close();notify('3D 화면 연결이 끊겼어요. 지도에서는 그대로 탐험할 수 있어요.');}
    });
    if(!mode){close();notify('이 브라우저에서 3D를 열 수 없어요. 일반 지도는 계속 이용할 수 있어요.');return;}
    freeMode=mode;let stickId=null,camId=null,lastX=0,lastY=0;
    const move=e=>{const b=stick.getBoundingClientRect(),x=(e.clientX-b.left-b.width/2)/(b.width*.31),y=(e.clientY-b.top-b.height/2)/(b.height*.31),d=Math.max(1,Math.hypot(x,y));mode.move(x/d,y/d);thumb.style.transform='translate('+x/d*31+'px,'+y/d*31+'px)';};
    const release=e=>{if(e.pointerId===stickId){stickId=null;mode.move(0,0);thumb.style.transform='';}};
    stick.onpointerdown=e=>{if(stickId!==null)return;stickId=e.pointerId;stick.setPointerCapture(e.pointerId);move(e);};
    stick.onpointermove=e=>{if(e.pointerId===stickId)move(e);};
    stick.onpointerup=stick.onpointercancel=stick.onlostpointercapture=release;
    const unlook=e=>{if(e.pointerId===camId)camId=null;};
    canvas.onpointerdown=e=>{if(camId!==null)return;camId=e.pointerId;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);};
    canvas.onpointermove=e=>{if(e.pointerId===camId){mode.look(e.clientX-lastX,e.clientY-lastY);lastX=e.clientX;lastY=e.clientY;}};
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=unlook;
    canvas.focus({preventScroll:true});
  }
  function combatant(p){const q=spec(p);return {id:p.id,name:q.name,type:q.type,level:p.level,traits:p.traits,bond:p.bond,energy:p.energy};}
  function moveMap(x,y){
    const point={x:E.clamp(x,7,93),y:E.clamp(y,16,87)};positions[region.id]=point;
    const w=$('map-walker');if(w){w.style.setProperty('--x',point.x+'%');w.style.setProperty('--y',point.y+'%');}
  }
  function setEncounter(rawRegion,i){
    const p=pet();if(p.id==='egg'){notify('먼저 알을 톡톡 눌러 깨워 주세요.');return;}
    if(!regionAvailable(rawRegion))return;
    const s=rawRegion.spots[i];if(!s)return;
    const k=rawRegion.id+':'+i, visits=state.places[k]||0;
    const ordered=s.pool.filter(id=>usedIds.has(id)).sort((a,b)=>Number(state.seen.includes(a))-Number(state.seen.includes(b)));
    const id=ordered[visits%ordered.length]; if(!id)return;
    const freshVisit=visits===0;state.places[k]=visits+1;
    state.region=rawRegion.id; if(!state.seen.includes(id))state.seen.push(id);
    encounter={id,spot:s,uid:p.uid,friend:state.pets.some(x=>x.id===id),freshVisit};
    save();
    const n=E.species(id);open('<div class="panel-title"><h2>'+esc(n.name)+' 발견!</h2>'+btn('닫기','close')+'</div><div class="modal-art">'+W.art(id)+'</div><p>'+esc(s.name)+'에서 '+esc(n.name)+'가 다가왔어요. '+(encounter.friend?'이미 함께 사는 친구예요.':'어떻게 인사할까요?')+'</p><div class="modal-buttons">'+btn('💛 친구 되기','invite','','primary')+btn('👀 지켜보기','watch')+btn('👋 안녕 인사','wave')+'</div>');
  }
  function meet(action){
    const p=pet(), enc=encounter;if(!enc||p.uid!==enc.uid)return;
    encounter=null;close();
    const s=E.species(enc.id);let line='';
    if(action==='invite'&&!enc.friend){
      const fresh=E.makePet(enc.id);
      state.pets.push(fresh);p.traits.kind=E.clamp(p.traits.kind+2);p.bond=E.clamp(p.bond+2);line=s.name+'와 친구가 됐어요! ‘친구들’에서 따로 키울 수 있어요.'+E.grant(p,3);
    }else if(action==='watch'){if(enc.freshVisit){p.traits.curious=E.clamp(p.traits.curious+3);E.grant(p,4);}line=s.name+'의 걸음걸이를 조용히 지켜봤어요.';}
    else {if(enc.freshVisit){p.traits.kind=E.clamp(p.traits.kind+2);E.grant(p,2);}line=s.name+'가 손 인사를 돌려줬어요!';}
    p.energy=E.clamp(p.energy-2,10);E.remember(p,enc.spot.name+' · '+s.name+' 만나기');save();render();notify(line);chime();
  }
  function startBattle(val){
    const p=pet(),[id,lv]=val.split(':');if(p.id==='egg'||!usedIds.has(id))return;
    if(p.energy<20){notify('먼저 돌봄에서 쉬고 다시 도전해요.');return;}
    const n=E.species(id);
    match=A.create(combatant(p),{name:n.name,type:n.type,level:Number(lv)});
    match.enemy.speciesId=id; battleLog=['친구끼리 하는 연습 대련이 시작됐어요.'];reward='';render();chime();
  }
  function battleMove(move){
    if(!match||match.done)return;
    const p=pet(), id=match.enemy.speciesId;
    const out=A.step(match,move,combatant(p));match=out.match;match.enemy.speciesId=id;
    battleLog.push(...out.lines);
    if(out.done){
      p.energy=E.clamp(p.energy-11,10);p.bond=E.clamp(p.bond+2);p.traits.brave=E.clamp(p.traits.brave+3);
      const xp=out.winner==='pet'?13:8, stars=out.winner==='pet'?5:2;
      state.coins+=stars;reward=(out.winner==='pet'?'멋지게 이겼어요!':out.winner==='draw'?'비겼어요!':'끝까지 잘 연습했어요!')+' 경험치 +'+xp+' · 별 +'+stars+E.grant(p,xp);
      E.remember(p,'대련 · '+match.enemy.name+' · '+(out.winner==='pet'?'승리':'완주'));save();
    }
    render();chime(out.done&&out.winner==='enemy'?0:1);
  }
  function showSettings(){
    open('<div class="panel-title"><h2>게임 설정</h2>'+btn('닫기','close')+'</div><div class="setting-list"><label><input id="opt-sound" type="checkbox" '+(state.sound?'checked':'')+'> 효과음</label><label><input id="opt-tts" type="checkbox" '+(state.tts?'checked':'')+'> 부탁과 대답을 짧게 읽어주기</label><label><input id="opt-cloud" type="checkbox" '+(state.cloud?'checked':'')+'> 무료 AI 대화 사용</label></div><p class="sub">AI를 켜면 지금 입력한 한 문장과 게임 상황이 외부 서비스에 전달돼요. 마이크는 눌렀을 때만 켜지고, 브라우저 음성 인식을 사용해요.</p><p class="tip">진행은 이 브라우저에 저장돼요. 같은 기기라도 다른 프로필에서는 새로 시작할 수 있어요.</p>');
    $('opt-sound').onchange=e=>{state.sound=e.target.checked;if(!state.sound)speakStop();save();};
    $('opt-tts').onchange=e=>{state.tts=e.target.checked;if(!state.tts)speakStop();save();};
    $('opt-cloud').onchange=e=>{state.cloud=e.target.checked;if(!state.cloud){chatSeq++;chatAbort?.abort();}save();};
  }
  function wardrobe(){
    const list=Array.isArray(state.wardrobe)?state.wardrobe:[];
    const owned=list.length || (state.wear&&Object.values(state.wear).some(x=>x&&x!=='none'));
    const p=pet();
    open('<div class="panel-title"><h2>옷장</h2>'+btn('닫기','close')+'</div><div class="modal-art">'+art(p)+'</div><p>친구마다 별 장식을 달 수 있어요. 이전판의 구매 기록은 저장돼 있으며, 새 그림에서는 별 장식으로 표시해요.</p><span class="chip">이전 소품 '+list.length+'개</span><div class="row" style="margin-top:8px">'+btn(p.wear?'별 장식 빼기':owned?'별 장식 달기':'별 장식 달기 · 별 5','accessory','','gold')+'</div>');
  }
  function graduation(confirm=false){
    const p=pet();if(!E.canGraduate(p))return;
    if(!confirm){open('<div class="panel-title"><h2>🎓 새 출발</h2>'+btn('닫기','close')+'</div><div class="modal-art">'+art(p)+'</div><p>'+esc(spec(p).name)+'가 이제 마을에서 자기 길을 찾아갈 준비가 됐어요. 독립하면 앨범에 추억이 남고 새 알을 맞이해요.</p><div class="row">'+btn('졸업시키기','graduate','','gold')+btn('더 함께 지내기','close')+'</div>');return;}
    const job=E.graduate(state,p);
    if(job){close();dayChoice=-1;dayResult=null;match=null;bubble='잘 다녀와! '+job+'가 되기로 했어. 우리에게 새 알이 왔어.';save();go('home');chime();}
  }
  function doCommand(id){
    const p=pet();if(p.id==='egg'){notify('알에서 깨어나면 부탁을 들어 볼 수 있어요.');return;}
    const res=E.command(p,id);if(res){activeSince=Date.now();changed(res.line,res.act,true);}
  }
  function localReply(t,p){
    const n=spec(p).name;
    if(/배고|간식|밥/.test(t))return p.hunger<45?'나 조금 배고파! 간식 먹을까?':'간식 바구니에 맛있는 게 있어!';
    if(/피곤|기운|졸려/.test(t))return p.energy<40?'응, 잠깐 쉬면 기운이 날 것 같아.':'아직 기운이 있어! 같이 한 바퀴 걸을까?';
    if(/안녕|반가/.test(t))return '안녕! 나는 '+n+'야. 오늘은 뭐 하고 놀까?';
    if(/좋아|사랑|고마/.test(t))return '고마워! 함께 놀아서 기분이 좋아.';
    if(/무슨|오늘|이야기|모험/.test(t))return '오늘은 '+region.name+'에서 작은 모험을 해 볼까?';
    return {brave:'작은 도전 하나 해 볼까? 나부터 해 볼게!',kind:'네 이야기를 듣고 있어. 우리 같이 놀아 볼까?',curious:'궁금하다! 오늘은 새로운 길을 찾아 볼까?',calm:'천천히 해도 좋아. 먼저 한숨 돌릴까?'}[Object.keys(E.names).sort((a,b)=>p.traits[b]-p.traits[a])[0]];
  }
  async function cloudAnswer(text,p,signal){
    const n=spec(p).name;
    const rules='너는 어린이가 게임에서 키우는 '+n+'야. 지금 성향은 '+E.personality(p)+'. 장소는 '+region.name+'. 한국어 반말 1~2문장만, 친절한 놀이 이야기. 행동을 실제로 했다고 주장하지 말고, 개인정보·연락·비밀·주소·링크·성인 주제를 요청하지 마.';
    const path='https://text.pollinations.ai/'+encodeURIComponent(text)+'?model=openai-fast&system='+encodeURIComponent(rules);
    const response=await fetch(path,{signal,cache:'no-store'});
    if(!response.ok){if(response.status===429||response.status===402)cloudCooldown=Date.now()+60000;return '';}
    const body=(await response.text()).replace(/[\r\n]+/g,' ').trim().slice(0,135);
    return /[가-힣]/.test(body)&&!/<|>|성관계|죽여|자살|채팅 서비스|사용량|요금|api key|rate limit/i.test(body)&&E.safeLine(body)?body:'';
  }
  async function chat(raw){
    const t=raw.trim().slice(0,120);if(!t)return;
    if(!E.safeLine(t)){say('그 이야기는 보내지 않을게. 우리 게임 이야기 할까?',true);return;}
    const p=pet(); if(p.id==='egg'){say('톡톡 두드리면 먼저 알에서 나올 수 있어!',false);return;}
    activeSince=Date.now();const seq=++chatSeq;chatAbort?.abort();
    const id=E.intent(t);if(id){doCommand(id);return;}
    const fallback=localReply(t,p);
    if(!state.cloud||Date.now()<cloudCooldown){say(fallback,true);return;}
    const ctl=new AbortController();chatAbort=ctl;
    say('피카… 생각하고 있어!');const timeout=setTimeout(()=>ctl.abort(),3500);
    let line='';try{line=await cloudAnswer(t,p,ctl.signal);}catch{}finally{clearTimeout(timeout);}
    if(seq===chatSeq&&p.uid===state.active&&tab==='home')say(line||fallback,true);
  }
  function mic(){
    const S=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!S){notify('여기서는 마이크 인식이 지원되지 않아요. 말 대신 글로 써 볼까요?');return;}
    try{
      if(!state.cloud && !window.confirm('브라우저의 음성 인식을 켤까요? 기기에 따라 외부 음성 서비스를 사용할 수 있어요.'))return;
      const r=new S();r.lang='ko-KR';r.continuous=false;r.interimResults=false;r.maxAlternatives=1;
      r.onresult=e=>chat(e.results[0][0].transcript);
      r.onerror=()=>notify('음성을 듣지 못했어요. 마이크 권한을 확인하거나 글로 써 주세요.');
      r.start();notify('말해 보세요! 🎙️');
    }catch{notify('마이크를 열지 못했어요. 글로 써도 돼요.');}
  }
  document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>go(b.dataset.tab));
  $('settings').onclick=showSettings;
  const fullEl=()=>document.fullscreenElement||document.webkitFullscreenElement;
  $('fullscreen').onclick=async()=>{
    try{if(fullEl()){await (document.exitFullscreen?.()||document.webkitExitFullscreen?.());return;}
      const f=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;
      if(!f)throw Error();await f.call(document.documentElement);
    }catch{notify('이 브라우저는 전체화면을 허용하지 않아요. 갤럭시 탭에서는 Chrome 메뉴의 ‘홈 화면에 추가’도 써 보세요.');}
  };
  const syncFull=()=>{$('fullscreen').setAttribute('aria-pressed',String(!!fullEl()));$('fullscreen').innerHTML=fullEl()?'⛶ <span>전체화면 끄기</span>':'⛶ <span>전체화면</span>';};
  document.addEventListener('fullscreenchange',syncFull);document.addEventListener('webkitfullscreenchange',syncFull);
  document.addEventListener('click',e=>{
    const b=e.target.closest('[data-action]');if(!b||b.disabled)return;
    const a=b.dataset.action,v=b.dataset.value,p=pet();
    if(a==='close'){close();return;}
    if(a==='free'){openFree();return;}
    if(a==='free-center'){freeMode?.center();return;}
    if(a==='free-jump'){freeMode?.jump();return;}
    if(a==='free-search'&&freeMode&&freeNear>=0){const i=freeNear;close();setEncounter(region,i);return;}
    if(a==='nav'){go(v);return;}
    if(a==='touch'){
      if(p.id==='egg'){
        p.hatch=(p.hatch||0)+1;
        if(p.hatch>=3){p.id='pichu';p.hatch=0;changed('안녕! 새 친구 피츄야. 이제 ‘오늘의 선택’에서 하루를 골라 봐!', 'cheer',true);}
        else changed('알이 꿈틀! '+(3-p.hatch)+'번만 더 톡톡.','cheer');
      }else {const line=E.care(p,'pet');changed(line,p.action);}
      return;
    }
    if(a==='care'){const line=E.care(p,v);if(line)changed(line,p.action,true);return;}
    if(a==='command'){doCommand(v);return;}
    if(a==='mic'){mic();return;}
    if(a==='day-open'){dayChoice=Number(v);dayResult=null;render();return;}
    if(a==='day-choose'){dayResult=E.selectDay(state,p,dayChoice,Number(v));if(dayResult)changed(dayResult.line,dayResult.action,true);return;}
    if(a==='day-next'){dayChoice=-1;dayResult=null;render();return;}
    if(a==='region'){const z=W.regions.find(r=>r.id===v);if(z){region=z;if(regionAvailable(z)){state.region=v;save();}render();}return;}
    if(a==='explore'){
      const r=region,i=Number(v),spot=r.spots[i];
      if(spot&&pet().id!=='egg'&&regionAvailable(r)){
        moveMap(spot.x,spot.y);
        setTimeout(()=>{if(tab==='map'&&region===r&&!modal.open)setEncounter(r,i);},300);
      } else setEncounter(r,i);
      return;
    }
    if(['invite','watch','wave'].includes(a)){meet(a);return;}
    if(a==='dex-filter'){filter=v;render();return;}
    if(a==='switch'&&idx(v)>=0){chatSeq++;chatAbort?.abort();speakStop();state.active=v;bubble='';dayChoice=-1;dayResult=null;match=null;battleLog=[];save();go('home');return;}
    if(a==='battle-start'){startBattle(v);return;}
    if(a==='battle-move'){battleMove(v);return;}
    if(a==='battle-end'){match=null;render();return;}
    if(a==='battle-quit'){open('<h2>대련을 그만할까요?</h2><div class="row">'+btn('그만하기','battle-abandon')+btn('계속하기','close','','primary')+'</div>');return;}
    if(a==='battle-abandon'){close();match=null;render();return;}
    if(a==='wardrobe'){wardrobe();return;}
    if(a==='accessory'){
      const owned=state.accessory|| (Array.isArray(state.wardrobe)&&state.wardrobe.length) || (state.wear&&Object.values(state.wear).some(x=>x&&x!=='none'));
      if(!p.wear&&!owned){if(state.coins<5){notify('별이 5개 필요해요.');return;}state.coins-=5;state.accessory=true;}
      p.wear=!p.wear;save();render();wardrobe();return;
    }
    if(a==='graduation'){graduation();return;}if(a==='graduate'){graduation(true);return;}
  });
  setInterval(()=>{
    if(document.hidden||modal.open||tab!=='home'||Date.now()-activeSince<12000||pet().id==='egg')return;
    activeSince=Date.now();
    const p=pet();const v=E.idle(p);say(v.line,false);animate(v.act);
    if(v.act==='rest'&&p.energy<75){p.energy=E.clamp(p.energy+4);const el=main.querySelector('.meters .meter:nth-child(2)');if(el)el.outerHTML=meter('기운',p.energy);save();}
    else if(v.act==='train'&&p.energy>45){p.energy=E.clamp(p.energy-2);const el=main.querySelector('.meters .meter:nth-child(2)');if(el)el.outerHTML=meter('기운',p.energy);save();}

  },14500);
  render();
})();
