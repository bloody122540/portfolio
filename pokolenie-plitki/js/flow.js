const sectionIds={'home/materials':'materials','home/buyers':'buyers',work:'interiors',sale:'offers',salon:'showroom','salon/map':'showroom',questions:'questions'}
function setupSections(){
 for(const a of document.querySelectorAll('header nav a,.smallNav a,#mobileMenu nav a,.hero .controls a')){
 const key=a.getAttribute('href').slice(1),id=sectionIds[key]
 if(!id)continue
 if(id==="offers"&&!offers.length){a.hidden=true;continue}
 a.dataset.section=id
 a.href='#section-'+id
 }
}
function goSection(id,move=true){
 const el=document.getElementById(id)
 if(!el)return false
 const bar=document.querySelector('body>header')
 const offset=()=>el.matches('gt-room')?(bar.querySelector('.smallNav').offsetHeight||bar.offsetHeight)+16:bar.offsetHeight+bar.querySelector('.smallNav').offsetHeight+16
 const top=Math.max(0,el.getBoundingClientRect().top+scrollY-offset())
 const smooth=move&&!reduceMotion.matches
 document.documentElement.classList.add('gtScrolling')
 bar.classList.remove('isRetracted')
 el.tabIndex=-1
 el.focus({preventScroll:true})

 clearTimeout(goSection.timeout)
 const done=()=>document.documentElement.classList.remove('gtScrolling')
 goSection.timeout=setTimeout(done,smooth?4500:100)
 cancelAnimationFrame(goSection.frame)
 const start=scrollY,dist=top-start,time=performance.now(),duration=Math.min(1150,400+Math.abs(dist)*.15)
 let elapsed=0,previous=time
 const step=now=>{
 if(!el.isConnected)return done()
 elapsed+=Math.max(0,Math.min(34,now-previous))
 previous=now
 const t=Math.min(1,elapsed/duration)
 const end=scrollY+el.getBoundingClientRect().top-offset()
 window.scrollTo({top:start+(end-start)*(.5-.5*Math.cos(t*Math.PI)),behavior:'instant'})
 if(t<1)goSection.frame=requestAnimationFrame(step)
 else done()
 }
 if(smooth)goSection.frame=requestAnimationFrame(step)
 else window.scrollTo({top,behavior:'instant'})
 return true
}
function jumpId(){
 const hash=location.hash.slice(1)
 return hash.startsWith('section-')?hash.slice(8):hash==='home/buyers'?'buyers':''
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a[data-section],a[href="#home/buyers"]')
 if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return
 const id=a.dataset.section||'buyers'
 if(!document.querySelector('main > .hero')){
 if(!a.dataset.section){e.preventDefault();location.assign('#section-'+id)}
 return
 }
 e.preventDefault();e.stopImmediatePropagation()
 document.querySelector('#mobileMenu[open]')?.close()
 toggleMenu(false)
 if(location.hash!=='#section-'+id)history.pushState(null,'','#section-'+id)
 goSection(id)
},true)
function keepChoice(from,to){
 const old=from?.querySelector('.qCalc'),box=to.querySelector('.qCalc')
 if(!old||!box)return
 const unit=old.dataset.unit
 const btn=Array.from(box.querySelectorAll('[data-qunit]')).find(el=>el.dataset.qunit===unit)
 if(!btn&&box.dataset.unit!==unit)return
 if(btn)refreshQty(box,btn)
 box.querySelector('input').value=old.querySelector('input').value
 refreshQty(box)
}
document.addEventListener('click',e=>{
 const summary=e.target.closest('.quickSpecs summary,.materialSpecs summary')
 if(!summary||reduceMotion.matches)return
 const el=summary.parentElement
 e.preventDefault()
 if(el.getAnimations().some(a=>a.playState==='running'))return
 const start=el.offsetHeight,opening=!el.open
 el.open=true
 const end=opening?el.offsetHeight:summary.offsetHeight
 el.style.overflow='clip'
 const motion=el.animate([{height:start+'px'},{height:end+'px'}],{duration:270,easing:'cubic-bezier(.25,.7,.25,1)'})
 motion.onfinish=motion.oncancel=()=>{el.open=opening;el.style.overflow=''}
})


for(const type of ['wheel','touchstart','pointerdown','keydown'])window.addEventListener(type,e=>{
 if(e.target.closest?.('#notice'))return
 cancelAnimationFrame(goSection.frame)
 document.documentElement.classList.remove('gtScrolling')
},{passive:true})

document.addEventListener('click',e=>{
 const a=e.target.closest('.quickActions a')
 if(!a)return
 const box=a.closest('.quickActions').querySelector('.qCalc')
 if(!box)return
 try{sessionStorage.setItem('gtQuickQty',JSON.stringify({id:box.dataset.id,unit:box.dataset.unit,value:box.querySelector('input').value,time:Date.now()}))}catch{}
},true)
function initialQty(){
 const box=main.querySelector('.detail .qCalc')
 if(!box)return
 try{
 const pick=JSON.parse(sessionStorage.getItem('gtQuickQty'))
 if(!pick||pick.id!==box.dataset.id||Date.now()-pick.time>60000)return
 sessionStorage.removeItem('gtQuickQty')
 const btn=[...box.querySelectorAll('[data-qunit]')].find(el=>el.dataset.qunit===pick.unit)
 if(!btn&&box.dataset.unit!==pick.unit)return
 if(btn)refreshQty(box,btn)
 box.querySelector('input').value=pick.value
 refreshQty(box)
 }catch{}
}
