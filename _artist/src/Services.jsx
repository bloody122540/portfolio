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

function PencilMark(){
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

function Order({items,toggle,close}){
  const dialog=useRef();
  useLayoutEffect(()=>{
    const modal=dialog.current;
    const prev=document.documentElement.style.overflow;
    modal.showModal();
    document.documentElement.style.overflow='hidden';
    return ()=>{modal.close();document.documentElement.style.overflow=prev};
  },[]);
  const summary=estimate(items);
  const draft=['Антон, здравствуйте! Хочу обсудить проект.',...items.map(s=>s.name+' ('+price(s.amount,s.monthly)+')'),'','Предварительно '+summary.join(' + ')+'.','','Подскажите, пожалуйста, сроки и стоимость.'].join('\n');
  return <dialog className="brief" ref={dialog} onCancel={close} onClick={e=>{if(e.target===dialog.current)close()}} aria-labelledby="brief-name">
    <div className="brief-paper">
      <div className="brief-top"><h2 id="brief-name">Моя смета</h2><button aria-label="Закрыть смету" onClick={close}><X/></button></div>
      {items.length>0?<><ul>
        {items.map(s=><li key={s.id}>
          <img alt="" src={'./services/'+s.id+'.webp'}/>
          <span>{s.name}<small>{price(s.amount,s.monthly)}</small></span>
          <button onClick={()=>toggle(s)} aria-label={'Убрать из сметы, '+s.name}><X/></button>
        </li>)}
      </ul>
      <div className="total" aria-live="polite"><small>Предварительно</small>{summary.map(line=><span key={line}>{line}</span>)}</div>
      <p>Цены указаны за базовый объём. Совпадающие работы учту один раз. Точную сумму и сроки согласуем до начала проекта.</p>
      <a className="send" target="_blank" rel="noopener noreferrer" href={telegram+'?text='+encodeURIComponent(draft)}>Обсудить в Telegram <PaperPlaneTilt size={21}/></a>
      </>:<p>Выберите нужные услуги в каталоге, чтобы узнать примерную стоимость и подготовить сообщение в Telegram.</p>}
      <div className="brief-end">{items.length>0&&<CopyText text={draft} label="Копировать смету"/>}<a className="again" href="#prices" onClick={close}>{items.length?'Добавить услуги':'Выбрать услуги'}</a></div>
    </div>
  </dialog>
}

function Service({item,selected,toggle,show}){
  const {name,description,id,amount,example,monthly}=item;
  return <article id={'service-'+id} className={'service'+(selected?' picked':'')} data-flip-id={id} aria-label={name}>
    <div className="sheet">
      <div className="service-art">
        <img src={'./services/'+id+'.webp'} loading="lazy" decoding="async" alt=""/>
      </div>
      <h3>{name}</h3>
      <p>{description}</p>
      {Number.isInteger(example)&&<button className="example" onClick={()=>show(example)} aria-haspopup="dialog" aria-label={id==='shop'?'Пример страницы товара':'Смотреть пример, '+name}>{id==='shop'?'Пример страницы товара':'Смотреть пример'}</button>}
      <div className="sheet-line">
        <b>{price(amount)}{monthly&&<small>в месяц</small>}</b>
        <button className="pick" aria-pressed={selected} aria-label={name+', '+(selected?'убрать из сметы':'добавить в смету')} onClick={e=>toggle(item,e.currentTarget)}>
          {selected?<Check size={18}/>:<Plus size={18}/>} {selected?'В смете':'В смету'}
        </button>
      </div>
    </div>
  </article>
}

export function Services({show,items,setItems,open,setOpen}){
  const [filter,setFilter]=useState(0);
  const grid=useRef(),toolbar=useRef(),book=useRef(),before=useRef(null);
  const messenger=useRef(),delivery=useRef();
  useEffect(()=>()=>{delivery.current?.kill()},[]);
  const list=catalog.filter(i=>!filter||i.group===filter);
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
        gsap.fromTo(added.map(el=>el.firstElementChild),{opacity:0,y:15,rotation:i=>i%2 ? .4 : -.4},
          {opacity:1,y:0,rotation:0,duration:.64,ease:'power2.out',stagger:.07,clearProps:'opacity,transform'});
        gsap.fromTo(added.map(el=>el.querySelector('img')),{clipPath:'inset(0 100% 0 0)',filter:'grayscale(90%)'},
          {clipPath:'inset(0 0% 0 0)',filter:'grayscale(0%)',duration:.96,delay:.02,stagger:.065,ease:'power2.out',clearProps:'clipPath,filter'});
      });
    },{rootMargin:'0px 0px 10px'});
    cards.filter(c=>!prev?.keys.includes(c.dataset.flipId)).forEach(c=>watch.observe(c));
    return ()=>{watch.disconnect();ctx.revert()};
  },[filter]);
  function choose(service){
    setItems(prev=>prev.includes(service)?prev:[...prev,service]);
    setOpen(true);
  }
  return <>
    <Journey show={show} items={items} choose={choose}/>
    <section id="prices" className="menu-services" aria-labelledby="price-title">
    <div className="page">
      <div className="price-intro">
        <h2 id="price-title">Услуги и <span>цены<img src="./art/stroke.webp" alt=""/></span></h2>
        <p>Добавьте услуги в смету. Я уточню задачу и согласую с вами стоимость и сроки.</p>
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
      <div ref={grid} className="catalog">
        {list.map(s=><Service key={s.id} item={s} show={show} selected={items.includes(s)} toggle={toggle}/>)}
      </div>
      <div ref={messenger} className="paper-delivery" aria-hidden="true"><Swallow/></div>
      <div className="after-cards">
        <p>Нужна другая услуга?</p><a className="stroke" href="#contact">Рассказать о задаче<img src="./art/stroke.webp" className="ink" alt=""/></a>
      </div>
    </div>
    {open&&<Order items={items} toggle={toggle} close={()=>setOpen(false)}/>}
  </section></>
}
