// Shared interaction primitives, no scroll interception or idle animation.
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)');
const toggle = document.querySelector('.menu-toggle');
const nav = document.getElementById('links');
function setNav(open) {
  toggle.setAttribute('aria-expanded', String(open));
  nav.classList.toggle('open',open);
}
toggle.addEventListener('click',()=>setNav(!nav.classList.contains('open')));
document.addEventListener('click',e=>{if(!toggle.contains(e.target))setNav(false)});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && nav.classList.contains('open')){setNav(false);toggle.focus()}
});
document.addEventListener('focusin',e=>{if(!nav.contains(e.target)&&!toggle.contains(e.target))setNav(false)});
if('IntersectionObserver' in window&&!prefersStill.matches){
  const observer=new IntersectionObserver(entries=>{
    for(const entry of entries) if(entry.isIntersecting){
      entry.target.classList.add('arrived');
      observer.unobserve(entry.target);
    }
  },{rootMargin:'0px 0px -3%'});
  document.querySelectorAll('[data-enter]').forEach(x=>observer.observe(x));
}
document.querySelectorAll('[data-reel]').forEach(reel=>{
  const slides=[...reel.querySelectorAll('[data-scene]')];
  const picks=[...reel.querySelectorAll('[data-pick]')];
  let step=0;
  function show(n){
    n=(n+slides.length)%slides.length;
    if(n===step)return;
    slides[step].setAttribute('aria-hidden','true');
    slides[n].setAttribute('aria-hidden','false');
    picks.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
    reel.dataset.index=n;
    step=n;
  }
  picks.forEach((b,i)=>b.onclick=()=>show(i));
  reel.querySelectorAll('[data-turn]').forEach(b=>b.onclick=()=>show(step+Number(b.dataset.turn)));
  reel.addEventListener('keydown',e=>{
    if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(step+(e.key==='ArrowRight'?1:-1))}
  });
  let first;
  reel.addEventListener('touchstart',e=>{first=e.touches.length===1?e.touches[0]:null},{passive:true});
  reel.addEventListener('touchend',e=>{
    if(!first)return;
    const dx=e.changedTouches[0].clientX-first.clientX;
    if(Math.abs(dx)>45&&Math.abs(dx)>1.5*Math.abs(e.changedTouches[0].clientY-first.clientY))show(step+(dx>0?-1:1));
    first=null;
  });
});
document.querySelectorAll('[data-lightbox]').forEach(button=>{
  button.onclick=()=>{
    const d=document.getElementById(button.dataset.lightbox);
    const img=d.querySelector('img');
    if(img){const source=button.querySelector('img');img.src=source.src;img.alt=source.alt}
    d.showModal();
    d.querySelector('video')?.play().catch(()=>{});
  }
});
document.querySelectorAll('dialog').forEach(d=>{
  d.addEventListener('click',e=>{if(e.target===d||e.target.closest('[data-close]'))d.close()});
  d.addEventListener('close',()=>d.querySelector('video')?.pause());
});
