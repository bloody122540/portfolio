import {useEffect, useRef, useState} from 'react';
import {ArrowLeft} from '@phosphor-icons/react/dist/csr/ArrowLeft';
import {ArrowRight} from '@phosphor-icons/react/dist/csr/ArrowRight';
import {X} from '@phosphor-icons/react/dist/csr/X';
import {Services,readSelection} from './Services';
import {Drawing} from './Drawing';
import {Header,Studio,Contact} from './Stationery';
import {projects} from './content';
import {catalog,price} from './catalog';
import '@fontsource/prata';
import '@fontsource-variable/golos-text';
import '@fontsource/bad-script';


const length=projects.length;
const offers={hazze:'layout','pokolenie-plitki':'catalogue',fm:'company',baranov:'company','nike-air-mag':'landing','fit-studio':'layout','leader-classic':'landing'};
const offerFor=item=>catalog.find(s=>s.id===offers[item.slug]);
const asset=path=>window.portfolioAssets?.[path] || path;
const art=name=>asset('./art/'+name+'.webp');
const screen=(item,mobile=false)=>asset('./screens/'+(mobile?'phone-':'')+item.slug+'.webp');
const external={target:'_blank',rel:'noopener noreferrer'};
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const ink=<img className="ink" src={art('stroke')} alt="" />;

function Sketchbook({show,openQuote,hasQuote}){
  const [current,update]=useState(1);
  const track=useRef(), scene=useRef(), start=useRef(), slot=useRef(0);
  // Start at the selected illustration (02). The native page scroll drives all seven spreads.
  const unit=()=> (track.current.offsetHeight-scene.current.offsetHeight)/(length-1);
  function jump(direction){
    if(reduce.matches || unit()<=0) {update(i=>(i+direction+length)%length);return}
    const n=(slot.current+direction+length)%length;
    slot.current=n;
    window.scrollTo({top:track.current.offsetTop+Math.round(n*unit()),behavior:'instant'});
    update((n+1)%length);
  }
  useEffect(()=>{
    function sync(){
      const step=unit();
      if(step<=0)return;
      const progress=(window.scrollY-track.current.offsetTop)/step;
      if(Math.abs(progress-slot.current)<.55)return;
      const n=Math.max(0,Math.min(length-1,Math.round(progress)));
      if(slot.current!==n){slot.current=n;update((n+1)%length)}
    }
    function arrows(e){
      if(e.metaKey||e.altKey||e.ctrlKey||document.querySelector('dialog[open],header.phone,header.offers')||scene.current.getBoundingClientRect().top< -5)return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();jump(e.key==='ArrowRight'?1:-1)}
    }
    sync();
    addEventListener('keydown',arrows);
    addEventListener('scroll',sync,{passive:true});
    addEventListener('resize',sync);
    return ()=>{removeEventListener('scroll',sync);removeEventListener('keydown',arrows);removeEventListener('resize',sync)};
  },[]);
  const item=projects[current];
  const offer=offerFor(item);
  function swipe(e){
    if(!start.current)return;
    const p=e.changedTouches[0],x=p.clientX-start.current.clientX,y=p.clientY-start.current.clientY;
    if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.6)jump(x<0?1:-1);
    start.current=null;
  }
  return <div id="top" ref={track} style={{'--turns':length-1}}>
    <section ref={scene} className="hero" aria-label="Эскизы проектов" onTouchStart={e=>{start.current=e.touches.length===1?e.touches[0]:null}} onTouchEnd={swipe}>
      <Header openQuote={openQuote} hasQuote={hasQuote}/>
      <Drawing slug={item.slug} next={projects[(current+1)%length].slug}/>
      <div className="copy">
        <div aria-live="polite" aria-atomic="true" key={item.slug} className="legend">
          <h1 className={'title '+item.slug}>{item.name}</h1>
          <a className="sketch-fee" aria-label={offer.name+', '+price(offer.amount)} href={offerLink(offer)}>{price(offer.amount)}</a>
        </div>
        <button className="stroke" onClick={()=>show(current)}>Открыть проект{ink}</button>
      </div>
      <div className="turns">
        <button onClick={()=>jump(-1)} aria-label="Предыдущий эскиз"><ArrowLeft weight="light"/></button>
        <button onClick={()=>jump(1)} aria-label="Следующий эскиз"><ArrowRight weight="light"/></button>
      </div>
      <div className="etch" aria-hidden="true">{projects.map((p,i)=><i key={p.slug} className={current===(i+1)%length?"lit":""}/>)}</div>
      <button className="hint" onClick={()=>jump(1)}>Листайте эскизы</button>
    </section>
  </div>
}

function WorkIndex({show}){
  const [selected,select]=useState(1);
  const p=projects[selected];
  return <section className="page works" id="works">
    <div className="section-title"><h2>Все работы</h2><a href="#artist">Об авторе</a></div>
    <div className="archive">
      <ol>{projects.map((item,i)=><li key={item.slug}>
        <button onPointerEnter={()=>select(i)} onFocus={()=>select(i)} onClick={()=>show(i)} aria-haspopup="dialog" className={selected===i?'chosen':''}>
          <img className="thumb" src={screen(item)} loading="lazy" alt=""/>
          <span>{item.name}</span>
        </button>
      </li>)}</ol>
      <button className="layouts" onClick={()=>show(selected)} aria-label={'Смотреть макеты '+p.name}>
        <span key={p.slug}>
          <img loading="lazy" src={screen(p)} alt={'Сайт '+p.name+' на компьютере'}/>
          <img loading="lazy" src={screen(p,true)} alt="Версия для телефона"/>
        </span>
      </button>
    </div>
  </section>
}

function offerLink(offer){
  return ['landing','company','shop'].includes(offer.id)?'#plan-'+offer.id:'#service-'+offer.id;
}
function Case({index,change,close}){
  const ref=useRef();
  const [mobile,setMobile]=useState(false);
  const item=projects[index];
  const offer=offerFor(item);
  useEffect(()=>{
    const dialog=ref.current;
    dialog.showModal();
    const before=document.documentElement.style.overflow;
    document.documentElement.style.overflow='hidden';
    return ()=>{dialog.close();document.documentElement.style.overflow=before};
  },[]);
  function turn(direction){
    change((index+length+direction)%length);
    ref.current.scrollTop=0;
  }
  return <dialog aria-labelledby="case-name" ref={ref} onCancel={close} onClick={e=>{if(e.target===ref.current)close()}} onKeyDown={e=>{if(['ArrowLeft','ArrowRight'].includes(e.key))turn(e.key==='ArrowLeft'?-1:1)}}>
    <article>
      <div className="case-bar">
        <div className="switch">
          <button aria-pressed={!mobile} onClick={()=>setMobile(false)}>Компьютер</button>
          <button aria-pressed={mobile} onClick={()=>setMobile(true)}>Телефон</button>
        </div>
        <button aria-label="Закрыть проект" onClick={close}><X weight="light"/></button>
      </div>
      <div className="case-main">
        <div className="case-visual" key={item.slug}>
          <img className={mobile?'phone':''} key={screen(item,mobile)} src={screen(item,mobile)} alt={item.name+(mobile?' на телефоне':' на компьютере')}/>
        </div>
        <div className="case-copy" aria-live="polite">
          {item.status&&<small>{item.status}</small>}
          <h2 id="case-name">{item.name}</h2>
          <p>{item.description}</p>
          <a className="case-fee" href={offerLink(offer)} onClick={e=>{if(!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey)close()}}>
            {offer.name} {price(offer.amount)}
          </a>
          <a className="stroke" href={'https://bloody122540.github.io/portfolio/'+item.slug+'/'} {...external}>{item.status?'Смотреть демо':'Открыть сайт'}{ink}</a>
        </div>
      </div>
      <div className="case-nav">
        <button onClick={()=>turn(-1)}><ArrowLeft weight="light"/> Назад</button>
        <button onClick={()=>turn(1)}>Следующий проект <ArrowRight weight="light"/></button>
      </div>
    </article>
  </dialog>
}
export function App(){
  const [index,show]=useState(null);
  const [items,setItems]=useState(readSelection);
  const [open,setOpen]=useState(false);
  const contact={openQuote:()=>setOpen(true),hasQuote:items.length>0};
  useEffect(()=>{
    // Support direct links to sections, including the previous about page anchor.
    const reveal=()=>{
      const id=location.hash.slice(1);
      if(id)document.getElementById(id==='workshop'?'artist':id)?.scrollIntoView({behavior:'instant'});
    };
    let frame;
    const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(reveal)};
    schedule();
    window.addEventListener('hashchange',schedule);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('hashchange',schedule)};
  },[]);
  return <>
    <main>
      <Sketchbook show={show} {...contact}/>
      <WorkIndex show={show}/>
      <Studio show={show}/>
      <Services show={show} items={items} setItems={setItems} open={open} setOpen={setOpen}/>
    </main>
    <Contact {...contact}/>
    {index!==null&&<Case index={index} change={show} close={()=>show(null)}/>}
  </>
}
