(()=>{
  const base=new URL('../assets/renovation/',document.currentScript.src)
  const moduleUrl=new URL('room-view.js?v=studio16b',document.currentScript.src)
  const finishes=[['Краска','Обои'],['Керамогранит','Ламинат']]
  const plan=(paper,oak)=>{
    const ground=[['Грунтовка'],['Штукатурка'],['Наливной пол']]
    const walls=paper?[['Шпаклёвка'],['Обойный клей'],['Обои Loymina','linen']]:[['Шпаклёвка'],['Грунтовка'],['Краска Swiss Lake',salonPaint]]
    const floor=oak?[['Подложка'],['Ламинат Quick-Step','oak'],['Плинтус']]:[['Плиточный клей'],['Керамогранит Imola','x-rock-12b'],['Затирка']]
    return [
      ['Голые стены','Запустите показ или выберите кадр под комнатой. Листайте вниз или ведите по фото вправо и влево.',ground],
      ['Ровное основание','Выравниваем стены штукатуркой, пол заливаем самовыравнивающейся смесью.',ground],
      [paper?'Обои с птицами':'Матовая краска',paper?'На стене панно по рисунку Уильяма Морриса. В карточке Loymina обои под лён.':'Красим стены в приглушённый зелёный.',walls],
      [oak?'Дубовый ламинат':'Керамогранит',oak?'Укладываем ламинат на подложку. Завершаем стык пола и стены плинтусом.':'Укладываем керамогранит под камень и заполняем швы. В карточке похожий оттенок Imola X-ROCK Beige.',floor],
      ['Готовая гостиная','Нажмите на метку стены или пола, чтобы посмотреть товар. Сравните отделку днём и вечером.',[walls[2],floor[1],['Смеси и расходники']]]
    ]
  }
  customElements.define('gt-room',class extends HTMLElement{
    connectedCallback(){
      const names=['Бетон','Подготовка','Краска','Плитка','Интерьер']
      this.innerHTML=`<section class="rnPin" aria-labelledby="rnTitle">
        <div class="rnHead"><h2 id="rnTitle">От бетона до интерьера</h2>
        <div class="rnChoices">${finishes.map((set,k)=>`<div class="rnStyles" role="group" aria-label="${k?'Покрытие пола':'Отделка стен'}">${set.map((label,j)=>`<button type="button" data-finish="${k}" data-option="${j}" aria-pressed="${!j}"><i aria-hidden="true"></i>${label}</button>`).join('')}</div>`).join('')}</div></div>
        <div class="rnLayout">
          <div class="rnScene"><img alt="" width="1200" height="800"><canvas width="1200" height="800" aria-hidden="true" hidden></canvas>
          <div class="rnMarks" role="group" aria-label="Материалы в готовой комнате" hidden>
            ${['Стена','Пол'].map((name,k)=>`<button type="button" class="rnMark" data-material="${k}" aria-label="${name}" aria-haspopup="dialog"><span class="rnPlus" aria-hidden="true"></span><span class="rnTip" aria-hidden="true"><b></b><small></small></span></button>`).join('')}
          </div>
          <div class="rnLight" role="group" aria-label="Освещение гостиной" hidden>
            <button type="button" data-light="0" aria-pressed="true"><svg aria-hidden="true" viewBox="0 0 24 24"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></svg>День</button>
            <button type="button" data-light="1" aria-pressed="false"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/></svg>Вечер</button>
          </div>
          <button type="button" class="rnExpand" aria-label="Рассмотреть комнату крупно" title="Рассмотреть крупно" aria-haspopup="dialog"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9V3h6m6 0h6v6m0 6v6h-6m-6 0H3v-6"/></svg></button>
          <button type="button" class="rnCompare" aria-pressed="false" aria-controls="rnCurtain"><svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 2v20M8 5H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h4M16 5h4a1 1 0 0 1 1 1v12a1 1 0 0 1-1 1h-4"/></svg><span>До и после</span></button>
          <div id="rnCurtain" hidden>
            <img class="rnBefore" width="1200" height="800" alt="Гостиная до ремонта" draggable="false">
            <div class="rnDivider" aria-hidden="true"><svg width="44" height="44" viewBox="0 0 44 44" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m18 17-5 5 5 5m8-10 5 5-5 5"/></svg></div>
            <input type="range" min="0" max="100" value="44" aria-label="Доля комнаты до ремонта">
            <span>До ремонта</span><span>После ремонта</span>
          </div>
          <div class="rnTag" aria-hidden="true"><i></i><span></span></div><button hidden type="button" class="rnBuy" aria-haspopup="dialog">
            <span class="rnPoint" aria-hidden="true"></span>
            <span class="rnPlate"><span class="rnInfo"><b></b><small></small></span><span class="rnAction"><svg width="17" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M4.5 7.5h15L21 21H3zM8 9V6a4 4 0 0 1 8 0v3"/></svg>Купить</span></span>
          </button>
          <div class="rnSteps" role="group" aria-label="Этапы ремонта">
            <button type="button" class="rnPlay" aria-label="Смотреть ремонт">
              <span class="rnTransport"><svg aria-hidden="true" viewBox="0 0 24 24">
                <path class="rnStart" d="M7 4.9a1.2 1.2 0 0 1 1.8-1l12 7.1a1.16 1.16 0 0 1 0 2l-12 7.1a1.2 1.2 0 0 1-1.8-1Z"/>
                <path class="rnPause" d="M5 4h5v16H5zm9 0h5v16h-5z"/>
                <path class="rnReplay" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" d="M3.5 10a8.6 8.6 0 1 1 1.7 7M3.5 4.5V10H9"/>
              </svg></span>
              <span class="rnPlayText">Смотреть</span>
            </button>
            <div class="rnTrack">
              <input type="range" min="0" max="400" value="0" step="1" aria-label="Ход ремонта">
              ${names.map((n,i)=>`<button type="button" data-phase="${i}" aria-label="Этап ${i+1}. ${n}"><span class="rnShot"><img alt="" decoding="async" draggable="false" width="320" height="213"></span><span class="rnName">${n}</span></button>`).join('')}
            </div>
          </div></div>
          <div class="rnDetails"><div aria-live="polite" aria-atomic="true"><div class="rnCount"></div><h3></h3></div><p></p><div class="rnOrder"><div class="rnOrderTitle">Материалы этапа <span></span></div><ul aria-label="Материалы для проекта"></ul></div>
          <button type="button" data-consult>Связаться с продавцом</button></div>
        </div></section>`
      const one=q=>this.querySelector(q),all=q=>this.querySelectorAll(q)
      const pin=one('.rnPin'),img=one('img'),canvas=one('canvas'),scene=one('.rnScene')
      const controller=this.controller=new AbortController(),signal=controller.signal
      const motion=matchMedia('(prefers-reduced-motion: reduce)')
      const pics={}
      let oak=0,paper=0,night=0,steps=plan(0,0),phase=-1,active=false,frame=0,top=0,draw,started=false
      let manual=0,current=null,time=0,checked=-1,slow=0,starting=false
      const reduced=()=>motion.matches||!!navigator.connection?.saveData
      const moving=()=>!reduced()&&!!(draw||starting)
      const thresholds=[[0,0,0],[.075,.23,.62],[.075,.15,.23],[.075,.22,.89],[.17,.43,.94]]
      const tag=one('.rnTag'),label=one('.rnTag span'),count=one('.rnOrderTitle span')
      const masks={}
      const light=one('.rnLight'),rail=one('.rnSteps input')
      const selection=()=>finishes[0][paper]+' · '+finishes[1][oak]
      const combination=()=>paper*2+oak
      const modes=['stone','olive','morris','oak']
      const recent=new Set()
      function keepSelection(){
        const key=combination()
        recent.delete(key)
        recent.add(key)
        if(recent.size<=2)return
        const first=recent.values().next().value
        recent.delete(first)
        delete masks[first]
        for(const file of Object.keys(pics)){
          if(file.startsWith(modes[first])&&!file.endsWith('.png')&&!/^stone[01]\./.test(file))delete pics[file]
        }
      }
      keepSelection()
      signal.addEventListener('abort',()=>{
        cancelAnimationFrame(frame)
        clearTimeout(playTimer)
        one('.rnOld')?.remove()
      },{once:true})
      const chapters=[...all('[data-phase]')]
      const play=one('.rnPlay'),playText=one('.rnPlayText')
      let travel=null,playing=false,lastTick=0,dwell=0,position=0,parked=null,playTimer=0
      function thumbnails(){
        names[2]=paper?'Обои':'Краска'
        names[3]=oak?'Ламинат':'Плитка'
        chapters.forEach((button,j)=>{
          button.querySelector('.rnName').textContent=names[j]
          button.setAttribute('aria-label',`Этап ${j+1}. ${names[j]}`)
          if(!active)return
          const id=(j<2?'stone':modes[combination()])+(j===4?(night?'Night':'4-4'):j)
          const thumb=button.querySelector('img')
          const url=new URL('frames/'+id+'.webp?v=1',base).href
          if(thumb.src!==url)thumb.src=url
        })
      }
      function transport(){
        const state=playing?'pause':position>=3.995?'replay':position>.005?'resume':'start'
        if(play.dataset.state===state)return
        play.dataset.state=state
        const title={start:'Смотреть ремонт',resume:'Продолжить показ',replay:'Повторить ремонт',pause:'Пауза'}[state]
        playText.textContent={start:'Смотреть',resume:'Продолжить',replay:'Повтор',pause:'Пауза'}[state]
        play.setAttribute('aria-label',title)
        play.title=title
      }
      function pause(){
        travel=null
        if(!playing)return
        playing=false
        clearTimeout(playTimer)
        parked=position
        lastTick=0
        transport()
      }
      function togglePlay(){
        if(playing)return pause()
        travel=null
        if(comparing)comparison(false)
        position=position>=3.995?0:position
        playing=true
        parked=null
        lastTick=0
        dwell=position===0?550:0
        transport()
        update()
      }
      function advance(now,rect){
        const next=Math.min(4,Math.floor(position)+1)
        const still=!moving()
        const ready=prepare(position,next)&&(!starting||still)
        const dt=lastTick?Math.min(dwell>0?120:64,now-lastTick):0
        lastTick=ready||dwell>0?now:0
        if(dwell>0)dwell-=dt
        else if(ready){
          position=still?next:Math.min(next,position+dt/[0,2650,3430,4120,6200][next])
          if(position===next)dwell=still?2400:420
        }
        syncPosition(position,rect)
        if(position>=4)pause()
        else if(dwell>0){
          clearTimeout(playTimer)
          playTimer=setTimeout(update,Math.min(100,dwell))
        }else if(ready)update()
        return position
      }
      for(const event of ['touchstart','pointerdown']){
        window.addEventListener(event,e=>{if(!e.composedPath().includes(play))pause()},{signal,passive:true,capture:true})
      }
      window.addEventListener('wheel',pause,{signal,passive:true,capture:true})
      window.addEventListener('touchmove',pause,{signal,passive:true,capture:true})
      window.addEventListener('keydown',e=>{
        if(!e.composedPath().includes(play)||!['Enter',' '].includes(e.key))pause()
      },{signal})
      window.addEventListener('blur',pause,{signal})
      window.addEventListener('click',e=>{
        if(e.target.closest?.('a[data-section]'))pause()
      },{signal,capture:true})
      window.addEventListener('popstate',()=>{
        pause()
        parked=null
        if(comparing)comparison(false)
        update()
      },{signal})
      document.addEventListener('visibilitychange',()=>{
        time=0
        if(document.hidden){
          pause()
          cancelAnimationFrame(frame)
          frame=0
          if(lighting)lighting.tick=0
        }else update()
      },{signal})
      const stops=[0,.82,1.78,2.89,4]
      const shape=u=>u-.036*Math.sin(2*Math.PI*u)-.024*Math.sin(4*Math.PI*u)
      function frameAt(offset){
        if(offset<=0)return 0
        if(offset>=4)return 4
        const i=stops.findIndex(stop=>stop>offset)-1
        return i+shape((offset-stops[i])/(stops[i+1]-stops[i]))
      }
      function offsetAt(value){
        const i=Math.floor(value)
        if(value===i)return stops[i]
        let lo=0,hi=1
        for(let n=0;n<13;n++){
          const mid=(hi+lo)/2
          if(shape(mid)<value-i)lo=mid
          else hi=mid
        }
        return stops[i]+(lo+hi)*.5*(stops[i+1]-stops[i])
      }
      let velocity=0
      function syncPosition(value,rect){
        velocity=0
        manual=value
        if(innerHeight<=520)return
        const dest=scrollY+rect.top-top+(rect.height-pin.offsetHeight)*(offsetAt(value)+.15)/4.5
        if(Math.abs(dest-scrollY)>.5)scrollTo({top:dest,behavior:'instant'})
      }
      function follow(now,rect){
        const {from,to,duration}=travel
        if(!travel.requested&&moving()){
          prepare(from,to)
          travel.requested=true
        }
        const elapsed=travel.elapsed+(travel.tick?Math.min(48,now-travel.tick):0)
        const t=moving()?Math.min(1,elapsed/duration):1
        const ease=t*t*(3-2*t)
        const value=t===1?to:from+(to-from)*ease
        if(moving()&&(starting||!prepare(travel.value,value))){
          travel.tick=0
          return travel.value
        }
        travel.tick=now
        travel.elapsed=elapsed
        travel.value=value
        syncPosition(value,rect)
        if(t===1){parked=to;travel=null}
        else update()
        return value
      }
      function seek(v,instant=false){
        pause()
        if(comparing)comparison(false)
        parked=null
        const from=current??position,distance=Math.abs(from-v)
        if(!instant&&moving()&&distance>.03){
          const duration=distance>1.01?Math.min(1900,1250+(distance-1)*300):Math.max(380,distance*(v===4?2000:1250))
          travel={from,to:v,value:from,duration,tick:0,elapsed:0}
        }else{
          parked=v
          syncPosition(v,pin.parentElement.getBoundingClientRect())
        }
        update()
      }
      rail.addEventListener('input',()=>{
        const value=rail.valueAsNumber/100
        const nearest=Math.round(value)
        seek(Math.abs(value-nearest)<.06?nearest:value,true)
      },{signal})
      rail.addEventListener('keydown',e=>{
        if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return
        e.preventDefault()
        const direction=e.key==='ArrowRight'||e.key==='ArrowUp'?1:-1
        seek(Math.max(0,Math.min(4,Math.round(rail.valueAsNumber/100)+direction)),true)
      },{signal})
      const compare=one('.rnCompare'),curtain=one('#rnCurtain'),slider=one('#rnCurtain input')
      let comparing=false,startY=0,lastDraw=null,drag=null
      img.draggable=false
      scene.addEventListener('pointerdown',e=>{
        if(comparing||!e.isPrimary||e.button!==0||!(e.target===img||e.target===canvas))return
        drag={id:e.pointerId,x:e.clientX,y:e.clientY,start:current??position,width:scene.clientWidth,moving:false}
        scene.setPointerCapture(e.pointerId)
      },{signal})
      scene.addEventListener('pointermove',e=>{
        if(drag?.id!==e.pointerId)return
        const dx=e.clientX-drag.x,dy=e.clientY-drag.y
        if(!drag.moving){
          if(Math.max(Math.abs(dx),Math.abs(dy))<7)return
          if(Math.abs(dx)<Math.abs(dy)){
            scene.releasePointerCapture(e.pointerId)
            drag=null
            return
          }
          drag.moving=true
          scene.classList.add('rnDragging')
        }
        const v=Math.max(0,Math.min(4,drag.start+dx*4/drag.width))
        seek(v,true)
      },{signal})
      scene.addEventListener('lostpointercapture',e=>{
        if(drag?.id!==e.pointerId)return
        const moved=drag.moving
        drag=null
        scene.classList.remove('rnDragging')
        if(moved&&Math.abs(manual-Math.round(manual))<.075)seek(Math.round(manual),true)
      },{signal})
      function split(){
        curtain.style.setProperty('--split',slider.value+'%')
        const boundary=curtain.clientWidth*slider.valueAsNumber/100
        const labels=curtain.querySelectorAll('span')
        labels[0].hidden=boundary<curtain.clientWidth*.04+125
        labels[1].hidden=curtain.clientWidth-boundary<curtain.clientWidth*.04+150
        slider.setAttribute('aria-valuetext',`До ремонта ${slider.value}%, после ремонта ${100-slider.value}%`)
      }
      slider.addEventListener('input',split,{signal})
      function comparison(on){
        comparing=on
        lastDraw=null
        compare.setAttribute('aria-pressed',String(on))
        one('.rnCompare span').textContent=on?'К этапам':'До и после'
        if(on){
          startY=scrollY
          split()
          picture(0)
          picture(4,night)
        }else{
          if(document.activeElement===slider)compare.focus({preventScroll:true})
          curtain.hidden=true
          scene.classList.remove('rnSplit')
          current=null
        }
        update()
      }
      this.addEventListener('keydown',e=>{
        if(comparing&&e.key==='Escape')comparison(false)
      },{signal})
      function showSplit(){
        const before=picture(0),after=picture(4,night)
        if(!before||!after){
          if(resource(0).failed||resource(4,night).failed)comparison(false)
          return
        }
        present(4)
        check(4)
        canvas.hidden=true
        display(after)
        if(one('.rnBefore').src!==before.src)one('.rnBefore').src=before.src
        if(curtain.hidden){
          curtain.hidden=false
          split()
          scene.classList.add('rnSplit')
          if(document.activeElement===compare)slider.focus({preventScroll:true})
        }
      }
      const buy=one('.rnBuy')
      const marks=one('.rnMarks'),spots=[...all('.rnMark')]
      const details=one('.rnDetails'),heading=one('h3'),copyText=one('.rnDetails p')
      const priceOf=product=>product.price>0?basketMoney(product.price)+(product.unit?' / '+product.unit:''):'Цена по запросу'
      function setSpots(){
        spots.forEach((button,k)=>{
          const [name,id]=steps[4][2][k]
          const product=item(id)
          button.hidden=!product
          if(!product)return
          const price=priceOf(product)
          const title=id==='linen'?'Обои Loymina · Лён':name
          button.querySelector('b').textContent=title
          button.querySelector('small').textContent=price
          button.setAttribute('aria-label',(k?'Пол. ':'Стена. ')+title+'. '+price+'. Открыть товар')
        })
      }
      function alignSpots(){
        const width=img.clientWidth,height=img.clientHeight
        const w=Math.max(width,height*1.5),h=w/1.5
        const cropped=h-height
        const limit=(h*.47-30)*100/Math.max(1,cropped)
        if(limit<82)scene.style.setProperty('--rnCrop',limit+'%')
        else scene.style.removeProperty('--rnCrop')
        const align=parseFloat(getComputedStyle(img).objectPosition.split(' ')[1])/100
        const left=(w-width)*.3,above=(h-height)*align
        const wallY=Math.min(.469,Math.max(.4,(above+height*.36)/h))
        const positions=[[.39,wallY],[.111,.877]]
        positions.forEach(([u,v],k)=>{
          spots[k].style.left=Math.max(26,Math.round(u*w-left))+'px'
          spots[k].style.top=Math.max(27,Math.min(height-26,Math.round(v*h-above)))+'px'
        })
      }
      let offer=null,lastPos=-1,lastPhase=-1,lastCaption=''
      function showOffer(value){
        const material=value>=1.32&&value<2.07?steps[2][2][2]:value>=2.52&&value<3.07?steps[3][2][1]:null
        const id=material?.[1]||null
        if(offer===id)return
        offer=id
        const product=id&&item(id)
        buy.hidden=!product
        tag.hidden=!!product
        if(!product)return

        buy.dataset.surface=id===salonPaint||id==='linen'?'wall':'floor'
        const price=priceOf(product)
        const surface=buy.dataset.surface==='floor'?1:0
        const chip=one('[data-finish="'+surface+'"][aria-pressed="true"] i')
        if(chip)buy.style.setProperty('--finishChip',getComputedStyle(chip).background)
        one('.rnInfo b').textContent=id==='linen'?'Loymina · Лён':material[0]
        one('.rnInfo small').textContent=price
        buy.setAttribute('aria-label',`Купить. ${material[0]}. ${price}. Открыть карточку товара`)
      }
      const hints=[[],['Подготовка','Стены','Пол'],['Основа','Подготовка','Покрытие'],['Основа','Покрытие','Завершение'],['Стены','Пол','Расходники']]
      function check(value){
        showOffer(value)
        const showMarks=phase===4&&value>=3.975&&!comparing
        if(marks.hidden===showMarks)marks.hidden=!showMarks
        if(phase===4){
          const ready=value>=3.96
          if(heading.textContent!==(ready?steps[4][0]:'Мебель и свет')){
            heading.textContent=ready?steps[4][0]:'Мебель и свет'
            copyText.textContent=ready?steps[4][1]:'Расстилаем ковёр, расставляем мебель и настраиваем освещение.'
          }
        }
        const local=value-phase+1
        const n=phase===0?0:thresholds[phase].filter(t=>t<=local+.001).length
        if(checked!==n){
          checked=n
          const rows=all('.rnOrder li')
          rows.forEach((row,j)=>{
            const waiting=phase>0&&j>=n
            row.classList.toggle('rnDone',j<n)
            row.classList.toggle('rnNext',waiting)
            const action=row.querySelector('button')
            if(action)action.disabled=waiting
          })
          count.textContent=n+' из 3'
          const material=steps[phase][2][Math.max(0,n-1)]
          label.textContent=phase===0?'Листайте вниз':phase===4?(n===3?'Готовая гостиная':'Мебель и свет'):material[0]
          tag.dataset.tone=phase===0?'start':phase===4?'finish':material[1]||'mix'
          if(n===3&&phase===3){
            label.textContent=steps[phase][2][1][0]
            tag.dataset.tone=steps[phase][2][1][1]
          }
        }
        if(phase===4&&value<3.96){
          const action=local<.135?'Свет и декор':local<.30?'Ковёр':local<.55?'Диван':local<.70?'Журнальный столик':local<.81?'Пуф':local<.95?'Детали интерьера':'Готовая гостиная'
          if(label.textContent!==action)label.textContent=action
        }
        if(label.textContent!==lastCaption){
          lastCaption=label.textContent
          if(!motion.matches&&!offer&&value<3.96){
            label.getAnimations().forEach(effect=>effect.cancel())
            label.animate([{opacity:.18,transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:215,easing:'ease-out'})
          }
        }
        if(!playing)position=value
        transport()
        const pos=Math.round(value*100)
        if(rail.valueAsNumber!==pos)rail.value=String(pos)
        if(pos!==lastPos||phase!==lastPhase){
          rail.style.setProperty('--pos',(pos/4)+'%')
          rail.setAttribute('aria-valuetext',names[phase]+', '+Math.round(value*25)+'%')
          details.style.setProperty('--rnProgress',pos/400)
          lastPos=pos
          lastPhase=phase
        }
        light.hidden=value<3.96
        if(!light.hidden)tag.hidden=true
        else if(!offer)tag.hidden=false
      }
      let x=0,y=0,tx=0,ty=0
      const update=()=>{if(active&&!frame&&!signal.aborted&&!document.hidden)frame=requestAnimationFrame(render)}
      const layer=(file,wall,wood)=>{
        const id=(file.endsWith('.png')?(wall?'oak':'stone'):modes[wall*2+wood])+file
        if(pics[id])return pics[id]
        const pic=new Image()
        pic.decoding='async'
        const abort=()=>pic.removeAttribute('src')
        signal.addEventListener('abort',abort,{once:true})
        const decode=async url=>{
          pic.src=new URL(url,base)
          const timeout=setTimeout(abort,10000)
          try{await pic.decode()}finally{clearTimeout(timeout)}
          return pic
        }
        const entry=pics[id]=decode(id+'?v=atelier1').catch(error=>{
          if(signal.aborted||!/^(?:[0-3]|4-4|Night)\.webp$/.test(file))throw error
          return decode('frames/'+id+'?v=1')
        })
        const finish=()=>{
          signal.removeEventListener('abort',abort)
          if(pics[id]===entry)update()
        }
        entry.then(image=>{entry.image=image;finish()},()=>{entry.failed=true;finish()})
        return entry
      }
      const resource=(i,evening=0)=>layer(i===4?(evening?'Night.webp':'4-4.webp'):i+'.webp',i>1?paper:0,i>1?oak:0)
      function picture(i,evening=0){
        const item=resource(i,evening)
        if(item.failed&&evening){
          setLight(0)
          return resource(i).image
        }
        return item.image
      }
      function furniture(){
        const variant=combination()
        if(!(variant in masks)){
          const pending=masks[variant]=[]
          const finish=parts=>{
            if(signal.aborted||masks[variant]!==pending)return
            masks[variant]=parts
            update()
          }
          Promise.all(['-cut4.png','4-set.webp','4-2.webp','-cut2.png'].map(file=>layer(file,paper,oak))).then(finish,()=>finish(false))
        }
        return masks[variant]
      }
      function prepare(from,to){
        const low=Math.min(from,to),high=Math.max(from,to)
        const animated=moving()
        let ready=true
        const need=(i,evening=0)=>{
          const entry=resource(i,evening)
          if(!entry.image&&!entry.failed)ready=false
        }
        if(animated){
          for(let i=Math.floor(low);i<=Math.ceil(high);i++)need(i)
          if(low<2.36&&high>=2)need(1)
          if(high>3&&low<4&&furniture()?.length===0)ready=false
        }else need(Math.round(to),night&&Math.round(to)===4)
        if(animated&&(night&&high>=3.96||lighting&&low>=3.96)){
          need(4,1)
          if(resource(4,1).failed){lighting=null;setLight(0)}
        }
        return ready
      }
      function warm(value){
        if(!moving())return
        if(value<1)picture(1)
        if(value>.48&&value<2)picture(2)
        if(value>1.45&&value<3)picture(3)
        if(value>2.32){
          picture(4)
          if(value<4)furniture()
          if(night)picture(4,1)
        }
      }
      let lighting=null
      function setLight(value){
        if(night===value)return
        const from=lighting?.level??night
        const animate=draw&&!reduced()&&!comparing&&current>=3.96&&!resource(4,value).failed&&!resource(4,1).failed
        lighting=animate?{from,level:from,tick:0,elapsed:0}:null
        if(animate&&current<4)seek(4,true)
        night=value
        thumbnails()
        fade=!animate
        all('[data-light]').forEach((el,j)=>el.setAttribute('aria-pressed',j===night))
        update()
      }
      function illuminate(now,progress){
        if(!draw||reduced()||comparing||progress<3.96){
          lighting=null
          return false
        }
        if(!lighting&&(!night||progress===4))return false
        const day=picture(4),dusk=picture(4,1)
        if(!day||!dusk){lighting=null;return false}
        let amount=(progress-3.96)*25
        if(lighting){
          if(lighting.tick)lighting.elapsed+=Math.min(64,now-lighting.tick)
          lighting.tick=now
          const duration=Math.max(260,1320*Math.abs(night-lighting.from))
          const t=Math.min(1,lighting.elapsed/duration)
          if(t===1){lighting=null;return false}
          lighting.level=lighting.from+(night-lighting.from)*t
          amount=lighting.level
          update()
        }
        lastDraw=null
        canvas.hidden=!draw(day,dusk,4+Math.min(.99999,Math.max(0,amount)),0,0,0)
        return !canvas.hidden
      }
      let fade=false
      function display(pic){
        if(!pic)return
        if(pic.src===img.src){fade=false;return}
        const animate=fade&&img.src&&!reduced()
        fade=false
        if(animate){
          const prior=img.cloneNode(false)
          prior.alt=''
          dissolve(prior)
        }
        img.src=pic.src
      }
      function dissolve(prior){
        one('.rnOld')?.remove()
        prior.className='rnOld'
        prior.setAttribute('aria-hidden','true')
        prior.style.pointerEvents='none'
        canvas.after(prior)
        const effect=prior.animate([{opacity:1},{opacity:0}],{duration:320,easing:'ease-in-out'})
        effect.onfinish=effect.oncancel=()=>prior.remove()
      }
      function changeFinish(){
        if(!fade||!lastDraw||canvas.hidden||travel||drag||reduced())return
        const [wall,wood,v,px,py,width,a,b,under,parts]=lastDraw
        if(wall===paper&&wood===oak||width!==canvas.width)return
        const prior=document.createElement('canvas')
        prior.width=width
        prior.height=canvas.height
        const ctx=prior.getContext('2d',{alpha:false})
        if(!ctx||!draw(a,b,v,px,py,wood,parts,under,wall))return
        ctx.drawImage(canvas,0,0)
        dissolve(prior)
      }
      let shown=combination()
      function present(i){
        if(phase===i&&shown===combination())return
        if(shown!==combination()){
          shown=combination()
          steps=plan(paper,oak)
          lastCaption=''
          lastPhase=-1
        }
        describe(i)
      }
      function describe(i){
        const enter=phase!==i&&phase>=0&&active&&!motion.matches&&!comparing
        phase=i
        checked=-1
        if(i===4)setSpots()
        if(enter){
          for(const node of [heading,copyText]){
            node.getAnimations().forEach(effect=>effect.cancel())
            node.animate([{opacity:.36,transform:'translateY(7px)'},{opacity:1,transform:'none'}],{duration:285,easing:'cubic-bezier(.15,.72,.26,1)'})
          }
        }
        const [title,copy,items]=steps[i]
        one('.rnCount').textContent=`Гостиная   /   Этап 0${i+1} из 05`
        one('h3').textContent=title
        one('p').textContent=copy
        img.alt=`Визуализация гостиной. ${title}. ${selection()}`
        one('ul').innerHTML=items.map(([name,id],j)=>{
          const available=id&&item(id)
          const line=available
            ?`<button type="button" data-material="${j}" aria-haspopup="dialog"><svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="10" cy="10" r="10"/><path d="m5 10 3.4 3.3L15 6.8" stroke="currentColor" stroke-width="1.8"/></svg>${name}<span>Купить</span></button>`
            :`<div class="rnPlain">${name}</div>`
          return `<li>${line}<span class="rnHint">${hints[i][j]||''}</span></li>`
        }).join('')
        all('[data-phase]').forEach((b,j)=>b.setAttribute('aria-current',j===i?'step':'false'))
      }
      const render=now=>{
        frame=0
        if(!active||signal.aborted||document.hidden)return
        if(comparing&&Math.abs(scrollY-startY)>32)comparison(false)
        if(comparing){lighting=null;return showSplit()}
        const rect=this.getBoundingClientRect()
        this.toggleAttribute('data-pinned',rect.top<=Math.max(top,60)+12 && rect.bottom>top+80)
        if(rect.top>innerHeight||rect.bottom<0){
          pause()
          const cover=picture(rect.top>0?0:4,rect.top<0&&night)
          if(cover&&!img.src)display(cover)
          current=null
          velocity=time=0
          return
        }
        const autoplay=playing||!!travel
        const rawTarget=travel?follow(now,rect):playing?advance(now,rect):innerHeight<=520?manual:frameAt((top-rect.top)/Math.max(1,rect.height-pin.offsetHeight)*4.5-.15)
        if(parked!==null&&Math.abs(rawTarget-parked)>.0015)parked=null
        const target=parked??(Math.abs(rawTarget-Math.round(rawTarget))<.002?Math.round(rawTarget):rawTarget)
        const dt=!time||now-time>160?16:Math.min(64,now-time)
        const animated=moving()
        let value=target
        if(autoplay||current===null||!animated||drag?.moving||parked!==null)velocity=0
        else{
          const distance=target-current
          if(velocity*distance<0)velocity=0
          const rate=.018+Math.min(.014,Math.abs(distance)*.016)
          const decay=Math.exp(-rate*dt)
          const slope=velocity-rate*distance
          const rest=(distance-slope*dt)*decay
          velocity=(velocity-rate*slope*dt)*decay
          if(rest*distance<=0||Math.abs(rest)<.0015){
            velocity=0
          }else value=target-rest
        }
        const ready=prepare(value,value)
        warm(target)
        if(!ready||starting&&animated&&value>0&&value<4){
          velocity=time=0
          if(!img.src&&canvas.hidden)display(picture(0))
          return
        }
        if(value!==target)update()
        if(draw&&current!==null&&value!==current&&canvas.width>800){
          const elapsed=now-time
          slow=elapsed>34&&elapsed<160?slow+1:Math.max(0,slow-1)
          if(slow>=6&&value>0&&value<3.96){
            canvas.width=Math.max(800,Math.round(canvas.width*.76))
            canvas.height=Math.round(canvas.width*2/3)
            slow=0
          }
        }
        current=value
        time=now
        const i=animated?Math.max(0,Math.ceil(value-.07)):Math.round(value)
        present(i)
        check(animated?value:i)
        const evening=night&&(value>=3.96||(!animated&&i===4))
        if(illuminate(now,value))return
        const nearest=Math.round(value)
        const pic=picture(nearest,evening)
        const parts=value>3&&value<4?masks[combination()]:null
        const under=animated&&value>=2&&value<2.36?picture(1):null
        const a=animated?picture(Math.floor(value)):null,b=animated?picture(Math.ceil(value)):null
        if(!animated||value===0||value===4||evening||!a||!b||parts===false){
          lastDraw=null
          const still=pic||a||b||picture(nearest>0?nearest-1:1)
          if(still){display(still);canvas.hidden=true}
          return
        }
        const followPointer=1-Math.exp(-dt/72)
        x+=(tx-x)*followPointer
        y+=(ty-y)*followPointer
        if(Math.abs(x-tx)+Math.abs(y-ty)<.008){x=tx;y=ty}
        const signature=[paper,oak,value,x,y,canvas.width,a,b,under,parts]
        if(lastDraw&&signature.every((v,k)=>lastDraw[k]===v))return
        changeFinish()
        fade=false
        lastDraw=signature
        canvas.hidden=!draw(a,b,value,x,y,oak,parts,under,paper)
        if(pic&&img.src!==pic.src)img.src=pic.src
        if(Math.abs(x-tx)+Math.abs(y-ty)>.005)update()
      }
      const resize=()=>{
        const bar=document.querySelector('body>header')
        const small=bar.querySelector('.smallNav').offsetHeight
        const gap=(small||bar.offsetHeight)+16
        top=Math.max(0,Math.min(gap,innerHeight-pin.offsetHeight-8))
        this.style.setProperty('--pin',top+'px')
        if(comparing)split()
        alignSpots()
        update()
      }
      this.resize=new ResizeObserver(resize)
      this.resize.observe(pin)
      this.resize.observe(img)
      this.resize.observe(document.querySelector('body>header'))
      const nextPaint=()=>new Promise(resolve=>requestAnimationFrame(resolve))
      const startView=(cover=0)=>{
        if(!active||started||reduced()||signal.aborted)return
        started=starting=true
        import(moduleUrl).then(async({prepareView,createView})=>{
          if(signal.aborted)return
          if(!img.src){
            const poster=await resource(cover,cover===4&&night).catch(()=>null)
            if(signal.aborted)return
            if(!img.src)display(poster)
          }
          await nextPaint()
          await nextPaint()
          while(active&&!signal.aborted&&!reduced()&&!travel&&!playing&&document.documentElement.classList.contains('gtScrolling'))await nextPaint()
          if(signal.aborted||reduced()||!active){started=false;return}
          canvas.width=Math.min(1360,Math.max(700,Math.round(scene.clientWidth*Math.min(Math.max(1.3,devicePixelRatio),1.7))))
          canvas.height=Math.round(canvas.width*2/3)
          const renderer=await (prepareView||createView)(canvas)
          if(signal.aborted){renderer?.dispose?.();return}
          draw=renderer
        }).catch(()=>{draw=null}).finally(()=>{
          starting=false
          update()
        })
      }
      this.release=()=>{
        draw?.dispose?.()
        if(draw)canvas.getContext('webgl')?.getExtension('WEBGL_lose_context')?.loseContext()
        draw=lastDraw=null
      }
      this.watch=new IntersectionObserver(([entry])=>{
        if(signal.aborted)return
        active=entry.isIntersecting
        if(active){
          const above=entry.boundingClientRect.bottom<0
          picture(above?4:0,above&&night)
          thumbnails()
          startView(above?4:0)
        }
        else{pause();current=null;time=velocity=0}
        update()
      },{rootMargin:'360px 0px'})
      this.watch.observe(this)
      const changeMotion=()=>{startView();update()}
      motion.addEventListener('change',changeMotion,{signal})
      navigator.connection?.addEventListener('change',changeMotion,{signal})
      window.addEventListener('scroll',update,{passive:true,signal})
      window.addEventListener('resize',resize,{signal})
      canvas.addEventListener('webglcontextlost',e=>{
        e.preventDefault()
        draw=lastDraw=null
        update()
      },{signal})
      canvas.addEventListener('webglcontextrestored',()=>{
        started=false
        startView()
      },{signal})
      scene.addEventListener('pointermove',e=>{
        if(drag||e.pointerType!=='mouse'||!draw||comparing||playing||travel||e.target.closest('.rnSteps')||!current||current===4||motion.matches)return
        const r=scene.getBoundingClientRect()
        tx=1-2*(e.clientX-r.left)/r.width
        ty=2*(e.clientY-r.top)/r.height-1
        update()
      },{signal})
      scene.addEventListener('pointerleave',()=>{tx=ty=0;update()},{signal})
      this.addEventListener('click',async e=>{
        const button=e.target.closest('button')
        if(!button)return
        if(button===play)return togglePlay()
        pause()
        const d=button.dataset
        if(button.classList.contains('rnExpand')){
          const title=plan(paper,oak)[phase][0]
          const at=phase
          const state=combination()
          const evening=night&&at===4&&!light.hidden
          const pic=await resource(at,evening).catch(()=>null)
          if(!pic||signal.aborted||at!==phase||combination()!==state||dialog.open)return
          const source=pic.src
          const samples=[]
          if(paper&&phase>=2)samples.push(['Рисунок обоев','Уильям Моррис · Земляничный вор, 1883',[5]])
          if(!oak&&phase>=3)samples.push(['Фактура плитки','Оттенки Imola X-ROCK · 60 × 120 см',[1,2,3,4]])
          const caption=title+' · '+selection()+(evening?' · Вечер':'')
          const toggle=samples.map(([label],j)=>`<button type="button" class="rnSample" data-detail="${j}" aria-pressed="false" aria-controls="rnSampleView">${label}</button>`).join('')
          modal(`<figure class="rnDetailPhoto"><div class="rnViewport" id="rnViewport" role="region" aria-label="Детали интерьера" tabindex="-1"><div class="rnContent"><img src="${source}" alt="${title}. ${selection()}" width="1536" height="1024" draggable="false"><div id="rnSampleView" hidden></div></div></div><button class="rnZoom" type="button" aria-controls="rnViewport" aria-label="Увеличить вдвое" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" width="21" height="21" aria-hidden="true"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M6.5 10h7"/><path class="rnPlus" d="M10 6.5v7"/></svg></button><figcaption id="rnPhotoTitle" aria-live="polite">${caption}</figcaption><div class="rnTools">${toggle}</div></figure>`)
          const viewport=dialog.querySelector('.rnViewport')
          const zoom=dialog.querySelector('.rnZoom')
          let enlarged=false,drag=null,moved=false
          const magnify=(next,fx=.5,fy=.5)=>{
            enlarged=next
            zoom.setAttribute('aria-pressed',String(next))
            zoom.setAttribute('aria-label',next?'Вернуть исходный размер':'Увеличить вдвое')
            viewport.classList.toggle('rnEnlarged',next)
            viewport.tabIndex=next?0:-1
            viewport.scrollLeft=next?(fx*2-.5)*viewport.clientWidth:0
            viewport.scrollTop=next?(fy*2-.5)*viewport.clientHeight:0
          }
          zoom.addEventListener('click',()=>{
            magnify(!enlarged)
            if(enlarged)viewport.focus({preventScroll:true})
          })
          viewport.addEventListener('pointerdown',e=>{
            moved=false
            if(!enlarged||e.button!==0||e.pointerType!=='mouse')return
            drag={id:e.pointerId,x:e.clientX,y:e.clientY,left:viewport.scrollLeft,top:viewport.scrollTop}
            viewport.setPointerCapture(e.pointerId)
          })
          viewport.addEventListener('pointermove',e=>{
            if(!drag||drag.id!==e.pointerId)return
            const dx=drag.x-e.clientX,dy=drag.y-e.clientY
            if(Math.abs(dx)+Math.abs(dy)>4)moved=true
            if(moved){
              viewport.scrollLeft=drag.left+dx
              viewport.scrollTop=drag.top+dy
            }
          })
          viewport.addEventListener('lostpointercapture',()=>{drag=null})
          viewport.addEventListener('click',e=>{
            if(moved)return
            const r=viewport.getBoundingClientRect()
            magnify(!enlarged,(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
          })
          viewport.addEventListener('keydown',e=>{
            if(e.key==='Enter'||e.key===' '){
              e.preventDefault()
              magnify(false)
              zoom.focus({preventScroll:true})
            }
          })
          const controls=dialog.querySelectorAll('.rnSample')
          controls.forEach((control,j)=>control.addEventListener('click',()=>{
            magnify(false)
            const view=dialog.querySelector('#rnSampleView')
            const show=control.getAttribute('aria-pressed')!=='true'
            controls.forEach((el,k)=>{
              el.setAttribute('aria-pressed',String(show&&k===j))
              el.textContent=show&&k===j?'Вся комната':samples[k][0]
            })
            view.replaceChildren()
            if(show){
              view.classList.toggle('rnPanel',samples[j][2][0]===5)
              for(const n of samples[j][2]){
                const image=new Image()
                image.decoding='async'
                image.src=n===5?new URL('detail5.webp?v=sun1',base):item('x-rock-12'+['b','w','g','n'][n-1])?.photos?.[1]||''
                image.alt=n===5?'Птицы и земляника на тёмно-синем фоне':'Imola X-ROCK '+['Beige','White','Grey','Black'][n-1]
                view.append(image)
              }
            }
            view.hidden=!show
            viewport.querySelector('.rnContent>img').style.visibility=show?'hidden':''
            dialog.querySelector('#rnPhotoTitle').textContent=show?samples[j][1]:caption
          }))
          dialog.setAttribute('aria-labelledby','rnPhotoTitle')
          dialog.addEventListener('close',()=>{
            if(dialog.getAttribute('aria-labelledby')==='rnPhotoTitle')dialog.removeAttribute('aria-labelledby')
          },{once:true})
          return
        }
        if(button===compare){comparison(!comparing);return}
        if(button===buy){
          if(offer)openQuickView(item(offer))
          return
        }
        if('phase' in d){
          seek(Number(d.phase))
        }else if('light' in d){
          setLight(Number(d.light))
        }else if('finish' in d){
          lighting=null
          const wall=d.finish==='0'
          if(wall)paper=Number(d.option)
          else oak=Number(d.option)
          keepSelection()
          thumbnails()
          fade=shown!==combination()
          all('[data-finish]').forEach(el=>el.setAttribute('aria-pressed',Number(el.dataset.option)===(el.dataset.finish==='0'?paper:oak)))
          if(!comparing&&(current??0)<(wall?1.95:2.96))seek(wall?2:3)
          update()
        }else{
          const product=steps[phase][2][d.material]
          if(product?.[1]&&item(product[1]))return openQuickView(item(product[1]))
          const list=steps.slice(1,4).flatMap(s=>s[2].map(m=>m[0]))
          request('','Подбор материалов')
          document.querySelector('#request textarea').value=`Гостиная. ${selection()}. ${steps[phase][0]}. Прошу подобрать материалы для ремонта. ${product&&product[0]!=='Смеси и расходники'?product[0]:[...new Set(list)].join(', ')}.`
        }
      },{signal})
      thumbnails()
      describe(0)
      check(0)
      resize()
    }
    disconnectedCallback(){
      this.controller.abort()
      this.release?.()
      this.release=null
      this.watch.disconnect()
      this.resize.disconnect()
    }
  })
})()
