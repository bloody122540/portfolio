(() => {
  'use strict';
  const $ = sel => document.querySelector(sel);
  const projects = Array.from(document.querySelectorAll('.gallery a'), a => ({
    url: a.getAttribute('href'),
    name: a.querySelector('h3').textContent,
    cover: a.querySelector('img').getAttribute('src')
  }));
  const track = $('#top'), hero = $('.hero'), current = $('.current');
  const next = $('.next'), prev = $('.prev'), motion = matchMedia('(prefers-reduced-motion: reduce)');
  const last = projects.length - 1;
  const bound = (x, max = 1) => Math.min(max, Math.max(0, x));
  const pad = x => String(x).padStart(2, '0');
  let active = 0, target = 0, span = 0, play = null, frameId = 0, visible = true;
  track.style.setProperty('--slides', last);

  const gs = window.gsap;
  const preview = $('.preview');
  const menu = projects.map((p,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.setAttribute('aria-label',pad(i+1)+' · '+p.name);
    button.addEventListener('click',()=>jump(i));
    $('.pick').append(button);
    return button;
  });
  const covers = projects.map(p=>{
    const img = new Image();
    img.alt=''; img.width=1088; img.height=612;
    img.src=p.cover;
    return img;
  });
  const hint=$('.hint'), toggle=$('.toggle');
  const menuOpen=open=>{
    $('header').classList.toggle('open',open);
    toggle.setAttribute('aria-expanded',String(open));
  };
  toggle.onclick=()=>menuOpen(!$('header.open'));
  document.addEventListener('click',e=>{ if(!toggle.contains(e.target)) menuOpen(false) });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && $('header.open')) {menuOpen(false);toggle.focus()}
  });
  hint.onclick=()=>step(1);
  let wipe;
  function show(n,animate=true) {
    const forward=n>active;
    active=n;
    const item=projects[n], label=$('.caption');
    current.href=item.url;
    label.classList.toggle('long',item.name.length>10);
    $('.count').textContent=pad(n+1)+' / '+pad(projects.length);
    $('.caption strong').textContent=item.name;
    next.hidden=false;
    prev.hidden=hint.hidden=false;
    prev.disabled=n===0;
    next.setAttribute('aria-label',n===last?'В кузницу':'Следующая работа');
    hint.firstChild.nodeValue=n===last?'В кузницу ':'Листайте работы ';
    menu.forEach((b,i)=>b.setAttribute('aria-current',String(i===n)));
    wipe?.progress(1);
    const img=covers[n], old=preview.lastElementChild;
    if(!gs || !animate || motion.matches || !visible || img===old){
      preview.replaceChildren(img);
      return;
    }
    const light=document.createElement('i'), sign=forward?1:-1;
    preview.append(img,light);
    wipe=gs.timeline({defaults:{duration:.56,ease:'power3.out'},onComplete:()=>{
      old.remove(); light.remove();
      for(const node of [img,old,label]) node.removeAttribute('style');
    }});
    wipe.to(old,{yPercent:24*sign,rotationX:sign*-28,z:-92,opacity:0,duration:.36},0)
      .fromTo(img,{rotationX:sign*21,z:-62,yPercent:-19*sign,opacity:.08},
        {rotationX:0,z:0,yPercent:0,opacity:1,ease:'back.out(1.05)'},0)
      .fromTo(light,{'--shine':forward?'100%':'0%',opacity:.83},
        {'--shine':forward?'0%':'100%',opacity:0,ease:'power1.inOut'},.02)
      .fromTo(label,{y:sign*-15,opacity:.12},{y:0,opacity:1},0);
  }
  if(gs && window.ScrollTrigger){
    gs.registerPlugin(window.ScrollTrigger);
    gs.matchMedia().add('(prefers-reduced-motion: no-preference)',()=>{
      document.querySelectorAll('.gallery li').forEach(row=>{
        const tl=gs.timeline({scrollTrigger:{trigger:row,start:'top 93%',once:true}});
        tl.from(row.querySelector('.shot'),{rotationX:10,y:46,transformPerspective:1250,
          transformOrigin:'50% 100%',opacity:.36,duration:.87,ease:'power3.out',clearProps:'transform,opacity,transformOrigin'})
          .from(row.querySelector('.details'),{opacity:.15,y:25,duration:.68,ease:'power2.out',clearProps:'transform,opacity'},.09);
        row.addEventListener('focusin',()=>tl.progress(1));
      });
    });
  }

  // The face, hands, tongs and workpiece are a single fixed photograph.
  // Only the rigid hammer is animated. These are 42 independent Cycles renders.
  const press=$('#press'), ctx=press.getContext('2d'), atlas=new Image();
  const idle=0;
  let ready=false, lastPose=-1;
  function pose(a) {
    if(!ready) return;
    const idx=bound(a)*41, k=Math.round(idx);
    if(lastPose===idx) return;
    lastPose=idx;
    ctx.clearRect(0,0,420,580);
    // Interpolate subframe travel (6.6 px per frame) without rescaling the tool.
    const delta=idx-k;
    ctx.drawImage(atlas,k%7*420,Math.floor(k/7)*580,420,580,0,-6.6*delta,420,580);
  }
  function prepare(){
    if(motion.matches || atlas.src) return;
    atlas.onload=()=>{
      ready=true;
      pose(idle);
      press.classList.add('ready');
      if(!location.hash && window.scrollY<2 && visible && !document.hidden && !motion.matches) {
        play={start:performance.now(),struck:false};
        resume();
      }
    };
    atlas.src='../forge/hammer.webp';
  }
  function stop(){
    play=null;
    pose(idle);
    sparks=[];
    hit=-Infinity;
  }
  const fx=$('#embers').getContext('2d');
  const rand=Math.random, ox=1394-772, oy=795-291;
  let sparks=[],hit=-Infinity,painted=0;
  function glow(x,y,r,alpha,ratio=1) {
    fx.save();
    fx.translate(x,y);
    fx.scale(1,ratio);
    const fire = fx.createRadialGradient(0,0,0,0,0,r);
    fire.addColorStop(0,'rgba(255,218,101,'+alpha+')');
    fire.addColorStop(.24,'rgba(255,105,14,'+alpha*.67+')');
    fire.addColorStop(1,'rgba(255,45,0,0)');
    fx.fillStyle = fire;
    fx.fillRect(-r,-r,r*2,r*2);
    fx.restore();
  }
  function burst(now,force=1) {
    if(force===1) {hit=now; sparks=[]}
    sparks.push(...Array.from({length:Math.round(126*force)},(_,i)=>{
      const side=rand()<.58?-1:1;
      const speed=(i%7===0?1530:930)*(.22+.89*rand())*Math.sqrt(force);
      const angle=.06+rand()**1.36*1.38;
      return {x:ox+side*(42+rand()*22),y:oy+rand()*7,dx:side*speed*Math.cos(angle),
        dy:-speed*Math.sin(angle),delay:(now-hit)/1000+rand()*.034,w:.64+rand()**2*2.32,
        life:.20+rand()*.72,drag:.36+rand()*.7};
    }));
  }
  function streak(x,y,u,v,w,alpha){
    fx.globalAlpha=bound(alpha);
    fx.beginPath();
    fx.moveTo(x-u,y-v); fx.lineTo(x,y);
    fx.lineWidth=w*1.44; fx.strokeStyle='#ff5a0b'; fx.stroke();
    fx.lineWidth=w*.59; fx.strokeStyle='#ffd067'; fx.stroke();
  }
  function draw(now){
    const t=(now-hit)/1000, flash=Math.exp(-t*12);
    if(!play && t>1 && now-painted<45) return;
    painted=now;
    fx.clearRect(0,0,900,650);
    fx.globalCompositeOperation='lighter';fx.lineCap='round';
    const pulse=.35+Math.sin(now*.004)*.04+Math.sin(now*.011)*.023;
    glow(ox+20,oy+28,157,pulse,.58);
    glow(ox+36,oy+26,92,pulse*.68,.5);
    if(t<1.1) {
      glow(ox,oy,385,.42*flash);
      glow(ox,oy+3,178,Math.min(.83,flash*2),.12);
      glow(ox+21,oy+2,105,Math.min(.67,flash*2.1),.31);
      if(t>.206) glow(ox,oy,118,.44*Math.exp(-32*(t-.206)),.16);
      for(const p of sparks){
        const dt=t-p.delay;
        if(dt<0 || dt>=p.life) continue;
        const vel=Math.exp(-p.drag*dt), dist=(1-vel)/p.drag;
        const x=p.x+p.dx*dist, y=p.y+p.dy*dist+696*dt*dt;
        if(y>oy+64 || x<0 || x>900) continue;
        const tail=Math.min(.016,dt), bright=bound(1.95*(1-dt/p.life));
        streak(x,y,p.dx*vel*tail,(p.dy*vel+1392*dt)*tail,p.w,bright);
        if(p.w>2.45) glow(x,y,p.w*4,.26);
      }
    }
    for(let i=0;i<27;i++){
      const phase=(now*.00037*(.62+i%6*.13)+i*.38196)%1;
      const x=ox+20+Math.sin(i*3.42)*(64+phase*197)-phase*56;
      const y=oy+45-phase*(82+i*155%350);
      const alpha=Math.sin(phase*Math.PI)*(.25+i%5*.11);
      streak(x,y,Math.sin(i*3.42)*2,-1-i%4,1+i%3*.42,alpha);
    }
    fx.globalAlpha=1;
  }
  function tick(now){
    frameId=0;
    if(!visible || motion.matches || document.hidden) return;
    if(!play && target!==active){
      if(!ready) show(target);
      else play={start:now,struck:false};
    }
    let lift=idle;
    if(play){
      const t=now-play.start;
      if(t<294) lift=idle+(1-idle)*(.5-.5*Math.cos(Math.PI*t/294));
      else if(t<476) lift=1-((t-294)/182)**1.92;
      else {
        if(!play.struck){
          play.struck=true;
          burst(now);
          if(active!==target) show(target);
          // Keep the contact frame even if we dropped a frame during the descent.
          play.start=now-476;
        }
        const u=Math.max(0,now-play.start-502);
        if(u>=188 && !play.rebound) {play.rebound=true;burst(now,.19)}
        if(u>=271 && !play.settle) {play.settle=true;burst(now,.055)}
        const bounce=x=>4*x*(1-x);
        if(u<188) lift=.216*bounce(u/188);
        else if(u<271) lift=.044*bounce((u-188)/83);
        else {lift=idle;play=null}
      }
      pose(lift);
    }
    draw(now);
    frameId=requestAnimationFrame(tick);
  }
  function resume() {
    if(!frameId && visible && !motion.matches) frameId=requestAnimationFrame(tick);
  }
  function seek(n) {
    target=bound(n,last);
    if(motion.matches || !visible || document.hidden) {
      if(play) stop();
      if(active!==target) show(target,false);
    } else {
      if(play?.struck && target!==active && performance.now()-play.start>750) play=null;
      resume();
    }
  }
  function step(dir) {jump(target+dir)}
  function jump(n) {
    if(n>last) {location.hash='workshop';return}
    if(n<0) return;
    if(span) window.scrollTo(0, Math.round(n*span/last));
    seek(n);
  }
  function sync() {
    if(span) seek(Math.round(bound(window.scrollY/span)*last));
    if($('header.open') && window.scrollY>span+20) menuOpen(false);
  }
  function measure() {
    const newSpan=Math.max(0,track.offsetHeight-hero.offsetHeight);
    if(span && newSpan && newSpan!==span && window.scrollY<=span) {
      window.scrollTo(0, Math.round(target*newSpan/last));
    }
    span=newSpan;
    sync();
  }
  next.addEventListener('click',()=>step(1));
  prev.addEventListener('click',()=>step(-1));
  window.addEventListener('scroll',sync,{passive:true});
  window.addEventListener('resize',measure);
  window.addEventListener('pageshow',measure);
  window.addEventListener('keydown',e=>{
    if(window.scrollY>span+2 || e.altKey || e.ctrlKey || e.metaKey || e.repeat) return;
    if(e.key==='ArrowRight' || e.key==='ArrowLeft') {
      e.preventDefault();
      step(e.key==='ArrowRight'?1:-1);
    }
  });
  let touch;
  hero.addEventListener('touchstart',e=>{touch=e.touches.length===1 ? e.touches[0] : null},{passive:true});
  hero.addEventListener('touchend',e=>{
    if(!touch || window.scrollY>span+2) return;
    const dx=e.changedTouches[0].clientX-touch.clientX, dy=e.changedTouches[0].clientY-touch.clientY;
    if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.7) step(dx<0?1:-1);
    touch=null;
  },{passive:true});
  motion.addEventListener('change',()=>{
    stop();
    measure();
    fx.clearRect(0,0,900,650);
    if(motion.matches) seek(target);
    else {prepare();resume()}
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) resume();
    else {stop();seek(target)}
  }).observe(hero);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {stop();seek(target)}
    else resume();
  });
  measure();
  show(target,false);
  prepare();
  resume();
})();
