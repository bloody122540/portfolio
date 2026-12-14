import {useEffect, useRef, useState} from 'react';
import {projects} from './content';

export const sections={
  hazze: ['Студия', 'Съёмки'],
  'pokolenie-plitki': ['Каталог', 'Интерьеры'],
  fm: ['Услуги', 'Автопарк'],
  baranov: ['О работе', 'Практика'],
  'nike-air-mag': ['Модель', 'Размеры'],
  'fit-studio': ['Новости', 'Вопросы'],
  'leader-classic': ['Инструменты', 'Портфель']
};

export function shot(item,frame,prefix=''){
  const file='./screens/'+prefix+item.slug+['','-a','-b'][frame]+'.webp';
  return window.portfolioAssets?.[file]||file;
}

export function ScreenStrip({item,frame,choose}){
  function navigate(e){
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.stopPropagation();
    e.preventDefault();
    const buttons=[...e.currentTarget.children];
    const index=(buttons.indexOf(e.target)+(e.key==='ArrowRight'?1:2))%3;
    buttons[index].focus({preventScroll:true});
    choose(index);
  }
  return <div className="screen-strip" role="group" onKeyDown={navigate} aria-label={'Экраны проекта '+item.name}>
    {['Главная',...sections[item.slug]].map((label,i)=>
      <button key={i} type="button" onClick={()=>choose(i)} title={label} aria-label={label} aria-pressed={i===frame}>
        <img src={shot(item,i,'mini-')} width="288" height="180" alt="" draggable="false" loading="lazy"/>
      </button>
    )}
  </div>
}

function Preview({item,frame,open,choose}){
  const start=useRef(), suppress=useRef(false);
  const [previous,remember]=useState({item,frame});
  const changed=previous.item!==item||previous.frame!==frame;
  // Only release the old spread once both images in the new one are visible.
  function reveal(e){
    const pair=e.currentTarget.closest('.folio-pair');
    const ready=[...pair.querySelectorAll('img:last-child')].every(img=>img.complete&&img.naturalWidth);
    if(ready)pair.querySelectorAll('img:last-child').forEach(img=>img.classList.add('printed'));
  }

  function begin(e){
    suppress.current=false;
    start.current=e.touches.length===1?e.touches[0]:null;
  }
  function finish(e){
    if(!start.current)return;
    const dx=e.changedTouches[0].clientX-start.current.clientX;
    const dy=e.changedTouches[0].clientY-start.current.clientY;
    if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.5){
      suppress.current=true;
      choose((frame+(dx<0?1:2))%3);
    }
    start.current=null;
  }
  const view=(event,device)=>{
    if(!suppress.current||event.detail===0)open(device);
    suppress.current=false;
  };
  function prints(prefix){
    const src=shot(item,frame,prefix);
    const old=shot(previous.item,previous.frame,prefix);
    return <span>
      {changed&&<img key={old} src={old} alt="" draggable="false" loading="lazy"/>}
      <img key={src} src={src} alt="" draggable="false" loading="lazy" onLoad={reveal}
        onAnimationEnd={e=>{if(prefix&&e.animationName==='phone-in')remember({item,frame})}}/>
    </span>
  }
  return <div className="folio-preview">
    <div className="folio-pair" onTouchStart={begin} onTouchEnd={finish} onTouchCancel={()=>{start.current=null}}>
      <button className="folio-desktop" aria-haspopup="dialog" aria-label={'Смотреть макеты '+item.name} onClick={e=>view(e,0)}>
        {prints('')}
      </button>
      <button className="folio-handset" aria-haspopup="dialog" aria-label={item.name+' на телефоне'} onClick={e=>view(e,2)}>
        {prints('phone-')}
      </button>
    </div>
    <div className="folio-tools">
      <div className="print-label"><ScreenStrip item={item} frame={frame} choose={choose}/><small>{frame?sections[item.slug][frame-1]:"Главная"}</small></div>
      <button className="folio-open" aria-haspopup="dialog" onClick={()=>open(undefined,true)}>Попробовать</button>
    </div>
  </div>
}

export function WorkIndex({show}){
  const [selected,select]=useState(1);
  const [frame,choose]=useState(0);
  const hover=useRef();
  useEffect(()=>()=>clearTimeout(hover.current),[]);
  function preview(e,i){
    if(e.pointerType!=='mouse'||!e.isPrimary||selected===i||hover.current)return;
    hover.current=setTimeout(()=>pick(i),85);
  }
  function cancel(){
    clearTimeout(hover.current);
    hover.current=null;
  }
  function pick(i){
    cancel();
    if(selected!==i){select(i);choose(0)}
  }
  return <section className="page works" id="works" aria-labelledby="works-title">
    <div className="section-title"><h2 id="works-title">Работы</h2><a href="#artist">Об авторе</a></div>
    <div className="archive">
      <ol>{projects.map((item,i)=><li key={item.slug}>
        <button onPointerMove={e=>preview(e,i)} onPointerLeave={cancel} onFocus={()=>pick(i)} onKeyDown={e=>{if(e.key==="ArrowRight"&&matchMedia("(min-width:761px)").matches){e.preventDefault();e.currentTarget.closest(".archive").querySelector(".folio-tools [aria-pressed=true]").focus({preventScroll:true})}}}
          onClick={()=>show(i,selected===i?frame:0)} aria-haspopup="dialog" className={selected===i?'chosen':''}>
          <span className="thumb" aria-hidden="true">
            <img src={shot(item,0,'mini-')} width="288" height="180" loading="lazy" alt=""/>
            <img src={shot(item,0,'phone-')} width="390" height="844" loading="lazy" alt=""/>
          </span>
          <span>{item.name}</span>
        </button>
      </li>)}</ol>
      <Preview item={projects[selected]} frame={frame} choose={choose} open={(device,live)=>show(selected,frame,device,live)}/>
    </div>
  </section>
}
