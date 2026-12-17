const gtMetal=(()=>{
 const palette={"Серебро матовое":[0,"494949","808181","959696","acaeae","b5b7b7","b9bbbb","f5f9f9"],"Серебро блестящее":[1,"393a39","7e8486","888b8a","bec1c1","cacbcc","d0d2d3","ffffff"],"Золото матовое":[2,"634221","9d7347","aa8255","bd996a","d4ae7b","d6b17d","ffe9b8"],"Золото блестящее":[3,"513216","bf7228","a57b49","d2ad6d","ddba7a","e3c182","fefdef"],"Бронза матовая":[4,"5b3a20","846145","926d50","a48060","b6926d","b9936e","e1c69d"],"Шампань матовая":[5,"63563c","91866b","a09378","b2a58b","c2b49b","c5b79e","eaddca"],"Шампань блестящая":[6,"594f35","987d5c","9b9073","c0b397","c8bda1","cfc1a6","fdf9ee"],"Черный матовый":[7,"020203","161819","1b2021","232728","252a2b","282c2d","384041"],"Муар белый":[8,"919191","969696","9e9e9e","b5b7b9","d2d3d4","d9dadb","e5e6e6"],"Муар черный":[9,"050503","0a0a07","131313","2e363c","38424b","53585f","787d86"],"Муар бежевый":[10,"655a5a","796f6b","8a807b","a39d99","afaeaa","c2bab3","d2cbc5"],"Муар антрацит":[11,"272b30","2c2e34","313840","4d545d","505e69","5f6b75","808a94"],"Серебро блестящее браш":[12,"40424c","47505b","60656e","7c8590","8d97a2","a6aeb6","cdd2d5"],"Черный блестящий браш":[13,"161614","1a1b1b","252a2d","3a3f40","404b50","4e5c61","707c80"],"Темная бронза матовая":[14,"24170b","362718","3f2c1f","423122","493627","4c3727","67503a"],"Темная бронза блестящая":[15,"180f08","372618","382719","543f29","58422d","5e442e","817f63"],"Медь матовая":[16,"4a3625","6c4e36","936f4e","a4815f","b7916f","ba9571","fffefc"],"Медь блестящая":[17,"523725","6a4c35","926c4d","a4805e","b7916f","b99573","fefcf9"],"Бронза блестящая":[18,"442a16","7a563b","7a573e","a47955","af855a","b78a61","e3e2c4"],"Коричневый матовый":[19,"29190e","402d1f","483424","523d2d","5d4733","5f4934","846a4e"],"Коричневый блестящий":[20,"160e0c","352218","312722","42352f","483b35","4c3d36","726f65"],"Розовый матовый":[21,"5c332a","8d5c51","9a685c","ab7b6e","c38c7c","c68e7e","fac8b5"],"Розовый блестящий":[22,"462c24","865d51","875e50","bf8877","c48d7c","c99280","fef2dd"],"Черный блестящий":[23,"000001","000102","161b1b","232829","272c2d","2a2e30","4f595b"],"Полированная":[24,"684625","ab804c","a38660","cbab7d","d4b586","dbba8a","fdfbe7"],"Брашированная":[25,"583d22","694b2b","7e5b39","926940","d0a569","d7ae70","deb478"],"Антик бронза светлая":[26,"47342a","4d382e","523d31","61473c","926e5c","9c7762","a47f69"],"Антик медь светлая":[27,"231611","2c1b18","3a2722","5d423a","896156","90685c","986e63"],"Хромированная":[28,"484948","7f8283","878887","aaadac","b4b6b6","b7b9b9","ffffff"],"Браш":[29,"83888b","898e90","919599","b4b6b8","c7c8c8","d9dada","eaebec"],"Зеркальная":[30,"515254","8a8b8d","898c8e","b1b5b8","bdc1c3","c3c7c9","ffffff"],"Золото браш":[31,"5b3f24","6b4c2d","7e5c37","936a41","cba16d","ddb37b","e8bd85"],"Золото зеркальное":[32,"5a3f21","a16a30","947754","bf9d72","c9a87c","d1af82","fdf9d7"],"Антик браш светлый":[33,"47342a","4d372e","523d31","60473b","926e5c","9b7863","a37e68"],"Антик браш темный":[34,"160c09","1e120e","271914","3f2d29","533e39","61473d","6d5147"],"Антик медь":[35,"3b1f1b","43221f","472622","532d2a","6c433b","764941","814e46"],"Антик бронза":[36,"080606","0e0b0c","151212","282222","433c3c","4b413f","5c4c47"],"Тисненый":[37,"0b0b08","181817","5e605e","afb0af","cfcecd","dedddd","fefefe"],"Оружейный матовый":[38,"010102","13151a","1d1f23","212227","24262b","282a30","3b3c42"],"Тисненый серый":[39,"111210","1d1e1d","595b5c","9a9aa1","bababf","c9c9cd","f9f9f9"],"Удлиненный браш":[40,"838889","8d9192","95999a","a8acad","d6d8d8","dbdfdf","e2e5e6"],"Розовый браш":[41,"542c28","613730","72433b","885348","c58972","ce927a","d69c83"],"Розовый зеркальный":[42,"54271e","99402d","915d4f","b77a6a","c38271","c88775","ffefd3"],"Песок матовый":[43,"6f4f30","8e6744","a47449","b38759","bb915e","c79e66","fdd59f"],"Песок черный":[44,"030406","1c1e22","27292e","2d2e34","313339","35363c","424349"],"Черный браш блестящий":[45,"030506","121617","191a1d","1b1f22","1c2123","1e2325","292e31"],"Черный зеркальный":[46,"000101","000101","161b1b","22282a","272c2d","2a2e30","4f595b"],"Антрацит зеркальный":[47,"0b1517","3d474a","3d474a","59686a","5d6c6f","637274","96adb1"],"Антрацит браш":[48,"1c2428","363e42","3b434a","4b555a","4f5a5f","535f64","94aaaf"],"Муар бронзовый":[49,"98765d","9b7b62","a48268","cfab8c","ebc9ae","eeceb3","f3dac3"],"Шампань блестящая браш":[50,"736353","837262","8b7a69","c9b8a5","decdbb","e9d9c8","fffef9"],"Золото блестящее браш":[51,"744e29","8f643e","9b6f4b","dcb788","eecf9e","f6daac","fff9da"],"Бронза блестящая браш":[52,"5e402b","6e4f3a","755641","b69278","d0ab8d","dcb797","ffddb9"],"Темная бронза блестящая браш":[53,"2e241c","3d2f27","43372f","7e6d64","9c877b","a89487","e1c8b2"],"Золото матовое браш":[54,"896639","977649","a37e4e","cfaf7d","e2c69a","efd0a3","fdf1d6"]}
 const normalize=s=>String(s||'').trim().toLowerCase().replaceAll('ё','е').replace(/\s+/g,' ')
 const entries=new Map(Object.keys(palette).map(k=>[normalize(k),k]))
 const nameOf=s=>entries.get(normalize(s))
 const sample=s=>palette[nameOf(s)]
 const styles=s=>{
  const data=sample(s)
  return data?'--mx:'+data[0]%8*100/7+'%;--my:'+Math.floor(data[0]/8)*100/6+'%':''
 }
 function chip(s){
  const style=styles(s)
  return style?'<i aria-hidden="true" class="metalCube'+(sample(s)[0]>=49?' metalFull':'')+'" style="'+style+'"></i>':'<i class="metalText">'+esc(s||'Вариант')+'</i>'
 }
 const isProfile=p=>p?.kind==='profile'||p?.cat===9
 function photoData(p){
  if(!isProfile(p)||!sample(p.color)||p.exactFinish)return ''
  return ' data-metal="'+esc(p.color)+'"'
 }
 function picker(p,rows,label,detail){
  const title=label(p)||'Без отделки'
  const controls=rows.length>1?'<div class="metalArrows"><button type="button" aria-label="Предыдущие отделки" data-shift="-1">'+chevron+'</button><button type="button" aria-label="Следующие отделки" data-shift="1">'+chevron+'</button></div>':''
  const cells=rows.map(v=>'<button type="button" class="metalChoice" data-variant="'+esc(v.id)+'" aria-label="'+esc(label(v))+'" aria-pressed="'+(v.id===p.id)+'" tabindex="'+(v.id===p.id?0:-1)+'">'+chip(v.color||label(v))+'</button>').join('')
  return '<div class="metalPicker"><div class="metalHead"><div data-size="'+esc(rows.map(label).reduce((a,b)=>a.length>b.length?a:b,title))+'"><span>Цвет и отделка</span><strong aria-live="polite">'+esc(title)+'</strong></div>'+controls+'</div><gt-finishes class="metalStrip" role="group" aria-label="Выберите отделку профиля">'+cells+'</gt-finishes>'+(detail&&sample(p.color)&&!p.exactFinish?'<span class="metalNote">Оттенок на экране может отличаться от образца в шоуруме.</span>':'')+'</div>'
 }
 function prepareEdges(img,a,w,h){
  const toneAt=i=>Math.min(a[i],a[i+1],a[i+2])
  const rim=/gt15-decor(?:ecd053c3575d|fd7b682bee78)\.webp/.test(img.currentSrc)
  if(rim){
   for(let x=Math.round(w*.225);x<w*.904;x++){
    const y0=(.4865+(.5-x/w)*.57735)*h
    const end=Math.round(y0+h*Math.min(.0155,(.905-x/w)*1.15))
    for(let y=Math.round(y0);y<=end;y++){
     const i=4*(y*w+x)
     if(toneAt(i)<231)continue
     const v=224+Math.round(9*(y-y0)/(.016*h))
     a[i]=a[i+1]=a[i+2]=v
    }
   }
  }
  for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
   const i=(y*w+x)*4,d=toneAt(i)
   if(d<229||d>=252||a[i+3]!==255)continue
   const near=Math.min(toneAt(i-4),toneAt(i+4),toneAt(i-w*4),toneAt(i+w*4))
   const far=Math.max(toneAt(i-4),toneAt(i+4),toneAt(i-w*4),toneAt(i+w*4))
   if(far<249)continue
   a[i+3]=Math.min(255,255*(252-d)/Math.max(14,252-near))
  }
 }
 function renderFinish(st){
  const {ctx,out,canvas,crop}=st
  if(st.frame)cancelAnimationFrame(st.frame)
  if(!st.last||reduceMotion.matches||!canvas.isConnected){
   ctx.putImageData(out,0,-crop)
   return
  }
  const {width:w,height:h}=canvas
  const from=canvas.cloneNode(),to=canvas.cloneNode()
  from.getContext('2d').drawImage(canvas,0,0)
  to.getContext('2d').putImageData(out,0,-crop)
  const start=performance.now()
  function tick(now){
   if(!canvas.isConnected)return
   const t=Math.max(0,Math.min(1,(now-start)/165))
   const ease=1-(1-t)**3
   ctx.save()
   ctx.globalCompositeOperation='copy'
   ctx.globalAlpha=1-ease
   ctx.drawImage(from,0,0,w,h)
   ctx.globalCompositeOperation='lighter'
   ctx.globalAlpha=ease
   ctx.drawImage(to,0,0,w,h)
   ctx.restore()
   st.frame=t<1?requestAnimationFrame(tick):0
  }
  st.frame=requestAnimationFrame(tick)
 }
 function stableText(p,text){
  if(!isProfile(p))return esc(text(p))
  const labels=compatibleTiles(p).filter(v=>v.attrs.Формат===p.attrs.Формат).map(text)
  const reserve=labels.reduce((a,b)=>a.length>b.length?a:b,text(p))
  return '<span class="metalCopy" data-reserve="'+esc(reserve)+'"><span>'+esc(text(p))+'</span></span>'
 }
 const cache=new WeakMap()
 function source(img){
  const prior=cache.get(img)
  if(prior?.src===img.currentSrc)return prior
  if(!img.complete||!img.naturalWidth)return
  const side=img.closest('.basketThumb')?170:img.closest('.large,.quickView,.cfSingle')?1000:650
  const scale=Math.min(1,side/Math.max(img.naturalWidth,img.naturalHeight))
  const w=Math.max(1,Math.round(img.naturalWidth*scale)),h=Math.max(1,Math.round(img.naturalHeight*scale))
  const canvas=document.createElement('canvas')
  canvas.className='metalRender'
  canvas.setAttribute('aria-hidden','true')
  canvas.width=w;canvas.height=h
  const ctx=canvas.getContext('2d',{willReadFrequently:true})
  ctx.drawImage(img,0,0,w,h)
  const base=ctx.getImageData(0,0,w,h),a=base.data
  prepareEdges(img,a,w,h)
  const active=[],hist=new Uint32Array(256)
  let border=0,total=0,top=h,bottom=0
  for(let i=0;i<a.length;i+=4){
   const px=i/4,x=px%w,y=Math.floor(px/w)
   const light=(a[i]+a[i+1]*2+a[i+2])>>2
   const dark=Math.min(a[i],a[i+1],a[i+2])
   if(!x||!y||x===w-1||y===h-1){total++;if(dark<239&&a[i+3]>100)border++}
   if(a[i+3]<8||dark>=252&&a[i+3]===255){a[i+3]=0;continue}
   if(dark<226){top=Math.min(top,y);bottom=Math.max(bottom,y)}
   if(dark<247)hist[light]++
   active.push(i)
  }
  if(border>total*.25||active.length<w*h*.002)return
  const count=hist.reduce((n,k)=>n+k,0)
  function quantile(q){
   let sum=0
   for(let j=0;j<256;j++){sum+=hist[j];if(sum>=count*q)return j}
   return 255
  }
  const lo=Math.min(quantile(.015),115),hi=Math.max(quantile(.99),166)
  const pxs=new Uint32Array(active),tone=new Uint8Array(active.length),grain=new Int8Array(active.length)
  for(let j=0;j<pxs.length;j++){
   const i=pxs[j],pos=i/4,x=pos%w,y=Math.floor(pos/w)
   const light=(a[i]+2*a[i+1]+a[i+2])*.25
   const v=Math.max(0,Math.min(1,(light-lo)/(hi-lo)))
   tone[j]=Math.round(255*v)
   grain[j]=Math.round(7*Math.sin((x*.51+y)*3.2)+5*Math.sin((x*.51+y)*1.3)+((Math.imul(pos,2654435761)>>>24)-128)/23)
  }
  const crop=bottom>top?Math.max(0,Math.floor(Math.min(top,h-bottom-1)-h*.045)):0
  const out=ctx.createImageData(w,h)
  if(crop)canvas.height=h-2*crop
  const state={src:img.currentSrc,canvas,ctx,base,pxs,tone,grain,out,crop}
  cache.set(img,state)
  return state
 }
 function paint(img,key){
  const data=sample(key)
  if(!data||!img.isConnected)return
  let st
  try{st=source(img)}catch{return}
  if(!st||st.last===data)return
  const {base,out,canvas,pxs,tone,grain}=st
  const name=normalize(key),gloss=/блест|зеркал|полиров|хром/.test(name)
  const brushed=/браш|антик/.test(name),rough=/муар|песок|тиснен/.test(name)
  const ramp=data.slice(1).map(hex=>[0,2,4].map(i=>parseInt(hex.slice(i,i+2),16)))
  const keys=gloss?[0,52,136,188,222,245,255]:[0,43,103,158,211,242,255]
  const lut=new Uint8ClampedArray(768)
  for(let i=0,k=1;i<256;i++){
   if(i>keys[k])k++
   const t=(i-keys[k-1])/(keys[k]-keys[k-1])
   for(let c=0;c<3;c++){
    const v=ramp[k-1][c]*(1-t)+ramp[k][c]*t
    lut[i*3+c]=v*(.62+.42*i/255)+(gloss?Math.pow(i/255,16)*18:0)
   }
  }
  const a=base.data,b=out.data
  b.set(a)
  for(let j=0;j<pxs.length;j++){
   const i=pxs[j],ix=(a[i+3]<255?Math.min(206,tone[j]):tone[j])*3

   const texture=brushed?grain[j]*.93:rough?((Math.imul(i/4,1597334677)>>>24)-128)*.068:0
   for(let c=0;c<3;c++)b[i+c]=lut[ix+c]+texture
  }
  renderFinish(st)
  st.last=data
  if(!canvas.isConnected)img.after(canvas)
  img.classList.add('metalReady')
 }
 const queue=new Set()
 let frame=0
 function flush(){
  frame=0
  const img=queue.values().next().value
  if(!img)return
  queue.delete(img)
  paint(img,img.dataset.metal)
  if(queue.size)frame=requestAnimationFrame(flush)
 }
 document.addEventListener('load',e=>{
  const img=e.target
  if(!img.matches?.('img[data-metal]')||img.closest('.finishFade'))return
  if(img.closest('.basketThumb,.quickView,.detail')||img.closest('.tilePreview')?.matches(':hover'))paint(img,img.dataset.metal)
  else{queue.add(img);if(!frame)frame=requestAnimationFrame(flush)}
 },true)
 function sync(strip){
  const picker=strip.parentElement
  const max=strip.scrollWidth-strip.clientWidth
  const arrows=picker.querySelector('.metalArrows')
  if(!arrows)return
  arrows.hidden=max<=2
  arrows.firstElementChild.disabled=strip.scrollLeft<2
  arrows.lastElementChild.disabled=strip.scrollLeft>=max-2
 }
 function reveal(strip,el=strip.querySelector('[aria-pressed=true]'),smooth=false){
  if(!el)return
  const r=el.getBoundingClientRect(),s=strip.getBoundingClientRect()
  const delta=r.left<s.left?r.left-s.left-3:r.right>s.right?r.right-s.right+3:0
  if(delta)strip.scrollBy({left:delta,behavior:smooth&&!reduceMotion.matches?'smooth':'instant'})
  sync(strip)
 }
 const touch=matchMedia('(max-width:950px)')
 const panels=new Map(),intersecting=new Set()
 let tracker
 function alignControls(){
  document.body?.classList.toggle('metalClear',intersecting.size>0)
 }
 function trackControls(){
  tracker?.disconnect()
  tracker=null
  intersecting.clear()
  alignControls()
  if(!touch.matches||!panels.size)return
  tracker=new IntersectionObserver(events=>{
   for(const e of events){
    if(e.isIntersecting&&e.target.isConnected)intersecting.add(e.target)
    else intersecting.delete(e.target)
   }
   alignControls()
  },{rootMargin:'-'+Math.max(0,innerHeight-82)+'px 0px 0px 0px'})
  for(const list of panels.values())for(const node of list)tracker.observe(node)
 }
 window.addEventListener('resize',()=>{if(panels.size)trackControls()},{passive:true})
 const resize=new ResizeObserver(entries=>{for(const entry of entries)reveal(entry.target)})
 class FinishStrip extends HTMLElement{
  connectedCallback(){
   resize.observe(this)
   const card=this.closest('.productTile,.detail')
   if(!card)return
   const list=[...card.querySelectorAll('.decorPicker,.qCalc,.basketAdd')]
   panels.set(this,list)
   if(!tracker&&touch.matches)trackControls()
   else for(const node of list)tracker?.observe(node)
  }
  disconnectedCallback(){
   resize.unobserve(this)
   for(const node of panels.get(this)||[]){
    tracker?.unobserve(node)
    intersecting.delete(node)
   }
   panels.delete(this)
   alignControls()
   if(!panels.size)trackControls()
  }
 }
 customElements.define('gt-finishes',FinishStrip)
 document.addEventListener('scroll',e=>{if(e.target.matches?.('.metalStrip'))sync(e.target)},true)
 document.addEventListener('click',e=>{
  const arrow=e.target.closest('.metalArrows [data-shift]')
  if(!arrow)return
  const strip=arrow.closest('.metalPicker').querySelector('.metalStrip')
  strip.scrollBy({left:Number(arrow.dataset.shift)*Math.max(46,strip.clientWidth-48),behavior:reduceMotion.matches?'instant':'smooth'})
 })
 document.addEventListener('keydown',e=>{
  const b=e.target.closest('.metalChoice')
  if(!b||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return
  const nodes=[...b.parentElement.children],i=nodes.indexOf(b)
  const n=e.key==='Home'?0:e.key==='End'?nodes.length-1:i+(e.key==='ArrowRight'?1:-1)
  e.preventDefault()
  nodes[n]?.click()
 })
 function preview(b,on){
  const wrap=b.closest('.tilePreview')
  if(!wrap)return
  const choice=on?b:wrap.querySelector('.metalChoice[aria-pressed=true]')
  if(!choice)return
  const photo=wrap.querySelector('.frames img[data-metal]')
  const p=item(choice.dataset.variant)
  wrap.querySelector('.metalHead strong').textContent=choice.getAttribute('aria-label')
  if(photo&&p?.photos?.[0]===photo.getAttribute('src')){
   queue.delete(photo)
   paint(photo,sample(p.color)?p.color:photo.dataset.metal)
  }
 }
 const leaveTimers=new WeakMap()
 let lastX,lastY,hovered,paintTimer
 for(const type of ['pointermove','pointerout'])document.addEventListener(type,e=>{
  if(e.pointerType!=='mouse')return
  const b=e.target.closest('.metalChoice')
  if(type==='pointerout'){
   if(!b||b!==hovered||b.contains(e.relatedTarget))return
   hovered=null
   clearTimeout(paintTimer)
   const strip=b.closest('.metalStrip')
   clearTimeout(leaveTimers.get(strip))
   leaveTimers.set(strip,setTimeout(()=>{if(b.isConnected)preview(b,false)},90))
   return
  }
  if(e.clientX===lastX&&e.clientY===lastY)return
  lastX=e.clientX;lastY=e.clientY
  if(!b||b===hovered)return
  clearTimeout(paintTimer)
  clearTimeout(leaveTimers.get(b.closest(".metalStrip")))
  if(hovered&&hovered.closest('.metalStrip')!==b.closest('.metalStrip'))preview(hovered,false)
  hovered=b
  paintTimer=setTimeout(()=>{if(b.isConnected&&hovered===b)preview(b,true)},45)
 })
 function restore(from,to){
  const old=from?.querySelector('.metalStrip'),strip=to.querySelector('.metalStrip')
  if(!strip)return
  if(from&&!old)return
  if(old)strip.scrollLeft=old.scrollLeft
  reveal(strip)
 }
 function select(wrap,fresh,button,p){
  const photo=wrap.querySelector('.frames img[data-metal]')
  const target=fresh.querySelector('.frames img[data-metal]')
  if(!photo||!target||photo.getAttribute('src')!==target.getAttribute('src')||!button.matches('.metalChoice'))return false
  if(wrap.querySelectorAll('.frames>.frame').length!==1)return false
  clearTimeout(paintTimer)
  const strip=button.closest('.metalStrip')
  clearTimeout(leaveTimers.get(strip))
  reveal(strip,button,true)
  const prior=strip.querySelector('[aria-pressed=true]')
  if(prior&&prior!==button){
   prior.tabIndex=-1
   prior.setAttribute('aria-pressed','false')
  }
  button.tabIndex=0
  button.setAttribute('aria-pressed','true')
  if(document.activeElement!==button)button.focus({preventScroll:true})
  queue.delete(photo)
  photo.dataset.metal=target.dataset.metal
  photo.alt=target.alt
  paint(photo,p.color)
  const frame=photo.closest('a.frame')
  if(frame){
   frame.setAttribute('href',p.url||target.parentElement.getAttribute('href'))
   frame.setAttribute('aria-label',target.parentElement.getAttribute('aria-label'))
  }
  wrap.dataset.tile=p.id
  wrap.querySelector('.gtShowroomFlag')?.remove()
  if(p.sample)wrap.querySelector('.viewer').insertAdjacentHTML('beforeend',showroomFlag(p))
  wrap.querySelector('.metalHead strong').textContent=button.getAttribute('aria-label')
  const old=wrap.querySelector('select[data-decor]')
  const sizes=fresh.querySelector('select[data-decor]')
  if(old&&sizes){old.replaceChildren(...sizes.childNodes);old.value=p.id}
  wrap.querySelector('[data-variant][hidden]').dataset.variant=p.id
  return true
 }
 return {stableText,picker,photoData,restore,select,chip,isProfile,names:Object.keys(palette)}
})()