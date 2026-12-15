(() => {
  const bar = document.querySelector("body > header");
  if (!bar) return;
  let anchor = 0;
  let height = bar.offsetHeight;
  const reveal = () => bar.classList.remove("isRetracted");
  const resize = new ResizeObserver(() => { height = bar.offsetHeight; });
  resize.observe(bar);
  function followScroll() {
    const y = Math.max(0, Math.min(scrollY, document.documentElement.scrollHeight - innerHeight));
    bar.classList.toggle("isFloating", y > 12);
    const busy = bar.querySelector("#mega:not([hidden]), #suggest:not([hidden]), input:focus, :focus-visible");
    if ((bar.querySelector(".top nav").offsetWidth && main.querySelector(":scope > .hero")) || y <= 12 || busy || document.documentElement.classList.contains("gtScrolling") || document.querySelector("dialog[open]")) {
      reveal();
      anchor = y;
    } else if (y < anchor - 5) {
      reveal();
      anchor = y;
    } else if (y > anchor + 9) {
      if (y > height) bar.classList.add("isRetracted");
      anchor = y;
    }
  }
  bar.addEventListener("focusin", reveal);
  window.addEventListener("scroll", followScroll, {passive:true});
  window.addEventListener("pageshow", followScroll);
  window.addEventListener("hashchange", followScroll);
})();
function setupEffects(){
 const bar=document.querySelector('body>header')
 const compact=bar.querySelector('.smallNav')
 const groups=[bar.querySelector('.top nav'),compact]
 const controls=[...document.querySelectorAll('header [data-section],#mobileMenu nav [data-section]')]
 let queued=0,current=null,targets=[],dirty=true
 function draw(group,link,animate=true){
  const marker=group.querySelector('.navMarker')
  if(!link||!link.offsetWidth){marker.style.opacity=0;return}
  const x=link.offsetLeft,y=link.offsetTop+Math.min(link.offsetHeight-3,(link.offsetHeight+parseFloat(getComputedStyle(link).fontSize))/2+5)
  const pos={x,y,width:link.offsetWidth,opacity:1}
  if(!animate||reduceMotion.matches||!Number(marker.style.opacity))gsap.set(marker,{...pos,overwrite:true})
  else gsap.to(marker,{...pos,duration:.36,ease:'power2.out',overwrite:true})
  if(group===compact&&group.scrollWidth>group.clientWidth){
   const left=x-group.scrollLeft
   if(left<10||left+link.offsetWidth>group.clientWidth-10)group.scrollTo({left:x+(link.offsetWidth-group.clientWidth)/2,behavior:reduceMotion.matches?'instant':'smooth'})
  }
 }
 function update(){
  queued=0
  const home=!!main.querySelector(':scope > .hero')
  if(dirty)targets=home?[...groups[0].querySelectorAll('a[data-section]')].map(a=>document.getElementById(a.dataset.section)).filter(Boolean):[]
  const line=bar.getBoundingClientRect().bottom+compact.offsetHeight+Math.min(150,innerHeight*.19)
  let id=null
  for(const el of targets){
   if(el.getBoundingClientRect().top>line)break
   id=el.id
  }
  if(id&&targets.at(-1).getBoundingClientRect().bottom<line)id=null
  if(current===id&&!dirty)return
  for(const a of controls){
   if(a.dataset.section===id)a.setAttribute('aria-current','location')
   else if(a.getAttribute('aria-current')==='location')a.removeAttribute('aria-current')
  }
  for(const group of groups)draw(group,group.querySelector('[aria-current="location"]'),!dirty)
  current=id;dirty=false
 }
 function schedule(){
  if(!queued)queued=requestAnimationFrame(update)
 }
 function reset(){dirty=true;schedule()}
 for(const group of groups){
  const marker=document.createElement('span')
  marker.className='navMarker'
  marker.setAttribute('aria-hidden','true')
  group.append(marker)
  for(const event of ['pointerover','focusin'])group.addEventListener(event,e=>{
   const a=e.target.closest('a')
   if(a&&(!current||event==='focusin'&&a.matches(':focus-visible')))draw(group,a)
  })
  for(const event of ['pointerleave','focusout'])group.addEventListener(event,()=>draw(group,group.querySelector('[aria-current="location"]')))
 }
 new MutationObserver(reset).observe(main,{childList:true})
 new ResizeObserver(reset).observe(bar)
 new ResizeObserver(schedule).observe(main)
 document.fonts.ready.then(reset)
 window.addEventListener('scroll',schedule,{passive:true})
 window.addEventListener('resize',reset)
 window.addEventListener('pageshow',reset)
 schedule()
}
