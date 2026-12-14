/*
 * 별숲 마을 연습장. A pure, serializable scoring match, never mutates pet or match.
 * create(pet, enemy, seed?), actions(match, pet), step(match, id, pet, rng?).
 * hp represents the remaining practice score, focus is per-match (not household energy).
 * Personality and bond use household's 0–100 scale. Only the player's controller
 * decides XP, rewards, or whether to let a pet join after a match.
 */
(function (root) {
  'use strict';

  const TYPES = {
    electric: { name: '전기',   skill: '번개 스텝', up: ['water'], down: ['grass', 'electric'] },
    grass:    { name: '풀',     skill: '잎사귀 회오리', up: ['water', 'rock'], down: ['grass', 'fire'] },
    fire:     { name: '불꽃',   skill: '불꽃 고리', up: ['grass'], down: ['fire', 'water', 'rock'] },
    water:    { name: '물',     skill: '물방울 파도', up: ['fire', 'rock'], down: ['water', 'grass'] },
    rock:     { name: '바위',   skill: '바위 줄타기', up: ['fire'], down: ['rock'] },
    normal:   { name: '일반',   skill: '별빛 도약', up: [], down: ['rock', 'ghost'] },
    psychic:  { name: '에스퍼', skill: '마음의 파동', up: ['normal'], down: ['psychic'] },
    ghost:    { name: '고스트', skill: '그림자 춤', up: ['psychic', 'ghost'], down: ['normal'] }
  };
  const TELEGRAPHS = {
    rush: { id: 'rush', label: '빠른 돌진을 준비해요!', desc: '옆걸음으로 피하면 빈틈이 보여요.' },
    charge: { id: 'charge', label: '큰 기술을 모으고 있어요!', desc: '빠른 기술로 흐름을 끊거나, 방어로 점수를 지켜요.' },
    rest: { id: 'rest', label: '숨을 고르고 있어요.', desc: '이번에는 기술을 쓰기 좋아요. 함께 숨을 골라도 돼요.' },
    guard: { id: 'guard', label: '자세를 낮춰 방어해요.', desc: '큰 기술을 아끼고, 방어로 집중력을 채워요.' }
  };
  const LIMIT = 18;
  const clamp = (n, min, max) => Math.min(max, Math.max(min, Number.isFinite(Number(n)) ? Number(n) : min));
  const typeOf = type => Object.prototype.hasOwnProperty.call(TYPES, type) ? type : 'normal';
  const score = obj => 43 + 3 * obj.level;
  const whole = (n, min, max) => Math.round(clamp(n,min,max));
  const clean = value => typeof value === 'string' && value.trim() ? value.trim().slice(0,26) : '연습 친구';

  function affinity(src, dest) {
    const t = TYPES[typeOf(src)];
    const actual = typeOf(dest);
    if (t.up.includes(actual)) return 1.3;
    if (t.down.includes(actual)) return 0.75;
    return 1;
  }

  function participant(raw, enemy) {
    const base = {
      name: clean(raw.name), type: typeOf(raw.type),
      level: whole(raw.level ?? 1, 1, 99)
    };
    const maxHp = score(base);
    const maxFocus = 6;
    const focus = enemy ? 6 : whole(Math.floor(clamp(raw.energy ?? 75,0,100)/25)+2, 2, maxFocus);
    return { ...base, hp: maxHp, maxHp, focus, maxFocus };
  }

  function create(pet, enemy, seed = 0) {
    if (!pet || !enemy) throw new TypeError('A partner and a sparring opponent are required.');
    const p = participant(pet, false);
    const e = participant({ ...enemy, level: enemy.level ?? p.level }, true);
    const start = typeof seed === 'number' ? Math.trunc(seed) : [...String(seed)].reduce((h,x)=>(h*31+x.codePointAt(0))|0,0);
    const cycle = ['rush','charge','guard','rest'];
    const index = ((start % cycle.length) + cycle.length) % cycle.length;
    return { version: 1, turn: 1, pet: p, enemy: e, tell: {...TELEGRAPHS[cycle[index]]}, seed: start, last: null, done: false, winner: null };
  }

  function traits(raw) {
    const t = raw?.traits || {};
    return {
      brave: clamp(t.brave ?? 0,0,100),
      calm: clamp(t.calm ?? 0,0,100),
      curious: clamp(t.curious ?? 0,0,100),
      kind: clamp(t.kind ?? 0,0,100),
      bond: clamp(raw?.bond ?? 0,0,100)
    };
  }

  function actions(match, raw) {
    const t = traits(raw);
    const skill = TYPES[match.pet.type].skill;
    const modifier = affinity(match.pet.type,match.enemy.type);
    const typeTip = modifier > 1 ? ' · 이 유형에 강해요' : modifier < 1 ? ' · 이 유형에는 약해요' : '';
    const trust = t.bond >= 60 && match.turn % 3 === 0 ? ' · 호흡 보너스' : '';
    return [
      { id:'quick', label:'⚡ 빠른 기술', desc:'집중력 +1. 상대의 큰 기술을 끊어요.' + trust, disabled:match.done },
      { id:'skill', label:'✦ ' + skill, desc:'집중력 3 사용. 숨 고르는 상대에게 좋아요' + typeTip + '.', disabled:match.done || match.pet.focus < 3 },
      { id:'guard', label:'🛡️ 방어', desc:'받는 점수 손실을 줄이고 집중력 '+ (t.calm >= 35 ? '+3' : '+2') +'.', disabled:match.done },
      { id:'dodge', label:'🐾 옆걸음', desc:'빠른 돌진을 피하면 빈틈에 반격해요. 집중력 1 사용.', disabled:match.done || match.pet.focus < 1 }
    ];
  }

  function chooseTell(s, previous) {
    const seq = ['rush','charge','guard','rest','charge','rush','rest','charge'];
    const i = ((s.turn - 1 + s.seed) % seq.length + seq.length) % seq.length;
    let id = seq[i];
    if (s.enemy.focus < 2) id = 'rest';
    else if (id === previous && previous === 'rest') id = 'rush';
    return { ...TELEGRAPHS[id] };
  }

  function step(prior, action, raw, rng = Math.random) {
    if (!prior || prior.version !== 1) throw new TypeError('Unsupported arena match.');
    const id = typeof action === 'string' ? action : action?.id;
    const selected = actions(prior,raw).find(x=>x.id===id);
    if (prior.done) return {match:prior, lines:[], done:true, winner:prior.winner};
    if (!selected || selected.disabled) return {match:prior, lines:['지금은 그 기술을 고를 수 없어요.'], done:false, winner:null};

    const match = {...prior, pet:{...prior.pet}, enemy:{...prior.enemy}};
    const p = match.pet;
    const e = match.enemy;
    const tell = prior.tell.id;
    const t = traits(raw);
    const lines = [];
    // Every requested move is resolved. Personality changes a legible bonus,
    // not whether a child gets a turn. Energy affects only starting focus.
    const power = 9 + Math.min(18, Math.floor(p.level*0.8));
    const opponent = 8 + Math.min(19, Math.floor(e.level*0.82));
    let toPet = 0, toEnemy = 0;
    let interrupted = false;
    let defended = false;
    const guardReduction = t.calm >= 35 ? 0.25 : 0.48;
    const trust = t.bond >= 60 && match.turn % 3 === 0;
    const small = (typeof rng === 'function' && rng() < 0.20) ? 1 : 0;

    if (id === 'quick') {
      p.focus += 1;
      toEnemy = power + (t.brave >= 35 ? 2 : 0);
      if (tell === 'charge') {
        interrupted = true;
        lines.push('재빠른 기술로 상대의 큰 기술을 끊었어요!');
      } else lines.push(t.brave >= 35 ? '씩씩하게 발을 내딛어 빠른 기술을 펼쳤어요!' : '가볍게 빠른 기술을 펼쳤어요.');
    } else if (id === 'skill') {
      p.focus -= 3;
      toEnemy = Math.round((power + 8 + (t.curious >= 35 ? 4 : 0) + small) * affinity(p.type,e.type));
      lines.push(TYPES[p.type].skill+'! '+ (t.curious >= 35 ? '호기심 덕분에 새로운 동작을 더했어요.' : '연습한 동작을 멋지게 펼쳤어요.'));
    } else if (id === 'guard') {
      p.focus += t.calm >= 35 ? 3 : 2;
      defended = true;
      lines.push(t.calm >= 35 ? '차분하게 숨을 고르며 집중력을 더 많이 채웠어요.' : '방어하며 집중력을 채웠어요.');
    } else {
      p.focus -= 1;
      if (tell === 'rush') {
        toEnemy = 7 + Math.round(p.level*0.55) + (t.kind >= 35 ? 3 : 0);
        lines.push(t.kind >= 35 ? '친구의 움직임을 잘 읽고 빈틈을 찾아냈어요!' : '옆걸음으로 돌진을 피하고 빈틈을 찾았어요!');
      } else lines.push('옆으로 움직였지만 상대는 돌진하지 않았어요.');
    }

    if (trust) {
      if (id === 'guard' || id === 'dodge') {
        p.focus += 1;
        lines.push('마음이 잘 통해 집중력 +1!');
      } else {
        toEnemy += 3;
        lines.push('마음이 잘 통해 기술 점수 +3!');
      }
    }

    if (tell === 'rush') {
      e.focus += 1;
      if (id !== 'dodge') toPet = opponent;
    } else if (tell === 'charge') {
      e.focus -= 2;
      if (!interrupted) {
        toPet = Math.round((opponent+8) * affinity(e.type,p.type));
        lines.push('상대가 큰 기술을 펼쳤어요.');
      }
    } else if (tell === 'guard') {
      e.focus += 1;
      toEnemy = Math.floor(toEnemy*0.35);
      lines.push('상대가 자세를 낮춰 점수를 지켰어요.');
    } else {
      e.focus += 3;
      lines.push('상대가 숨을 고르고 집중력을 채웠어요.');
    }

    if (defended) toPet = Math.max(0, Math.round(toPet*guardReduction));
    p.hp = Math.max(0,p.hp-toPet); e.hp = Math.max(0,e.hp-toEnemy);
    p.focus = whole(p.focus,0,p.maxFocus); e.focus = whole(e.focus,0,e.maxFocus);
    match.last = { action:id, tell, toPet, toEnemy, lines:lines.slice() };

    if (p.hp===0 || e.hp===0 || match.turn>=LIMIT) {
      const myRatio = p.hp / p.maxHp, theirRatio = e.hp / e.maxHp;
      match.done = true;
      match.winner = myRatio===theirRatio ? 'draw' : myRatio>theirRatio ? 'pet' : 'enemy';
      lines.push(match.winner==='pet' ? '연습 대련에서 먼저 별을 받았어요! 서로 인사해요.' : match.winner==='enemy' ? '이번 별은 상대가 받았어요. 끝까지 함께 연습했어요!' : '함께 별을 받았어요! 재미있는 연습이었어요.');
      match.last.lines = lines.slice();
    } else {
      match.turn += 1;
      match.tell = chooseTell(match, tell);
    }
    return {match,lines,done:match.done,winner:match.winner};
  }

  root.PIKA_ARENA = { create, actions, step, affinity, types:TYPES, ROUND_LIMIT:LIMIT };
})(typeof window === 'undefined' ? globalThis : window);
