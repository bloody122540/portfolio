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
    next.textContent = n === last ? 'Все работы' : 'Следующая работа';
    if (projects[n+1]) new Image().src = projects[n+1].cover;
    if (n > 1) new Image().src = projects[n-1].cover;
    if (!motion.matches && visible && image.animate) {
      image.animate([{transform:'scale(1.09)', filter:'brightness(1.65)'}, {transform:'scale(1)', filter:'none'}],
        {duration:420, easing:'cubic-bezier(.15,.7,.25,1)'});
      label.animate([{opacity:.3,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:270,easing:'ease-out'});
    }
  }

  // The sleeve is stationary. Two textured joints share an overlapping wrist.
  const scene = $('.frame'), rig = $('.rig'), elbow = $('#elbow'), grip = $('#grip');
  let ready = false;
  const base = $('#master'), plate = new Image();
  function texture(canvas, image, outline, feather, full) {
    const c = canvas.getContext('2d');
    c.filter = 'blur(' + feather + 'px)';
    c.translate(-512,-350);
    c.fill(new Path2D(outline));
    c.filter = 'none';
    c.globalCompositeOperation = 'source-in';
    c.drawImage(image,full ? 0 : 512,full ? 0 : 350);
  }
  async function prepare() {
    if (motion.matches || ready) return;
    plate.src = 'forge/apron.webp';
    try {
      await Promise.all([base.decode(),plate.decode()]);
      texture($('#back'),plate,
        'M572 529 Q635 478 785 491 L895 570 L1126 575 L1136 876 L1050 895 L954 890 L900 831 L652 811 L601 704 Z',7,false);
      texture($('#arm'),base,
        'M574 510 Q582 473 635 447 Q705 382 756 424 Q774 438 794 522 Q851 564 870 616 L851 680 L783 702 L745 654 Q699 625 662 618 Q596 593 574 510Z',1.45,true);
      texture(grip,base,
        'M714 555 Q764 508 822 550 Q858 582 873 619 Q925 662 930 709 L993 717 L1018 621 Q1025 597 1041 599 L1087 606 Q1111 610 1110 639 L1106 707 L1074 865 Q1071 887 1029 877 L970 856 L982 788 L917 778 Q906 801 883 797 Q859 812 839 792 Q818 805 802 785 Q779 788 774 775 Q750 777 741 747 L681 736 Q653 730 663 689 Q668 658 696 663 L736 670 L747 653 Q730 644 703 631Z',1.25,true);
      ready = true;
    } catch { rig.hidden = true; }
  }
  function pose(lift, lag) {
    if (!ready || lift < .002) {
      rig.style.visibility = 'hidden';
      return;
    }
    rig.style.visibility = 'visible';
    elbow.style.transform = 'rotateZ(' + (-27*lift) + 'deg) rotateY(' + (11*lift) + 'deg) rotateX(' + (9*lift) + 'deg)';
    grip.style.transform = 'rotateZ(' + (-11*lag) + 'deg) rotateY(' + (-4*lag) + 'deg)';
    grip.style.filter = 'brightness(' + (1 - .16*lift) + ')';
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
    if(!play && target!==active) play={start:now,struck:false};
    let lift=0, lag=0;
    if(play) {
      const ms=now-play.start;
      if(ms<300) {
        lift=.5-.5*Math.cos(Math.PI*ms/300);
        lag=bound(ms/285)**2;
      } else if(ms<445) {
        const t=(ms-300)/145;
        lift=1-t*t;
        lag=1-t*t*t;
      } else {
        if(!play.struck) {
          play.struck=true;
          burst(now);
          if(active!==target) show(target);
          scene.animate([{translate:'0 0'},{translate:'0 3px',offset:.12},
            {translate:'1px -1px',offset:.35},{translate:'0 0'}],{duration:174,easing:'ease-out'});
        }
        const t=bound((ms-445)/180);
        lift=.087*Math.sin(t*Math.PI)*(1-t);
        lag=lift*.8;
        if(t>=1) play=null;
      }
      pose(lift,lag);
    }
    draw(now,lift);
    frameId=requestAnimationFrame(tick);
  }
  function resume() {
    if(!frameId && visible && !motion.matches) frameId=requestAnimationFrame(tick);
  }
  function seek(n) {
    target=bound(n,last);
    if(motion.matches || !visible) {
      play=null;
      pose(0,0);
      if(active!==target) show(target);
    } else resume();
  }
  function step(dir) {
    const n=active+dir;
    if(n>last) {location.hash='works';return}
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
    if (motion.matches) {
      seek(target);
      fx.clearRect(0,0,1100,680);
    } else {prepare();resume()}
  });
  new IntersectionObserver(([entry])=>{
    visible=entry.isIntersecting;
    if (visible) resume();
    else seek(target);
  }).observe(hero);
  document.addEventListener('visibilitychange',resume);
  measure();
  show(target);
  prepare();
  burst(performance.now()-116);
  resume();
})();
