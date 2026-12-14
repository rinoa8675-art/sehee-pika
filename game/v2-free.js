/* Dependency-free WebGL playfield. The room uses standing geometry, orbit camera, and touch controls. */
(() => {
  const clamp=(n,a,b)=>Math.max(a,Math.min(b,n)), V=(x,y,z)=>[x,y,z], sub=(a,b)=>a.map((x,i)=>x-b[i]),
    cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
    dot=(a,b)=>a.reduce((t,x,i)=>t+x*b[i],0),
    norm=a=>{const d=Math.hypot(...a)||1;return a.map(x=>x/d);};
  const PALETTES={
    meadow:['#aedfff','#98c75e','#d4b987','#52875a','#43856d','#f2cb8d'],
    forest:['#a4dfd4','#79a55e','#a18966','#396d53','#365f64','#c99b67'],
    coast:['#b2dfff','#e7c88e','#f2dbad','#589779','#5daabb','#fff1c1'],
    volcano:['#e8aeaa','#9c645a','#d19870','#7c4f58','#6b5261','#ffcc87'],
    crystal:['#c9baff','#9496d2','#c2bdf2','#6b76ad','#7668ac','#caf2f0'],
    moon:['#8b9eda','#7682ac','#b1a5c0','#635f96','#515983','#d8c3ff'],
    rainbow:['#ecd2fa','#afd195','#eed4ae','#7a9ea3','#8a79b1','#fff0af']
  };
  const keys=['meadow','forest','coast','volcano','crystal','moon','rainbow'];
  const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
  const mix=(a,b,t)=>a.map((n,i)=>n*(1-t)+b[i]*t);
  const LIGHT=norm([-0.65,0.9,0.4]);
  function mesh(){
    const data=[];
    const tri=(a,b,c,color,lit=true)=>{
      const n=norm(cross(sub(b,a),sub(c,a)));
      const shade=lit?.62+Math.max(0,dot(n,LIGHT))*.38:1;
      const col=color.map(x=>x*shade);
      for(const v of [a,b,c])data.push(...v,...col);
    };
    const quad=(a,b,c,d,col,lit)=>{tri(a,b,c,col,lit);tri(a,c,d,col,lit);};
    function box(x,y,z,w,h,d,col){
      const a=V(x-w/2,y,z-d/2),b=V(x+w/2,y,z-d/2),c=V(x+w/2,y,z+d/2),e=V(x-w/2,y,z+d/2);
      const t=v=>V(v[0],v[1]+h,v[2]),a1=t(a),b1=t(b),c1=t(c),e1=t(e);
      quad(a1,e1,c1,b1,col);quad(b,a,a1,b1,col);quad(c,b,b1,c1,col);quad(e,c,c1,e1,col);quad(a,e,e1,a1,col);quad(a,b,c,e,col);
    }
    function ell(x,y,z,rx,ry,rz,n,m,col){
      const p=(theta,phi)=>V(x+Math.sin(phi)*Math.cos(theta)*rx,y+Math.cos(phi)*ry,z+Math.sin(phi)*Math.sin(theta)*rz);
      for(let j=0;j<m;j++)for(let i=0;i<n;i++){
        const a=i/n*2*Math.PI,b=(i+1)/n*2*Math.PI,f=j/m*Math.PI,g=(j+1)/m*Math.PI;
        quad(p(a,f),p(b,f),p(b,g),p(a,g),col);
      }
    }
    function peak(x,y,z,w,h,d,col){
      const a=V(x-w/2,y,z-d/2),b=V(x+w/2,y,z-d/2),c=V(x+w/2,y,z+d/2),e=V(x-w/2,y,z+d/2),t=V(x,y+h,z);
      tri(b,a,t,col);tri(c,b,t,col);tri(e,c,t,col);tri(a,e,t,col);
    }
    return {data,tri,quad,box,ell,peak};
  }
  function perspective(fov,a,n,f){
    const k=1/Math.tan(fov/2);
    return [k/a,0,0,0,0,k,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0];
  }
  function look(eye,at){
    const z=norm(sub(eye,at)),x=norm(cross([0,1,0],z)),y=cross(z,x);
    return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-dot(x,eye),-dot(y,eye),-dot(z,eye),1];
  }
  function init(canvas,opts){
    const gl=canvas.getContext('webgl',{alpha:false,antialias:true,powerPreference:'low-power'});
    if(!gl)return null;
    const pattern=opts.region.spots.map((s,i)=>({i,name:s.name,x:(s.x-50)*.75,z:(s.y-48)*.69}));
    const cs=(PALETTES[keys[opts.regionIndex]]||PALETTES.meadow).map(rgb);
    const ink=cs[4],leaf=cs[3],sand=cs[2],grass=cs[1],sky=cs[0],white=rgb('#fff4e5'),brown=rgb('#9e6548'),gold=cs[5];
    const prep=mesh(),blockers=[];
    let seed=777+(opts.regionIndex||0)*331;
    const rnd=()=>{seed=(Math.imul(1664525,seed)+1013904223)>>>0;return seed/4294967296;};
    const way=(x,z)=>prep.quad(V(x-2,.013,z-2),V(x-2,.013,z+2),V(x+2,.013,z+2),V(x+2,.013,z-2),sand,false);
    for(let x=-46;x<46;x+=4)for(let z=-46;z<46;z+=4){const v=mix(grass,white,rnd()*.12);prep.quad(V(x,0,z),V(x,0,z+4),V(x+4,0,z+4),V(x+4,0,z),v,false);}
    for(let j=-6;j<=6;j++)way(j*4,j*.85);
    for(let j=-7;j<=7;j++)way(j%2*.6,j*4);
    // Polygonal hills wrap a flat, walkable village.
    for(let i=0;i<13;i++){const a=i/13*Math.PI*2,r=37+rnd()*10;prep.ell(Math.cos(a)*r,-.6,Math.sin(a)*r,10+rnd()*5,3+rnd()*8,10+rnd()*5,8,4,mix(ink,grass,rnd()*.4));}
    function house(x,z){
      blockers.push({x,z,w:2.75,d:2.25});
      prep.box(x,0,z,5,3.5,4,mix(white,gold,.34));
      prep.peak(x,3.4,z,5.9,2.4,4.9,mix(brown,ink,.2));
      prep.box(x-.75,.03,z+2.03,1.15,2, .17,brown);
      prep.box(x+1.05,1.8,z+2.075,.8,.85,.1,mix(sky,white,.26));
    }
    if(opts.regionIndex===0||opts.regionIndex===1||opts.regionIndex===6){house(-9,-8);house(9,-13);house(14,7);}
    else if(opts.regionIndex===2){house(14,-12);prep.box(-16,0,-9,2.1,7,2.1,white);prep.peak(-16,7,-9,3.25,2,3.25,brown);}
    else for(let i=0;i<7;i++){const x=-21+i*6,z=-15+Math.sin(i)*8;prep.peak(x,0,z,2.7,3+rnd()*5,2.7,mix(gold,ink,rnd()*.5));}
    for(let j=0;j<44;j++){
      const x=(rnd()-.5)*72,z=(rnd()-.5)*68;
      if(Math.abs(x)<4||Math.abs(z)<4||pattern.some(p=>Math.hypot(p.x-x,p.z-z)<3.5))continue;
      const h=1.2+rnd()*2.1;
      prep.box(x,0,z,.43,h,.43,brown);
      prep.ell(x,h+.65,z,1.4,h*.69,1.34,7,4,mix(leaf,grass,rnd()*.4));
      if(j%4===0)prep.ell(x+.68,h+1,z+.54,.18,.18,.18,5,3,gold);
    }
    for(let i=0;i<60;i++){const x=(rnd()-.5)*62,z=(rnd()-.5)*64;if(Math.abs(x)<3||Math.abs(z)<3)continue;prep.box(x,0,z,.05,.19,.05,leaf);prep.ell(x,.24,z,.13,.075,.13,5,3,mix(gold,white,rnd()*.8));}
    const mark=mesh();
    const muted=rgb('#7c695f');
    pattern.forEach((p,i)=>{
      prep.ell(p.x,.018,p.z,1.35,.035,1.35,12,3,sand);
      prep.box(p.x,.05,p.z,.23,1.47,.23,muted);
      prep.box(p.x,1.35,p.z,.93,.37,.22,white);
      mark.peak(p.x,1.95,p.z,.71,.65,.71,gold);
      prep.ell(p.x-1.4,.12,p.z+1,.33,.16,.31,sand,6,3);
      if(i%2===0)prep.ell(p.x+1.6,.15,p.z+.43,.31,.24,.26,gold);
    });
    const avatar=mesh(), coat=rgb(opts.coat||'#ffcf59'), accent=rgb(opts.accent||'#f2b651'), dark=rgb('#493044');
    const form=opts.form||'mouse', low=['shell','sprout','fish','worm','blob','eggs','stone'].includes(form), fat=['bear','puff','ghost','blob','stone'].includes(form);
    const bodyY=low?.58:.63, headY=low?.97:1.28, w=fat?.67:low?.57:.52, front=.05+(low?.38:.42);
    const ve=(x,y,z,rx,ry,rz,col)=>avatar.ell(x,y,z,rx,ry,rz,10,6,col);
    ve(0,.02,0,.72,.035,.65,mix(grass,ink,.58));
    ve(0,bodyY,-.1,w,low?.4:.55,low?.59:.44,coat);
    ve(0,headY,.05,w+.035,low?.41:.49,low?.43:.48,coat);
    for(const i of [-1,1]){
      const fx=i*.22;
      ve(fx,headY+.07,front,.075,.095,.046,dark);
      ve(fx-.014,headY+.105,front+.038,.02,.027,.016,white);
      if(['mouse','fox','cat','bear','puff','pony','flame'].includes(form)) {
        if(['cat','fox','pony','flame'].includes(form))avatar.peak(i*.43,headY+.27,-.02,.38,.59,.32,accent);
        else if(form==='mouse'){
          const baby=opts.id==='pichu', adult=opts.id==='raichu';
          ve(i*(baby?.52:.42),headY+.52,-.04,baby?.23:.18,adult?.29:baby?.30:.41,.17,coat);
          ve(i*(baby?.54:.43),headY+(baby?.71:.79),-.025,baby?.17:.145,baby?.14:.20,.153,dark);
        } else ve(i*.46,headY+.39,-.02,.17,.19,.14,accent);
      }
      if(form!=='fish'&&form!=='ghost'&&form!=='blob'){
        ve(i*.29,.21,.28,.23,.20,.29,coat);
        if(low)ve(i*.37,.18,-.49,.21,.16,.25,coat);
      }
      if(form==='mouse')ve(i*.418,headY-.14,.367,.10,.095,.074,rgb('#f57973'));
      if(form==='bird'||form==='wings')ve(i*.52,.73,-.09,.42,.235,.31,accent);
      else if(!low&&form!=='ghost')ve(i*(w+.03),.65,.15,.16,.22,.17,coat);
    }
    if(form==='bird')ve(0,headY-.105,front+.07,.19,.10,.21,gold);
    else ve(0,headY-.13,front+.027,.074,.040,.024,dark);
    if(form==='mouse'){avatar.box(.36,.52,-.39,.18,.51,.16,coat);avatar.box(.52,.99,-.49,.29,.23,.19,coat);avatar.box(.69,1.2,-.54,.23,.48,.18,coat);}
    if(form==='shell')ve(0,.67,-.37,.59,.51,.55,accent);
    if(form==='sprout'||form==='plant'){ve(0,headY+.38,-.34,.33,.45,.32,accent);ve(-.23,headY+.32,-.29,.31,.19,.17,accent);ve(.23,headY+.37,-.29,.31,.19,.17,accent);}
    if(form==='flame'||form==='pony'){ve(.09,.63,-.65,.22,.74,.23,accent);avatar.peak(.10,.95,-.68,.5,.64,.37,rgb('#ff9c56'));}
    if(form==='fox'||form==='cat')ve(.13,.45,-.69,.24,.23,.52,accent);
    if(form==='fish')avatar.peak(0,.09,-.79,.75,.83,.26,accent);
    if(form==='worm'){ve(0,.42,-.78,.39,.37,.47,accent);ve(0,.33,-1.23,.28,.29,.39,coat);}
    if(form==='stone')for(const i of [-1,1])ve(i*.58,.75,0,.28,.23,.28,accent);
    if(form==='eggs')for(const i of [-1,1])ve(i*.55,.43,-.31,.28,.38,.27,accent);
    const obj={
      vert:'attribute vec3 p;attribute vec3 c; uniform mat4 view,proj; uniform vec3 offset; uniform float yaw; varying vec3 col;varying float d; void main(){float a=cos(yaw),b=sin(yaw); vec3 q=vec3(a*p.x+b*p.z,p.y,-b*p.x+a*p.z)+offset;vec4 v=view*vec4(q,1.);gl_Position=proj*v;d=-v.z;col=c;}',
      frag:'precision mediump float;varying vec3 col;varying float d;uniform vec3 sky;void main(){gl_FragColor=vec4(mix(col,sky,smoothstep(21.,77.,d)),1.);}'
    };
    let resources=[], frameId=0;
    function shader(type,code){
      const s=gl.createShader(type);resources.push(['deleteShader',s]);gl.shaderSource(s,code);gl.compileShader(s);
      if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));return s;
    }
    let pg;try{
      pg=gl.createProgram();resources.push(['deleteProgram',pg]);gl.attachShader(pg,shader(gl.VERTEX_SHADER,obj.vert));gl.attachShader(pg,shader(gl.FRAGMENT_SHADER,obj.frag));gl.linkProgram(pg);
      if(!gl.getProgramParameter(pg,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pg));
    }catch{resources.forEach(([f,o])=>gl[f](o));return null;}
    gl.useProgram(pg);
    const pLoc=gl.getAttribLocation(pg,'p'),cLoc=gl.getAttribLocation(pg,'c');
    const u=Object.fromEntries(['view','proj','offset','yaw','sky'].map(k=>[k,gl.getUniformLocation(pg,k)]));
    function upload(m){const b=gl.createBuffer();resources.push(['deleteBuffer',b]);gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.data),gl.STATIC_DRAW);return [b,m.data.length/6];}
    const scene=upload(prep),actor=upload(avatar),marks=upload(mark);
    prep.data.length=mark.data.length=avatar.data.length=0;
    gl.enable(gl.DEPTH_TEST);gl.clearColor(...sky,1);gl.uniform3fv(u.sky,sky);
    function draw([b,n],x=0,y=0,z=0,face=0){
      gl.bindBuffer(gl.ARRAY_BUFFER,b);
      gl.enableVertexAttribArray(pLoc);gl.vertexAttribPointer(pLoc,3,gl.FLOAT,false,24,0);
      gl.enableVertexAttribArray(cLoc);gl.vertexAttribPointer(cLoc,3,gl.FLOAT,false,24,12);
      gl.uniform3f(u.offset,x,y,z);gl.uniform1f(u.yaw,face);gl.drawArrays(gl.TRIANGLES,0,n);
    }
    let x=0,z=10,theta=.12,pitch=.44,face=Math.PI,joyX=0,joyY=0,near=-1,last=0,fallen=false,jumpStart=-1000;
    const pressed=new Set();
    function render(ms){
      if(fallen)return;
      const dt=Math.min(.04,Math.max(.001,(ms-(last||ms))/1000));last=ms;
      if(pressed.has('q'))theta+=dt*1.8;if(pressed.has('e'))theta-=dt*1.8;
      const lx=joyX+(pressed.has('a')||pressed.has('arrowleft')?-1:0)+(pressed.has('d')||pressed.has('arrowright')?1:0);
      const fw=-joyY+(pressed.has('w')||pressed.has('arrowup')?1:0)+(pressed.has('s')||pressed.has('arrowdown')?-1:0);
      const dx=-Math.sin(theta)*fw+Math.cos(theta)*lx, dz=-Math.cos(theta)*fw-Math.sin(theta)*lx, strength=Math.hypot(lx,fw), len=Math.max(1,strength);
      if(strength>.08){
        const nx=clamp(x+dx/len*dt*8.8,-32,32),nz=clamp(z+dz/len*dt*8.8,-31,31);
        const blocked=(a,b)=>blockers.some(k=>Math.abs(a-k.x)<k.w&&Math.abs(b-k.z)<k.d);
        if(!blocked(nx,z))x=nx;if(!blocked(x,nz))z=nz;face=Math.atan2(dx,dz);
      }
      const close=pattern.reduce((best,v)=>Math.hypot(x-v.x,z-v.z)<Math.hypot(x-best.x,z-best.z)?v:best,pattern[0]);
      const n=close&&Math.hypot(x-close.x,z-close.z)<4.2?close.i:-1;
      if(n!==near){near=n;opts.onNear?.(n,n>=0?close.name:'');}
      canvas.dataset.worldX=x.toFixed(1);canvas.dataset.worldZ=z.toFixed(1);canvas.dataset.camera=theta.toFixed(2);
      const pixel=Math.min(1.25,window.devicePixelRatio||1), w=Math.max(1,Math.min(1400,Math.round(canvas.clientWidth*pixel))), h=Math.max(1,Math.min(850,Math.round(canvas.clientHeight*pixel)));
      if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h;}
      gl.viewport(0,0,w,h);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const d=8.4,eye=[x+Math.sin(theta)*d,1.95+Math.sin(pitch)*d,z+Math.cos(theta)*d];
      const at=[x,1.26,z];
      gl.uniformMatrix4fv(u.proj,false,perspective(1.02,w/h,.1,105));
      gl.uniformMatrix4fv(u.view,false,look(eye,at));
      draw(scene);draw(marks,0,.24+Math.sin(ms/460)*.14,0);
      const bob=strength>.08?Math.abs(Math.sin(ms/82))*.18:Math.sin(ms/460)*.035+.045;
      const j=clamp((ms-jumpStart)/650,0,1);draw(actor,x,bob+Math.sin(Math.PI*j)*1.5,z,face);
      frameId=requestAnimationFrame(render);
    }
    const lost=e=>{e.preventDefault();opts.onError?.();dispose();};
    const blur=()=>{pressed.clear();joyX=joyY=0;};
    function key(e,down){const k=e.key.toLowerCase();if(k===' '){if(e.target?.closest?.('button'))return;e.preventDefault();if(down&&!e.repeat&&last-jumpStart>650)jumpStart=last;return;}if(!'w a s d q e arrowup arrowdown arrowleft arrowright'.split(' ').includes(k))return; e.preventDefault();if(down)pressed.add(k);else pressed.delete(k);}
    const down=e=>key(e,true),up=e=>key(e,false);
    canvas.addEventListener('webglcontextlost',lost);window.addEventListener('keydown',down);window.addEventListener('keyup',up);window.addEventListener('blur',blur);
    function dispose(){
      if(fallen)return;fallen=true;cancelAnimationFrame(frameId);blur();
      canvas.removeEventListener('webglcontextlost',lost);window.removeEventListener('keydown',down);window.removeEventListener('keyup',up);window.removeEventListener('blur',blur);
      for(const [f,o] of resources)gl[f](o);resources=[];
    }
    frameId=requestAnimationFrame(render);
    return {move:(dx,dy)=>{joyX=clamp(dx,-1,1);joyY=clamp(dy,-1,1);},look:(dx,dy)=>{theta-=dx*.008;pitch=clamp(pitch+dy*.008,.19,.93);},center:()=>{theta=.12;pitch=.44;},jump:()=>{if(last-jumpStart>650)jumpStart=last;},dispose};
  }
  window.PIKA_FREE={init};
})();
