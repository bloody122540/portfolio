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

  function show(n) {
    active = n;
    const item = projects[n];
    const image = $('.preview img'), label = $('.caption');
    current.href = item.url;
    image.src = item.cover;
    label.classList.toggle('long', item.name.length > 10);
    $('.count').textContent = pad(n + 1) + ' / ' + pad(last + 1);
    $('.caption strong').textContent = item.name;
    next.hidden = false;
    prev.hidden = n === 0;
    next.textContent = n === last ? 'В кузницу' : 'Следующая работа';
    if (projects[n+1]) new Image().src = projects[n+1].cover;
    if (n > 1) new Image().src = projects[n-1].cover;
    if (!motion.matches && visible && image.animate) {
      image.animate([{transform:'scale(1.09)', filter:'brightness(1.65)'}, {transform:'scale(1)', filter:'none'}],
        {duration:420, easing:'cubic-bezier(.15,.7,.25,1)'});
      label.animate([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
    }
  }

  // One camera, one continuous Blender render. Both encodings share the same 50 fps timeline.
  const scene = $('.frame'), film = $('#strike');
  const contact = 31/50;
  let intro = !location.hash && window.scrollY < 2 && !motion.matches;
  const formats = [
    ['video/mp4; codecs="avc1.64002a"', '../forge/strike.mp4'],
    ['video/webm; codecs="vp9"', '../forge/strike.webm']
  ].filter(([mime])=>film.canPlayType(mime));
  function prepare() {
    if (motion.matches || film.hasAttribute('src') || !formats.length) return;
    film.muted=true;
    film.preload='auto';
    film.src=formats.shift()[1];
  }
  film.addEventListener('error',()=>{
    film.classList.remove('loaded');
    if (!formats.length) return;
    film.removeAttribute('src');
    prepare();
  });
  film.addEventListener('loadeddata',()=>{
    if (!motion.matches) film.classList.add('loaded');
    if (intro && visible && !document.hidden && !active && !target && !play) begin(performance.now());
    intro=false;
  });
  function begin(now) {
    intro=false;
    const run=play={start:now,struck:false,skip:film.readyState<2};
    if (run.skip) return;
    film.currentTime=0;
    film.playbackRate=1.12;
    film.play().catch(()=>{run.skip=true});
  }
  function stop() {
    play=null;
    film.pause();
    if (film.readyState>=1 && film.currentTime) film.currentTime=0;
  }
  function impact(now) {
    play.struck=true;
    burst(now);
    if(active!==target) show(target);
    if (scene.animate) scene.animate([{translate:'0 0'},{translate:'0 2px',offset:.12},
      {translate:'1px -1px',offset:.35},{translate:'0 0'}],{duration:154,easing:'ease-out'});
  }

  // Particle coordinates are measured on the original 1672 by 941 frame.
  const fx = $('#embers').getContext('2d');
  const rand = Math.random, ox = 1045-572, oy = 878-261;
  let sparks = [], hit = -Infinity, painted = 0;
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
  function burst(now) {
    hit = now;
    sparks = Array.from({length:146}, () => {
      const dir = rand()>.26 ? 1 : -1;
      const a = .05+rand()**1.65*1.39, v = 220+rand()**2*1420;
      return {x:ox+rand()*53-25,y:oy-5-rand()*12,dx:Math.cos(a)*v*dir,
        dy:-Math.sin(a)*v,life:.21+rand()*.63,delay:rand()*.052,w:rand()**2*3.25+.8};
    });
  }
  function streak(x,y,u,v,w,alpha) {
    fx.globalAlpha = bound(alpha);
    fx.beginPath();
    fx.moveTo(x-u,y-v);
    fx.lineTo(x,y);
    fx.strokeStyle = '#ff4a05';
    fx.lineWidth = w*1.4;
    fx.stroke();
    fx.strokeStyle = '#ffbd48';
    fx.lineWidth = w*.62;
    fx.stroke();
  }
  function draw(now,lift) {
    const dt = (now-hit)/1000, flash = Math.exp(-dt*12);
    if (!play && dt>1 && now-painted<40) return;
    painted = now;
    fx.clearRect(0,0,1100,680);
    fx.globalCompositeOperation = 'lighter';
    fx.lineCap = 'round';
    const pulse = .66+Math.sin(now*.004)*.04+Math.sin(now*.011)*.023;
    glow(ox+55,oy-7,178,pulse*.8,.08);
    glow(ox,oy,64,pulse,.48);
    glow(ox,oy,192,pulse*(1-.5*lift),.3);
    if (dt<1) {
      glow(ox,oy,550,flash*.65);
      glow(ox,oy,295,flash,.18);
      glow(ox,oy-5,98,Math.min(1,flash*3));
      for (const p of sparks) {
        const t = dt-p.delay;
        if(t<=0 || t>=p.life) continue;
        const x=p.x+p.dx*t, y=p.y+p.dy*t+635*t*t;
        if(y>oy+10 || x<0 || x>1100) continue;
        const tail=Math.min(.016,t), bright=bound(2.1*(1-t/p.life));
        streak(x,y,p.dx*tail,(p.dy+1270*t)*tail,p.w,bright);
        if (p.w>2.6) glow(x,y,p.w*4,.25);
      }
    }
    // A few shorter-lived scale particles keep the forge glowing between blows.
    for(let i=0;i<85;i++) {
      const phase=(now*.00047*(.65+i%7*.12)+i*.38196)%1;
      const ang=.15+(i*1.753%1)*1.25, d=phase*(65+(i*157%630));
      const x=ox+Math.cos(ang)*d*(i%5 ? 1 : -.62), y=oy-9-Math.sin(ang)*d;
      const a=Math.sin(phase*Math.PI)*(.65+i%5*.15)*(1-lift);
      streak(x,y,Math.cos(ang)*(i%5 ? 1 : -1)*(3+i%21),-Math.sin(ang)*(4+i%17),1+i%3*.79,a);
    }
    fx.globalAlpha=1;
  }

  function tick(now) {
    frameId = 0;
    if(!visible || motion.matches || document.hidden) return;
    if(!play && target!==active) begin(now);
    let lift=0;
    if(play) {
      // Trigger particles and project change at the actual contact frame, even on a slow device.
      const stalled=now-play.start>1500;
      const t=film.currentTime;
      const fallback=play.skip || stalled || film.error;
      if(!play.struck && (fallback || t>=contact-.006 || film.ended)) impact(now);
      if(fallback) stop();
      else {
        lift=bound(Math.min(t/.32,(contact-t)/.18));
        if(film.ended || (play.struck && t>=.84)) play=null;
      }
    }
    draw(now,lift);
    frameId=requestAnimationFrame(tick);
  }
  function resume() {
    if(!frameId && visible && !motion.matches) frameId=requestAnimationFrame(tick);
  }
  function seek(n) {
    target=bound(n,last);
    if(motion.matches || !visible || document.hidden) {
      if(play) stop();
      if(active!==target) show(target);
    } else resume();
  }
  function step(dir) {
    const n=active+dir;
    if(n>last) {location.hash='workshop';return}
    if(n<0) return;
    if(span) window.scrollTo(0, Math.round(n*span/last));
    seek(n);
  }
  function sync() {
    if(span) seek(Math.round(bound(window.scrollY/span)*last));
  }
  function measure() {
    span=Math.max(0,track.offsetHeight-hero.offsetHeight);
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
    measure();
    film.classList.toggle('loaded',!motion.matches && film.readyState>=2);
    if (motion.matches) {
      intro=false;
      stop();
      seek(target);
      fx.clearRect(0,0,1100,680);
    } else {prepare();resume()}
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) resume();
    else seek(target);
  }).observe(hero);
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) { stop(); seek(target); }
    else resume();
  });
  measure();
  show(target);
  prepare();
  if (!intro && !motion.matches) burst(performance.now()-116);
  resume();
})();
