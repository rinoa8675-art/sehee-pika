(() => {
  'use strict';
  // Catalogue is self-contained: no remote sprite, map or audio downloads.
  const rows = [
    ['pichu','피츄','electric','⚡','mouse','#ffe888','#633745',1],
    ['pikachu','피카츄','electric','⚡','mouse','#ffda52','#f06e61',2],
    ['raichu','라이츄','electric','⚡','mouse','#f8a64f','#fff0a8',3],
    ['eevee','이브이','normal','🍂','fox','#c58f5d','#f9dfb9',2],
    ['rattata','꼬렛','normal','🐾','mouse','#a897d7','#eedcdd',1],
    ['pidgey','구구','normal','🪶','bird','#c59364','#fae3b5',1],
    ['spearow','깨비참','normal','🪶','bird','#bb7955','#e36f51',1],
    ['meowth','나옹','normal','🪙','cat','#fbe3a9','#dab359',2],
    ['jigglypuff','푸린','normal','🎵','puff','#f3aeca','#dc72ac',2],
    ['chansey','럭키','normal','🥚','puff','#f3a6b2','#fff5dc',3],
    ['snorlax','잠만보','normal','💤','bear','#497d8e','#f1e1ac',3],
    ['ditto','메타몽','normal','💜','blob','#c698d9','#e7bbef',3],
    ['bulbasaur','이상해씨','grass','🌱','sprout','#82cfa3','#407c59',1],
    ['ivysaur','이상해풀','grass','🌺','sprout','#69b7ab','#e1849a',2],
    ['venusaur','이상해꽃','grass','🌺','sprout','#4b9e88','#e18479',3],
    ['oddish','뚜벅쵸','grass','🌿','plant','#7087c8','#75ae61',1],
    ['gloom','냄새꼬','grass','🪷','plant','#7795c4','#d97952',2],
    ['bellsprout','모다피','grass','🍃','plant','#e8b967','#8ca358',1],
    ['exeggcute','아라리','grass','🥚','eggs','#e8a6b4','#f9d8dd',2],
    ['caterpie','캐터피','grass','🐛','worm','#a7cf6f','#fb9a79',1],
    ['butterfree','버터플','grass','🦋','wings','#8e83b7','#f8edf4',2],
    ['paras','파라스','grass','🍄','shell','#e7a960','#e3705e',2],
    ['charmander','파이리','fire','🔥','flame','#f5a359','#fff0a1',1],
    ['charmeleon','리자드','fire','🔥','flame','#e77d69','#ffeaba',2],
    ['charizard','리자몽','fire','🔥','flame','#eea45d','#80b9bf',3],
    ['vulpix','식스테일','fire','🦊','fox','#eaa470','#975844',1],
    ['ninetales','나인테일','fire','🦊','fox','#f6df9f','#e9ac65',3],
    ['growlithe','가디','fire','🐕','fox','#efa666','#473943',1],
    ['ponyta','포니타','fire','🐴','pony','#fce3a4','#f08e51',2],
    ['flareon','부스터','fire','🔥','fox','#ed8658','#f8d6a0',2],
    ['squirtle','꼬부기','water','💧','shell','#8fcbd7','#ae8059',1],
    ['wartortle','어니부기','water','💧','shell','#82a9d9','#f4efd4',2],
    ['blastoise','거북왕','water','💧','shell','#619bc5','#745f64',3],
    ['psyduck','고라파덕','water','🦆','bird','#f7d36a','#f9e9b1',1],
    ['poliwag','발챙이','water','🌀','puff','#7eaed1','#fff6da',1],
    ['slowpoke','야돈','water','🫧','bear','#eea7b7','#edd4b8',2],
    ['krabby','크랩','water','🦀','shell','#ec9674','#ffe3b6',1],
    ['magikarp','잉어킹','water','🐟','fish','#eb9a6e','#ffe4a9',1],
    ['lapras','라프라스','water','🐚','shell','#82b8dc','#b0a4ad',3],
    ['vaporeon','샤미드','water','💧','fox','#83c5dc','#f4e5ad',2],
    ['sandshrew','모래두지','rock','🪨','bear','#e7c480','#f7e4b6',1],
    ['geodude','꼬마돌','rock','🪨','stone','#aba7a0','#d4c4aa',1],
    ['onix','롱스톤','rock','⛰️','worm','#a39fa5','#dfd7b7',2],
    ['diglett','디그다','rock','⛰️','blob','#ad8065','#eb9d9a',1],
    ['cubone','탕구리','rock','🦴','bear','#c4a471','#ece3d5',2],
    ['rhyhorn','뿔카노','rock','🪨','stone','#9fa3af','#d1d0d4',2],
    ['clefairy','삐삐','psychic','⭐','puff','#efa9c3','#c18eae',2],
    ['abra','캐이시','psychic','🔮','fox','#edc678','#a98a83',2],
    ['drowzee','슬리프','psychic','💤','bear','#e3be71','#9a766b',2],
    ['mrmime','마임맨','psychic','🎭','puff','#eab4b4','#fff2da',3],
    ['dratini','미뇽','psychic','✨','worm','#8eb2dd','#f3eceb',3],
    ['gastly','고오스','ghost','👻','ghost','#726c9a','#bd97d0',1],
    ['haunter','고우스트','ghost','👻','ghost','#9177b4','#e0bcd4',2],
    ['gengar','팬텀','ghost','👻','ghost','#8773ae','#eb949f',3],
    ['magnemite','코일','electric','🧲','stone','#acbdca','#6f839a',2],
    ['voltorb','찌리리공','electric','⚡','puff','#e68178','#fff8e8',2],
    ['jolteon','쥬피썬더','electric','⚡','fox','#efd16d','#fff3cf',2]
  ];
  const species = Object.fromEntries(rows.map(([id,name,type,icon,form,color,accent,rarity]) => [id,Object.freeze({id,name,type,icon,form,color,accent,rarity})]));
  const regions = [
    {id:'meadow',name:'햇살 평원',icon:'🌼',desc:'언덕, 냇물, 풍차가 이어지는 첫 모험의 들판. 구석마다 서로 다른 친구가 숨어 있어요.',level:1, spots:[
      ['민들레 언덕','pichu pikachu pidgey oddish',16,29],['풍차 마당','rattata meowth pidgey',47,24],['토끼풀 광장','eevee jigglypuff caterpie',74,30],['따뜻한 돌담','spearow sandshrew voltorb',24,68],['풀이 긴 오솔길','caterpie oddish rattata butterfree',52,70],['무지개 정자','chansey snorlax eevee',81,66]
    ]},
    {id:'forest',name:'초록 숨결 숲',icon:'🌲',desc:'큰 나무와 숨은 버섯터 사이를 거닐고, 덩굴 너머의 비밀 정원까지 탐험해요.',level:1, spots:[
      ['도토리 길','bulbasaur caterpie pidgey',14,35],['버섯 정류장','paras oddish gloom',36,62],['고목 다리','ivysaur bellsprout paras',53,29],['나비 숲','butterfree caterpie venusaur',72,39],['둥지 언덕','spearow pidgey exeggcute',82,70],['비밀 덩굴정원','venusaur bulbasaur ivysaur exeggcute',54,77]
    ]},
    {id:'coast',name:'별조개 해안',icon:'🌊',desc:'파도 소리를 따라 웅덩이와 섬을 건너며, 등대 아래의 바다 친구를 만나요.',level:2, spots:[
      ['유리조개 포구','squirtle krabby magikarp',13,34],['파도 웅덩이','poliwag psyduck krabby',29,69],['하얀 등대','wartortle vaporeon psyduck',52,28],['노을 모래섬','slowpoke squirtle magikarp',71,58],['푸른 협곡','blastoise wartortle krabby',83,28],['조개껍질 만','lapras vaporeon slowpoke',85,76]
    ]},
    {id:'caldera',name:'노을불 화산',icon:'🔥',desc:'따뜻한 잿빛 지대와 용암 지대를 가로질러 불꽃 친구들의 쉼터를 찾아요.',level:3, spots:[
      ['따뜻한 재길','charmander vulpix growlithe',16,62],['붉은 온천','vulpix ponyta flareon',35,38],['그을린 고개','charmeleon growlithe geodude',51,26],['불꽃 동굴','charizard charmeleon ninetales',74,32],['빛나는 잿돌','onix geodude charmander',52,73],['말발굽 평야','ponyta flareon ninetales',82,69]
    ]},
    {id:'canyon',name:'수정 협곡',icon:'💎',desc:'모래 다리, 수정 동굴, 번개가 머무는 바위봉우리까지 이어져요.',level:3, spots:[
      ['바람 모래다리','sandshrew diglett cubone',15,28],['돌무더기 샛길','geodude rhyhorn sandshrew',31,65],['수정 미로','onix geodude magnemite',53,31],['번개 바위','voltorb jolteon raichu',75,27],['뿔빛 전망대','rhyhorn cubone onix',80,68],['숨은 금속 샘','magnemite voltorb ditto',50,76]
    ]},
    {id:'night',name:'달그림자 언덕',icon:'🌙',desc:'달빛이 비치는 유령 정원. 장난꾸러기와 꿈꾸는 친구가 달빛 길을 함께 써요.',level:4, spots:[
      ['반딧불 계단','gastly clefairy abra',16,59],['속삭임 꽃길','gastly haunter drowzee',33,36],['달빛 전망대','clefairy dratini abra',56,27],['휘어진 나무','haunter gengar gastly',77,34],['꿈 안개 저택','drowzee mrmime gengar',79,71],['새벽 돌정원','dratini ditto mrmime',50,73]
    ]},
    {id:'haven',name:'무지개 별정원',icon:'✨',desc:'모험 끝에 만나는 정원. 숲, 바다, 노을 골짜기 친구들이 함께 놀아요.',level:5, spots:[
      ['은방울꽃 다리','chansey clefairy jigglypuff',15,33],['여우 쉼터','eevee flareon jolteon vaporeon',37,65],['금빛 번개숲','pikachu raichu jolteon pichu',52,28],['무지개 물레방아','lapras dratini wartortle',75,33],['동그란 낮잠터','snorlax slowpoke ditto',79,69],['별이 떨어지는 연못','charizard blastoise venusaur',53,75]
    ]}
  ].map(r => Object.freeze({...r, spots:r.spots.map(([name,pool,x,y],i)=>Object.freeze({id:r.id+'-'+(i+1),name,pool:pool.split(' '),x,y}))}));
  let artSerial = 0;
  function art(id, opts={}) {
    const s = species[id] || species.pikachu;
    const {form,color,accent}=s;
    const uid='petPaint'+(++artSerial);
    const fill='url(#'+uid+')';
    const edge='#493742', glass='#fff9ed';
    const attr=' stroke="'+edge+'" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round"';
    const ellipse=(x,y,rx,ry,c,a='')=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+c+'"'+a+'/>';
    const p=(d,c,a=attr)=>'<path d="'+d+'" fill="'+c+'"'+a+'/>';
    const dot=(x,y,r,c,a='')=>ellipse(x,y,r,r,c,a);
    const e=opts.expr || '';
    const rest=/sleep|nap|rest|졸|잠/.test(e);
    const joy=/joy|happy|hop|play|smile|다정|좋아/.test(e);
    const eyes=(y=78, apart=13) => [75-apart,75+apart].map((x,i)=>rest||joy
      ? p('M'+(x-5)+' '+y+'q5 '+(rest?6:-7)+' 10 0','none',attr)
      : ellipse(x,y,4.8,6,edge)+dot(x-1.4,y-2.5,1.65,glass)).join('');
    const smile=(y=91)=>joy?p('M67 '+y+'q8 17 16 0Z','#a54f59')+ellipse(75,y+7,4,1.8,'#ea919b'):
      rest?dot(75,y+1,2.75,edge):p('M68 '+y+'q3 4 7 0q4 4 7 0','none',attr);
    const paw=(x,y,c=fill)=>ellipse(x,y,11,6,c,attr);
    const commonBody=(y=91)=>ellipse(75,y,37,29,fill,attr)+ellipse(75,y+7,25,17,accent,' opacity=".25"')+paw(51,y+21)+paw(99,y+21);
    const ear=(x,side,ht=44,c=fill)=>'<g transform="translate('+x+' 59) scale('+side+' 1)">'+
      p('M-8 0Q-22 -25 -12 -'+ht+'Q5 -'+(ht+2)+' 12 -11Q13 2 -8 0Z',c)+
      p('M-11 -6Q-13 -28 -10 -'+(ht-11)+'Q-4 -'+(ht-4)+' 4 -10Z',accent,' opacity=".67"')+'</g>';
    let body='';
    if(form==='mouse' && id!=='rattata'){
      const baby=id==='pichu', big=id==='raichu';
      const tall=baby?27:47;
      const longEar=(x,flip)=>'<g transform="translate('+x+' 62) scale('+flip+' 1)">'+
        p(baby?'M-11 0Q-34 -8 -24 -31Q-15 -48 3 -37Q19 -29 9 -3Z':'M-8 2Q-21 -24 -13 -'+tall+'Q-2 -'+(tall+2)+' 10 -13Q13 -1 4 4Z',big?'#a95f43':fill)+
        p(baby?'M-23 -23Q-18 -44 0 -36Q9 -30 10 -21Q-5 -26 -23 -23Z':'M-17 -29Q-17 -43 -13 -49Q-5 -50 1 -36Q-6 -29 -17 -29Z',big?'#ecab62':edge,'')+'</g>';
      body='<g class="pet-tail">'+(big?p('M98 99Q145 93 139 53L149 66L135 64L141 47L128 55Q139 87 98 95Z','#9d6551')+p('M134 67L143 43L134 47L143 27L122 41L132 41L122 59Z','#f5ce62'):
        p(baby?'M103 96L113 78L117 87L128 71L123 99L104 106Z':'M104 94L120 82L114 71L130 59L121 49L148 34L149 60L132 72L137 82L108 106Z',baby?edge:'#f4c957'))+'</g>';
      body+=longEar(baby?41:49,1)+longEar(baby?109:101,-1)+ellipse(75,98,baby?27:36,baby?20:25,fill,attr)+paw(55,117)+paw(95,117);
      body+=ellipse(75,103,baby?17:22,12,big?'#f6e6c3':accent,' opacity=".3"');
      if(baby)body+=p('M48 89l11 8l8-5l9 7l9-7l9 4l9-9q-3-10-28-9q-24 0-27 11Z',edge);
      body+=p(baby?'M43 66Q45 47 71 45Q100 42 108 66Q117 93 94 99Q72 104 51 96Q34 87 43 66Z':
        'M43 62Q51 39 76 41Q101 38 110 64Q122 88 102 98Q78 109 50 98Q31 87 43 62Z',fill);
      body+=ellipse(64,50,14,4,glass,' opacity=".45"');
      body+=dot(48,85,7.6,accent)+dot(102,85,7.6,accent)+dot(47,82,2.6,glass,' opacity=".6"')+dot(101,82,2.6,glass,' opacity=".6"');
      body+=eyes(73)+p('M72 81Q75 79 78 81Q75 85 72 81Z',edge,'')+smile(88);
      body+=ellipse(50,103,6.5,10,fill,attr+' transform="rotate(20 50 103)"')+ellipse(100,103,6.5,10,fill,attr+' transform="rotate(-20 100 103)"');
    } else if(form==='fox'||form==='cat'||form==='mouse'){
      const tails=id==='ninetales'?5:id==='vulpix'?3:1;
      for(let i=0;i<tails;i++){
        const x=106+i*4,y=86-i*10;
        body+=p('M95 99Q'+(x+36)+' '+(y-16)+' '+(x+29)+' '+(y-39)+'Q'+(x-8)+' '+(y-35)+' '+(x-8)+' 104Z',fill);
      }
      body+=ear(52,1,form==='fox'?45:29)+ear(98,-1,form==='fox'?45:29)+commonBody(94)+p('M43 80Q46 45 75 47Q103 45 110 78Q106 102 75 103Q46 101 43 80Z',fill)+
      (['eevee','flareon','jolteon','vaporeon'].includes(id)?p('M49 88q26 16 52 0l-2 14l-8-1l-5 9l-11-4l-10 3l-5-7l-7 1Z',accent):'')+
      (id==='meowth'?ellipse(75,57,5,10,accent,attr):id==='vulpix'?p('M57 53q4-20 18-6q9-15 19 0q-2 9-13 12q-15 7-24-6Z',accent):'')+eyes(76)+smile(86);
    } else if(form==='bird'){
      body+=p('M53 103Q23 94 32 66Q38 90 56 92M94 100Q123 97 120 72Q109 90 92 93',accent)+commonBody(91)+
      p('M44 72Q43 43 72 44Q82 33 96 41L87 46Q108 47 108 73Q109 94 75 97Q44 95 44 72Z',fill)+
      eyes(70)+p(id==='psyduck'?'M55 79Q75 73 95 79Q98 94 75 94Q53 94 55 79Z':'M65 80L75 76L86 80L75 91Z',accent)+paw(57,114,accent)+paw(93,114,accent);
    } else if(form==='sprout'||form==='plant'){
      body+=form==='sprout'?p('M59 75Q36 49 54 34Q64 22 76 29Q94 13 108 41Q121 65 98 80Z',accent):'';
      if(form==='plant'||id!=='bulbasaur'){
        body+=p('M75 63Q46 55 46 24Q72 25 79 51Q86 17 111 21Q110 50 80 61Z','#81ad6f');
        if(['ivysaur','venusaur','gloom'].includes(id)){for(const [x,y] of [[55,28],[75,17],[95,29],[74,36]]) body+=ellipse(x,y,14,9,accent,attr);body+=dot(76,29,7,'#f5d58f',attr);}
      }
      body+=commonBody(form==='plant'?91:96)+ellipse(73,form==='plant'?83:77,form==='plant'?29:36,24,fill,attr)+
      (form==='sprout'?dot(46,94,4,'#397f6f')+dot(103,92,4,'#397f6f'):'')+eyes(form==='plant'?78:72)+smile(form==='plant'?90:83);
    } else if(form==='flame'||form==='pony'){
      body+=p('M96 110Q125 114 135 76Q140 56 130 46Q130 63 120 65Q125 44 113 40Q115 59 106 73Q102 88 117 94Q112 104 96 103Z','#ed915f')+
      p('M116 72Q121 75 127 59Q133 76 121 87Q111 88 116 72Z','#f8ce71');
      if(id==='charizard')body+=p('M49 98L22 73L23 38Q55 37 61 67L86 68Q98 40 125 37L129 75L102 101Z',accent);
      body+=commonBody(96)+p('M44 66Q51 42 74 42Q96 39 111 55Q123 69 109 84Q97 97 72 97Q45 93 44 66Z',fill)+eyes(68)+smile(80);
      if(form==='pony')body+=p('M47 65Q36 29 58 22Q71 18 82 44Q59 33 47 65Z',accent);
    } else if(form==='shell'){
      body+=ellipse(75,91,42,28,accent,attr);
      body+=p('M38 90q37-34 74 0M42 102q34-28 68 0M63 67q-4 20 0 40m24-40q4 20 0 40','none',' stroke="'+edge+'" stroke-width="1.6" opacity=".47"');
      body+=paw(49,113)+paw(101,113);
      if(id==='krabby')body+=p('M37 92Q9 85 21 63L31 75L37 63Q57 75 37 92M113 92Q141 85 129 63L119 75L113 63Q93 75 113 92',fill);
      if(id==='blastoise')body+=p('M49 75L39 42L48 39L61 72M101 75L111 42L102 39L89 72','#b1bdc7');
      if(id==='lapras')body+=p('M51 101Q52 64 56 48Q64 32 80 39Q85 42 90 52L110 60Q117 75 88 84L91 104Z',fill);
      else body+=ellipse(76,66,30,23,fill,attr);
      body+=eyes(id==='lapras'?59:64)+smile(id==='lapras'?71:75);
      if(id==='wartortle')body+=p('M48 58Q25 53 35 31Q54 37 56 51M103 58Q125 53 115 31Q96 37 94 51',accent);
      if(id==='paras')body+=ellipse(43,55,17,8,accent,attr)+ellipse(105,56,17,8,accent,attr)+dot(42,54,3,glass)+dot(106,55,3,glass);
    } else if(form==='wings'){
      for(const side of [-1,1]) body+='<g transform="translate(75 0) scale('+side+' 1)">'+
        p('M1 79Q20 31 53 29Q66 32 62 60Q60 82 22 88Q69 82 62 106Q52 128 12 108Z',accent)+p('M6 88Q49 48 56 40M7 86Q46 71 62 61M5 95Q43 108 58 96','none',attr)+'</g>';
      body+=ellipse(75,88,14,26,fill,attr)+ellipse(75,67,19,16,fill,attr)+eyes(67,8)+smile(78);
    } else if(form==='worm'){
      for(let i=0;i<5;i++)body+=ellipse(31+17*i,104-3*i,13+i,9+i,fill,attr);
      body+=ellipse(98,65,25,28,fill,attr)+p('M88 41L98 20L105 43',accent);
      body+=p('M77 60Q64 40 69 40Q79 40 86 54M109 51Q129 33 130 37Q131 52 117 62',accent);
      body+=dot(90,65,4.8,edge)+dot(109,65,4.8,edge)+dot(88.5,63.5,1.65,glass)+dot(107.5,63.5,1.65,glass)+p('M91 79q9 7 17-1','none');
    } else if(form==='stone'){
      const rock='M32 87L35 58L51 44L86 41L109 54L120 88L103 108L59 115Z';
      body+=id==='magnemite'?p('M43 74L20 67L15 43L24 39L30 59L44 62M106 75L131 66L136 44L127 41L122 58L105 62',accent)+ellipse(75,78,34,33,fill,attr):p(rock,fill)+p('M36 59L56 73L88 63L109 54M88 63L93 94L105 108M38 91L60 94L59 113','none',' stroke="'+edge+'" stroke-width="1.8" opacity=".48"');
      if(id==='magnemite')body+=dot(75,75,15,glass,attr)+dot(75,75,5,edge);
      else body+=p('M39 78Q22 79 16 60Q6 58 10 69Q14 88 38 93M113 80Q126 78 135 63Q142 59 141 68Q136 90 114 95',fill)+eyes(77)+smile(91);
    } else if(form==='fish'){
      body+=p('M99 83L137 54L130 81L138 110L99 97Z',accent)+ellipse(71,84,42,25,fill,attr)+p('M54 64L66 38L83 49L93 68Z',accent)+p('M72 90L88 98L68 111Z',accent);
      body+=dot(52,78,7,glass,attr)+dot(52,78,3,edge)+ellipse(38,88,7,4,accent,attr)+p('M38 91Q22 99 14 93M39 96Q22 106 14 103','none');
    } else if(form==='ghost'){
      body+=p('M32 95Q19 76 32 62Q27 43 49 45Q53 27 71 38Q89 25 100 42Q126 42 124 64Q139 76 124 92Q117 112 99 107L87 120L72 112L58 121L45 108Z',fill);
      if(id==='gastly')body+=ellipse(75,78,35,33,'#5d576d',attr);
      else body+=p('M41 63L40 29L60 45M111 63L111 29L92 45',fill);
      body+=eyes(74)+p('M58 87Q74 94 93 86Q84 103 74 102Q64 100 58 87Z',glass)+p('M68 92v7m11-8v10m7-12v7','none',' stroke="'+edge+'" stroke-width="1.2"');
    } else {
      if(form==='eggs') for(const [x,y,r] of [[47,88,18],[60,58,18],[92,59,18],[104,89,19],[76,96,22]])body+=ellipse(x,y,r,r*1.22,fill,attr);
      if(form==='bear')body+=ear(46,1,24)+ear(104,-1,24);
      if(form==='puff'&&id!=='poliwag'&&id!=='voltorb')body+=ear(45,1,22)+ear(105,-1,22);
      body+=form==='blob'?p('M26 106Q20 96 33 80Q29 51 54 59Q74 27 95 59Q118 54 120 80Q137 94 123 107Q89 126 26 106Z',fill):ellipse(75,83,form==='eggs'?24:39,form==='eggs'?24:35,fill,attr)+paw(48,114)+paw(101,114);
      if(id==='voltorb')body+=p('M37 82Q74 94 113 82Q110 114 75 118Q41 115 37 82Z',accent);
      if(id==='snorlax')body+=ellipse(75,94,28,22,accent)+eyes(69,14);
      else body+=eyes(75);
      if(id==='chansey')body+=ellipse(75,99,13,10,accent,attr);
      if(id==='poliwag')body+=dot(75,94,14,accent)+p('M82 97Q66 105 65 93Q66 83 76 86Q83 89 80 94Q75 98 72 94','none',attr);
      else body+=smile(88);
      if(id==='jigglypuff'||id==='clefairy')body+=p('M66 51Q68 34 87 46Q97 55 83 61Q76 62 76 56','none',attr);
      if(id==='diglett')body+=ellipse(75,84,9,4,accent);
    }
    const marks=opts.wear && opts.wear!=='none'?'<g class="pet-wear">'+p('M94 60L105 52L109 62L113 49L122 58L115 71L106 71Z','#eda7af')+'</g>':'';
    return '<svg class="pika-creature" viewBox="0 0 150 136" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="'+s.name+'"><defs><radialGradient id="'+uid+'" cx=".34" cy=".22" r=".94"><stop offset="0" stop-color="#fff7df"/><stop offset=".35" stop-color="'+color+'"/><stop offset="1" stop-color="'+color+'" stop-opacity=".89"/></radialGradient></defs>'+ellipse(75,124,40,7,'#473940',' opacity=".14"')+'<g class="pet-drawing">'+body+marks+'</g></svg>';
  }
  const palettes = {
    meadow:['#7cbcd7','#eaf2bd','#8db69a','#aec772','#5c805b','#f2d5a0'],
    forest:['#83b6b9','#d8e8ba','#71a088','#a4be83','#50795d','#debb8d'],
    coast:['#6fabc9','#e2f8f1','#91b3b6','#bee1d7','#578fa3','#efd4a0'],
    caldera:['#835b84','#f8c5ac','#b17b84','#b49998','#77586b','#ebaf82'],
    canyon:['#8e9fc8','#e3ebfa','#b5afc7','#c4b3ae','#8e8096','#eed1b5'],
    night:['#4f5b8b','#aeb6de','#8188ad','#8699a2','#526987','#cdbed4'],
    haven:['#a7a4cd','#f9e6e3','#aaafc5','#c0c982','#72916c','#f1daa8']
  };
  let sceneSerial=0;
  function landscape(regionId) {
    const region=regions.find(r=>r.id===regionId)||regions[0];
    const [sky,light,far,lawn,shade,path]=palettes[region.id];
    const prefix='scene'+(++sceneSerial);
    const g=(name)=>'url(#'+prefix+name+')';
    const ob=(x,y,k,s)=>'<g transform="translate('+x+' '+y+') scale('+k+')">'+s+'</g>';
    const shadow='<ellipse cx="9" cy="2" rx="44" ry="13" fill="#2d2b53" opacity=".19"/>';
    const tree=shadow+'<path d="M-7-62h14l4 63H-12Z" fill="#8a5d52"/><path d="M-43-53Q-65-87-38-118Q-35-151 0-149Q34-157 47-124Q77-110 63-84Q66-56 35-55Q4-33-43-53Z" fill="'+g('leaf')+'"/><path d="M-27-103Q-20-132 8-134Q23-131 37-113Q7-120-27-103Z" fill="#fffdea" opacity=".26"/>';
    const stone=shadow+'<path d="M-45 0L-38-37L-8-57L23-48L40-14L29 4Z" fill="'+g('rock')+'"/><path d="M-38-37L-8-57L23-48L10-23L-21-19Z" fill="#fcf0e4" opacity=".48"/><path d="M10-23L23-48L40-14L29 4L6 0Z" fill="#423855" opacity=".17"/>';
    const shard=shadow+'<path d="M-23-1L-14-63L4-96L28-61L34-11L10 4Z" fill="'+g('crystal')+'"/><path d="M-14-63L4-96L8-58L10 4L-23-1Z" fill="#e1f9fe" opacity=".55"/><path d="M8-58L28-61L34-11L10 4Z" fill="#5e6c9b" opacity=".44"/><path d="M-14-63L8-58L28-61L4-96Z" fill="#f9f7ff" opacity=".47"/>';
    const flower='<ellipse cx="2" cy="1" rx="15" ry="5" fill="#3e6a5f" opacity=".23"/><path d="M0 0q-3-12-9-19q8 0 11 7q5-12 11-12q-2 16-8 24" fill="#558d70"/><path d="M0-16q-15-11-5-17q5-1 8 4q6-6 10-2q6 8-9 17Z" fill="#f5b3b5"/><circle cx="4" cy="-23" r="3.5" fill="#ffefad"/>';
    const cottage=shadow+'<path d="M-42-49H41V0H-42Z" fill="#ffe2ac"/><path d="M-51-48L-7-93Q-1-97 7-91L50-49Z" fill="'+g('roof')+'"/><path d="M29-49L51-49L41 0H18Z" fill="#735262" opacity=".15"/><path d="M-9 0V-22a9 9 0 0 1 18 0V0" fill="#a87963"/><path d="M-32-36h13v13h-13Zm58 0h9v10h-9Z" fill="#8fc1c4"/>';
    const fir=shadow+'<path d="M-5-35H7L10 2H-11Z" fill="#83635f"/><path d="M0-162L-29-111H-18L-46-69H-29L-56-32H55L26-74H38L14-111H28Z" fill="'+g('leaf')+'"/><path d="M0-160L-56-32H0Z" fill="#eaf5cb" opacity=".18"/>';
    const surf=shadow+'<path d="M-40-13q10-24 29-17q9-23 23-4q28-1 33 23q-39 15-85-2Z" fill="'+g('rock')+'"/><path d="M-58 8q30-6 63 0t53 3M-48 18q33-5 52 0t45 1" stroke="#fffef3" fill="none" stroke-width="2" opacity=".62"/>';
    const flame='<ellipse rx="41" ry="11" fill="#f4ae7d" opacity=".36"/><path d="M-28 0Q-43-26-18-48Q-23-37-6-33Q-10-58 8-79Q5-48 22-37Q45-18 28 0Z" fill="'+g('roof')+'"/><path d="M-14-1Q-20-20-5-31Q-3-44 7-48Q8-31 16-23Q26-11 13 0Z" fill="#ffdb98"/>';
    const defs='<defs><linearGradient id="'+prefix+'sky" x2="0" y2="1"><stop stop-color="'+sky+'"/><stop offset="1" stop-color="'+light+'"/></linearGradient>'+
      '<linearGradient id="'+prefix+'field" x2=".2" y2="1"><stop stop-color="'+lawn+'"/><stop offset="1" stop-color="'+shade+'"/></linearGradient>'+
      '<radialGradient id="'+prefix+'leaf" cx=".29" cy=".22" r=".82"><stop stop-color="#c1d7a8"/><stop offset=".57" stop-color="'+far+'"/><stop offset="1" stop-color="'+shade+'"/></radialGradient>'+
      '<linearGradient id="'+prefix+'rock" x2=".7" y2="1"><stop stop-color="#e1d3c0"/><stop offset="1" stop-color="#968695"/></linearGradient>'+
      '<linearGradient id="'+prefix+'roof" x2=".8" y2="1"><stop stop-color="#fac395"/><stop offset=".55" stop-color="#d18472"/><stop offset="1" stop-color="#a86d7a"/></linearGradient>'+
      '<linearGradient id="'+prefix+'crystal" x2=".9" y2="1"><stop stop-color="#c5ddf1"/><stop offset=".62" stop-color="#aeb5e2"/><stop offset="1" stop-color="#8c8dbc"/></linearGradient></defs>';
    const mist='<path d="M24 132Q73 77 137 109Q205 54 263 120Q304 111 327 139ZM622 98Q675 55 727 84Q760 40 807 89Q851 74 892 103Z" fill="#fff9ee" opacity=".46"/>';
    let back='<rect width="1000" height="620" fill="'+g('sky')+'"/>'+
      (region.id==='night'?'<circle cx="731" cy="117" r="45" fill="#fbefd6"/><circle cx="754" cy="104" r="38" fill="'+sky+'"/><g fill="#fff8de" opacity=".74"><circle cx="179" cy="67" r="3"/><circle cx="244" cy="96" r="4"/><circle cx="891" cy="89" r="3"/><circle cx="500" cy="68" r="3"/><circle cx="614" cy="158" r="2"/></g>':'<circle cx="749" cy="121" r="52" fill="#fff8d9" opacity=".8"/>'+mist)+
      '<path d="M0 310Q119 171 253 231Q407 139 549 254Q640 174 721 220Q851 172 1000 288V620H0Z" fill="'+far+'"/>'+
      '<path d="M0 346Q149 219 292 308Q441 228 604 327Q788 208 1000 333V620H0Z" fill="'+g('field')+'"/>'+
      '<path d="M340 620Q409 471 657 360Q887 272 914 291Q894 286 730 372Q565 459 603 620Z" fill="'+path+'" opacity=".83"/><path d="M390 620Q467 473 682 369Q827 295 905 292" stroke="#ffefd9" stroke-width="4" stroke-dasharray="12 31" opacity=".65" fill="none"/>';
    let front='';
    switch(region.id){
      case 'forest':
        front=[[40,472,1.8],[160,374,.92],[216,307,.72],[318,286,.51],[831,324,.72],[898,412,1.2],[978,462,1.65]].map(a=>ob(...a,fir)).join('')+ob(704,465,1,stone)+ob(218,534,1.5,flower)+ob(746,527,1.3,flower);break;
      case 'coast':
        back+='<path d="M0 387Q221 478 442 421Q711 340 1000 420V620H0Z" fill="#74b6bd"/><path d="M0 428Q210 489 469 427Q695 378 1000 446M0 478Q210 539 469 467Q695 417 1000 486M0 533Q210 589 469 519Q695 462 1000 533" fill="none" stroke="#f3fbef" stroke-width="5" opacity=".55"/><path d="M0 551Q232 489 449 556T1000 548L1000 620H0Z" fill="'+path+'"/>';
        front=ob(174,472,1.1,surf)+ob(761,521,1.3,surf)+ob(948,572,1.5,surf)+ob(774,362,.8,cottage)+ob(27,581,1.5,flower);break;
      case 'caldera':
        back+='<path d="M62 343L220 137L278 144L402 327L516 354L327 375Z" fill="#8d6b82"/><path d="M220 137L233 156L257 151L300 220L285 255L318 374L238 373L254 235L233 199Z" fill="#e8a082" opacity=".85"/>';
        front=ob(191,474,1.4,stone)+ob(800,420,1.15,flame)+ob(922,516,1.7,stone)+ob(642,552,1,flame)+ob(71,558,1.1,flame);break;
      case 'canyon':
        back+='<path d="M0 286L189 152L246 162L327 231L377 288L1000 313V364L0 358Z" fill="#9f91a6" opacity=".71"/>';
        front=[[61,477,1.55],[175,344,.8],[354,485,.9],[771,387,1.1],[855,517,1.55],[962,461,1.8]].map(a=>ob(...a,shard)).join('')+ob(134,535,1.3,stone);break;
      case 'night':
        front=ob(57,444,1.6,fir)+ob(191,371,.9,tree)+ob(836,311,.8,cottage)+ob(945,462,1.5,fir)+ob(716,489,.85,shard)+'<g fill="#f9f2c4" opacity=".77"><circle cx="142" cy="385" r="4"/><circle cx="253" cy="457" r="4"/><circle cx="391" cy="347" r="3"/><circle cx="775" cy="423" r="5"/><circle cx="839" cy="526" r="3"/></g>';break;
      case 'haven':
        front='<path d="M353 316q100-189 257 0" stroke="#e9acaa" stroke-width="9" opacity=".65" fill="none"/><path d="M368 316q91-168 227 0" stroke="#fae6ad" stroke-width="7" opacity=".75" fill="none"/><path d="M382 316q84-149 201 0" stroke="#c3e1d0" stroke-width="6" opacity=".8" fill="none"/>'+ob(213,446,1.2,cottage)+ob(833,450,1.35,tree)+ob(798,539,1.55,flower)+ob(278,542,1.1,flower)+ob(104,536,1.4,flower);break;
      default:
        front=ob(93,433,1.43,tree)+ob(210,394,1.02,tree)+ob(788,390,1.13,cottage)+ob(922,465,1.36,tree)+ob(52,543,1.4,flower)+ob(169,525,1.2,flower)+ob(828,538,1.55,flower)+ob(960,554,1.3,flower);
    }
    return '<svg class="pika-landscape" viewBox="0 0 1000 620" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+defs+back+front+'</svg>';
  }
  window.PIKA_WORLD=Object.freeze({species:Object.freeze(species),regions:Object.freeze(regions),art,landscape});
})();
