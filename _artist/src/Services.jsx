import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import {Flip} from 'gsap/Flip';
import {DrawSVGPlugin} from 'gsap/DrawSVGPlugin';
import {Plus} from '@phosphor-icons/react/dist/csr/Plus';
import {Check} from '@phosphor-icons/react/dist/csr/Check';
import {X} from '@phosphor-icons/react/dist/csr/X';
import {NotePencil} from '@phosphor-icons/react/dist/csr/NotePencil';
import {PaperPlaneTilt} from '@phosphor-icons/react/dist/csr/PaperPlaneTilt';
import {catalog,groups,price,estimate} from './catalog';
import {telegram} from './content';
import {CopyText} from './Stationery';
import {Journey} from './Journey';
import {Swallow} from './Swallow';
import './services.css';

gsap.registerPlugin(Flip,DrawSVGPlugin);
const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const storageKey='av-brief-v1';
export function readSelection(){
  try{
    const ids=JSON.parse(sessionStorage.getItem(storageKey));
    return catalog.filter(s=>Array.isArray(ids)&&ids.includes(s.id));
  }catch{return []}
}

export function PencilMark(){
  const path=useRef();
  useLayoutEffect(()=>{
    if(reduced())return;
    const mark=gsap.fromTo(path.current,{drawSVG:'0%'},{drawSVG:'100%',duration:.52,ease:'power2.out'});
    return ()=>mark.kill();
  },[]);
  return <svg viewBox="0 0 174 51" aria-hidden="true" preserveAspectRatio="none">
    <path ref={path} d="M142 6 C89 -1 4 7 3 28 C1 53 162 56 171 24 Q176 1 77 5 C51 6 22 12 13 17"/>
  </svg>
}

function Order({note,setNote,items,toggle,close,interest,clearInterest,pending,resolve}){
  const dialog=useRef();
  useLayoutEffect(()=>{
    const modal=dialog.current;
    const prev=document.documentElement.style.overflow;
    modal.showModal();
    document.documentElement.style.overflow='hidden';
    return ()=>{modal.close();document.documentElement.style.overflow=prev};
  },[]);
  const summary=estimate(items);
  const formats=items.filter(s=>s.group===1);
  const formatTitle=item=>item.id==='platform'?'онлайн-платформу':item.name.toLocaleLowerCase('ru-RU');
  const delta=pending&&formats.length===1?pending.amount-formats[0].amount:0;
  const draft=['Антон, здравствуйте! Хочу обсудить проект.',
    interest&&'Ориентир: '+interest.name,interest?.url,
    ...items.map(s=>s.name+' ('+price(s.amount,s.monthly)+')'),
    summary.length>0&&'Предварительно '+summary.join(' + ')+'.',
    note.trim(),'Подскажите, пожалуйста, сроки и стоимость.'].filter(Boolean).join('\n');
  return <dialog className="brief" ref={dialog} onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}} aria-labelledby="brief-name">
    <div className="brief-paper">
      <div className="brief-top"><h2 id="brief-name">{pending?'Сравнить варианты':interest&&!items.length?'Обсудить проект':'Моя смета'}</h2><button aria-label="Закрыть смету" onClick={close}><X/></button></div>
      {pending?<div className="compare-plans">
        <p>Выберите формат сайта. Дополнения сохранятся.</p>
        {formats.map(s=><div key={s.id} className="plan-row">
          <div><strong>{s.name}</strong><small>{price(s.amount)} · В смете</small></div>
          {formats.length>1&&<button className="again" aria-label={"Заменить "+s.name+" на "+pending.name} onClick={()=>resolve(s)}>Заменить</button>}
        </div>)}
        <div className="plan-row candidate"><div><strong>{pending.name}</strong><small>{price(pending.amount)} · Новый вариант</small></div></div>
        <p>{pending.description}</p>
        {formats.length===1&&<>
          <p className="difference">Минимальная стоимость {delta>0?'выше':'ниже'} на {Math.abs(delta).toLocaleString('ru-RU')} ₽</p>
          <button className="again send" onClick={()=>resolve(formats[0])}>Выбрать {formatTitle(pending)}</button>
        </>}
        <button className={formats.length===1?'again separate':'again send'} onClick={()=>resolve(null)}>{formats.length===1?'Оставить '+formatTitle(formats[0]):'Оставить как есть'}</button>
        <button className="again separate" onClick={()=>resolve('add')}>Добавить ещё сайт · {price(pending.amount)}</button>
      </div>:<>
      {interest&&<div className="reference-note"><div><small>Понравилась работа</small>{interest.name}</div><button aria-label="Убрать пример" onClick={clearInterest}><X/></button></div>}
      {items.length>0&&<><ul>
        {items.map(s=><li key={s.id}>
          <img alt="" src={'./services/'+s.id+'.webp'}/>
          <span>{s.name}<small>{price(s.amount,s.monthly)}</small></span>
          <button onClick={()=>toggle(s)} aria-label={'Убрать из сметы, '+s.name}><X/></button>
        </li>)}
      </ul>
      <div className="total" aria-live="polite"><small>Предварительно</small>{summary.map(line=><span key={line}>{line}</span>)}</div>
      <p>Цены указаны за базовый объём. Совпадающие работы учту один раз. Точную сумму и сроки согласуем до начала проекта.</p>
      </>}
      {(items.length>0||interest)?<>
      <label className="brief-note">Что важно учесть?
        <textarea value={note} onChange={e=>setNote(e.target.value)} maxLength={420} rows="2" placeholder="Например, показать товары в интерьере"/>
      </label>
      <details className="draft"><summary>Посмотреть сообщение</summary><p>{draft}</p></details>
      <a className="send" target="_blank" rel="noopener noreferrer" href={telegram+'?text='+encodeURIComponent(draft)}>Обсудить в Telegram <PaperPlaneTilt size={21}/></a>
      </>:<p>Выберите нужные услуги в каталоге, чтобы узнать примерную стоимость и подготовить сообщение в Telegram.</p>}
      <div className="brief-end">{(items.length>0||interest)&&<CopyText text={draft} label={items.length?"Копировать смету":"Копировать текст"}/>}<a className="again" href="#prices" onClick={close}>{items.length?'Добавить услуги':'Выбрать услуги'}</a></div>
      </>}
    </div>
  </dialog>
}

function Service({item,selected,toggle,show}){
  const {name,description,id,amount,example,monthly}=item;
  return <article id={'service-'+id} className={'service'+(selected?' picked':'')} data-flip-id={id} aria-label={name}>
    <div className="sheet"
      onPointerMove={e=>{
        if(e.pointerType!=='mouse'||reduced())return;
        const el=e.currentTarget,r=el.parentElement.getBoundingClientRect();
        el.style.setProperty('--tilt-x',((.5-(e.clientY-r.top)/r.height)*4).toFixed(2)+'deg');
        el.style.setProperty('--tilt-y',(((e.clientX-r.left)/r.width-.5)*5).toFixed(2)+'deg');
      }}
      onPointerLeave={e=>{e.currentTarget.style.removeProperty('--tilt-x');e.currentTarget.style.removeProperty('--tilt-y')}}>
      <div className="service-art">
        <img src={'./services/'+id+'.webp'} loading="lazy" decoding="async" alt=""/>
      </div>
      <h3>{name}</h3>
      <b className="fee">{price(amount)}{monthly&&<small>в месяц</small>}</b>
      <p>{description}</p>
      <div className="sheet-line">
      {Number.isInteger(example)&&<button className="example" onClick={()=>show(example,id==="shop"?1:0)} aria-haspopup="dialog" aria-label={id==='shop'?'Пример каталога':'Смотреть пример, '+name}>{id==='shop'?'Пример каталога':'Смотреть пример'}</button>}
        <button className="pick" aria-pressed={selected} aria-label={name+', '+(selected?'убрать из сметы':'добавить в смету')} onClick={e=>toggle(item,e.currentTarget)}>
          {selected?<Check size={18}/>:<Plus size={18}/>} {selected?'В смете':'В смету'}
        </button>
      </div>
    </div>
  </article>
}

export function Services({show,items,setItems,open,setOpen,interest,clearInterest}){
  const [note,setNote]=useState('');
  const [pending,compare]=useState(null);
  function confirm(item){
    if(item.group!==1||items.includes(item)||!items.some(s=>s.group===1))return false;
    compare(item);
    setOpen(true);
    return true;
  }
  function resolve(previous){
    if(previous)setItems(current=>previous==='add'?[...current,pending]:current.map(s=>s===previous?pending:s));
    compare(null);
  }
  const [filter,setFilter]=useState(0);
  const grid=useRef(),toolbar=useRef(),book=useRef(),before=useRef(null);
  const messenger=useRef(),delivery=useRef();
  useEffect(()=>()=>{delivery.current?.kill()},[]);
  const base=items.find(i=>i.group===1);
  const related=base&&({landing:['crm','bot'],company:['crm','care'],shop:['payment','stock','crm'],catalogue:['stock','crm'],platform:['bot','care']}[base.id]);
  const list=catalog.filter(i=>filter===groups.length?related?.includes(i.id):!filter||i.group===filter);
  useEffect(()=>{if(!base&&filter===groups.length)setFilter(0)},[base,filter]);
  useEffect(()=>{
    const reveal=()=>{
      if(!location.hash.startsWith('#service-'))return;
      const id=location.hash.slice(9);
      if(!list.some(s=>s.id===id))setFilter(0);
    };
    window.addEventListener('hashchange',reveal);
    return ()=>window.removeEventListener('hashchange',reveal);
  },[filter]);
  useEffect(()=>{
    try{sessionStorage.setItem(storageKey,JSON.stringify(items.map(s=>s.id)))}catch{}
  },[items]);
  function toggle(item,origin){
    if(confirm(item))return;
    setItems(prev=>prev.includes(item)?prev.filter(s=>s!==item):[...prev,item]);
    if(reduced()||open||!origin)return;
    const bird=messenger.current;
    const count=book.current.querySelector('b');
    delivery.current?.kill();
    gsap.set(bird,{autoAlpha:0});
    bird.classList.remove('flying');
    const timeline=delivery.current=gsap.timeline({onComplete:()=>bird.classList.remove('flying')});
    const a=origin.getBoundingClientRect(),b=count.getBoundingClientRect();
    if(!items.includes(item)&&b.top>=0&&b.bottom<innerHeight){
      bird.classList.add('flying');
      const x=a.x+a.width/2,y=a.y+a.height/2,tx=b.x+b.width/2,ty=b.y+b.height/2;
      const bend=x>innerWidth*.7?-1:1;
      const arc=Math.min(110,innerWidth*.15);
      timeline.set(bird,{xPercent:-50,yPercent:-50,x,y,scale:.32,rotation:-35,autoAlpha:1})
        .to(bird,{duration:.76,ease:'power2.inOut',motionPath:{path:[
          {x:x+bend*arc,y:y-(y-ty)*.43},{x:tx-(tx-x)*.24,y:ty+42},{x:tx,y:ty}
        ],curviness:1.35}})
        .to(bird,{scale:1,rotation:-12,duration:.29},0)
        .to(bird,{scale:.12,autoAlpha:0,duration:.25},.52);
    }
    timeline.fromTo(count,{scale:.8},{scale:1,duration:.42,ease:'back.out(4)',clearProps:'transform'});
  }
  function change(i){
    if(i===filter)return;
    const cards=grid.current.children;
    if(grid.current.getBoundingClientRect().top<toolbar.current.offsetHeight-2){
      window.scrollBy({top:grid.current.getBoundingClientRect().top-toolbar.current.offsetHeight,behavior:'instant'});
    }
    if(!reduced()){
      Flip.killFlipsOf(Array.from(cards));
      const visible=[...cards].filter(c=>c.getBoundingClientRect().top<innerHeight);
      before.current={state:Flip.getState(visible),keys:visible.map(c=>c.dataset.flipId)};
    }
    setFilter(i);
  }
  useLayoutEffect(()=>{
    const cards=Array.from(grid.current.children);
    const prev=before.current;
    before.current=null;
    if(reduced())return;
    const ctx=gsap.context(()=>{
      if(prev){
        const common=cards.filter(c=>prev.keys.includes(c.dataset.flipId));
        if(common.length)Flip.from(prev.state,{targets:common,duration:.73,ease:'sine.inOut',scale:false});
      }
    },grid);
    const watch=new IntersectionObserver(entries=>{
      const added=entries.filter(e=>e.isIntersecting).map(e=>e.target);
      added.forEach(el=>watch.unobserve(el));
      if(!added.length||reduced())return;
      ctx.add(()=>{
        gsap.fromTo(added.map(el=>el.firstElementChild),{opacity:0,y:26,rotation:i=>i%2 ? 1.6 : -1.6},
          {opacity:1,y:0,rotation:0,duration:.64,ease:'power2.out',stagger:.07,clearProps:'opacity,transform'});
        gsap.fromTo(added.map(el=>el.querySelector('img')),{clipPath:'circle(2% at 45% 68%)',filter:'grayscale(100%)'},
          {clipPath:'circle(89% at 45% 68%)',filter:'grayscale(0%)',duration:1.32,delay:.02,stagger:.065,ease:'power2.out',clearProps:'clipPath,filter'});
      });
    },{rootMargin:'0px 0px 10px'});
    cards.filter(c=>!prev?.keys.includes(c.dataset.flipId)).forEach(c=>watch.observe(c));
    return ()=>{watch.disconnect();ctx.revert()};
  },[filter]);
  function choose(service){
    if(confirm(service))return;
    setItems(prev=>prev.includes(service)?prev:[...prev,service]);
    setOpen(true);
  }
  return <>
    <Journey show={show} items={items} choose={choose}/>
    <section id="prices" className="menu-services" aria-labelledby="price-title">
    <div className="page">
      <div className="price-intro">
        <h2 id="price-title">Услуги и <span>цены<img src="./art/stroke.webp" alt=""/></span></h2>
        <p>Выберите формат сайта и дополнения. При выборе второго формата можно сравнить цены.</p>
      </div>
      <div className="service-nav" ref={toolbar}>
        <div className="groups" role="group" aria-label="Категории услуг">
          {groups.map((label,i)=><button type="button" key={label} aria-pressed={filter===i} onClick={()=>change(i)}>
            {label}
            {filter===i&&<PencilMark/>}
          </button>)}
        </div>
        <button className="quote" ref={book} onClick={()=>setOpen(true)} aria-haspopup="dialog">
          <NotePencil aria-hidden="true"/> Моя смета <b className={items.length?'':'empty'} aria-live="polite">{items.length||null}</b>
        </button>
      </div>
      {base&&<div className="recommend"><span>В смете · {base.name}</span><button onClick={()=>change(filter===groups.length?0:groups.length)}>{filter===groups.length?'Все услуги':'Подобрать дополнения'}</button></div>}
      <div ref={grid} className="catalog">
        {list.map(s=><Service key={s.id} item={s} show={show} selected={items.includes(s)} toggle={toggle}/>)}
      </div>
      <div ref={messenger} className="paper-delivery" aria-hidden="true"><Swallow/></div>
      <div className="after-cards">
        <p>Нужна другая услуга?</p><a className="stroke" href="#contact">Рассказать о задаче<img src="./art/stroke.webp" className="ink" alt=""/></a>
      </div>
    </div>
    {open&&<Order note={note} setNote={setNote} items={items} interest={interest} clearInterest={clearInterest} pending={pending} resolve={resolve} toggle={toggle} close={()=>{compare(null);setOpen(false)}}/>}
  </section></>
}
