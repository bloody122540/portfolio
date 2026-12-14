import {useEffect, useRef, useState} from 'react';
import {ArrowLeft} from '@phosphor-icons/react/dist/csr/ArrowLeft';
import {ArrowRight} from '@phosphor-icons/react/dist/csr/ArrowRight';
import {ArrowUp} from '@phosphor-icons/react/dist/csr/ArrowUp';
import {ArrowUpRight} from '@phosphor-icons/react/dist/csr/ArrowUpRight';
import {List} from '@phosphor-icons/react/dist/csr/List';
import {X} from '@phosphor-icons/react/dist/csr/X';
import {Services} from './Services';
import {projects, telegram} from './content';
import {catalog,price} from './catalog';
import '@fontsource/prata';
import '@fontsource-variable/golos-text';
import '@fontsource/bad-script';


const number=i=>String(i+1).padStart(2,'0');
const length=projects.length;
const offers={hazze:'layout','pokolenie-plitki':'catalogue',fm:'company',baranov:'company','nike-air-mag':'landing','fit-studio':'layout','leader-classic':'landing'};
const offerFor=item=>catalog.find(s=>s.id===offers[item.slug]);
const asset=path=>window.portfolioAssets?.[path] || path;
const art=name=>asset('./art/'+name+'.webp');
const screen=(item,mobile=false)=>asset('./screens/'+(mobile?'phone-':'')+item.slug+'.webp');
const external={target:'_blank',rel:'noopener noreferrer'};
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const ink=<img className="ink" src={art('stroke')} alt="" />;

function Header(){
  const [open,setOpen]=useState(false);
  const control=useRef();
  useEffect(()=>{
    if(!open)return;
    const escape=e=>{if(e.key==='Escape'){setOpen(false);control.current.focus()}};
    const outside=e=>{if(!e.target.closest('header'))setOpen(false)};
    document.addEventListener('keydown',escape);
    document.addEventListener('pointerdown',outside);
    return ()=>{document.removeEventListener('keydown',escape); document.removeEventListener('pointerdown',outside)};
  },[open]);
  return <header className={open?'expanded':''}>
    <a className="brand" href="#artist" onClick={()=>setOpen(false)}><b>Антон Власов</b><span>Дизайн и разработка</span></a>
    <button ref={control} className="mobile-menu" onClick={()=>setOpen(!open)} aria-label={open?'Закрыть меню':'Меню'} aria-expanded={open} aria-controls="sections">{open?<X/>:<List/>}</button>
    <nav id="sections" aria-label="Основное меню" onClick={()=>setOpen(false)}>
      <a href="#works">Все работы</a><a className="artist-link" href="#artist">Обо мне</a><a href="#tariffs">Тарифы</a><a href="#prices">Все услуги</a><a href="#contact">Связаться</a>
    </nav>
  </header>
}

function Sketchbook({show}){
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
      const n=Math.max(0,Math.min(length-1,Math.round((window.scrollY-track.current.offsetTop)/step)));
      if(slot.current!==n){slot.current=n;update((n+1)%length)}
    }
    function arrows(e){
      if(e.metaKey||e.altKey||e.ctrlKey||document.querySelector('dialog[open]')||scene.current.getBoundingClientRect().top< -5)return;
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
      <Header/>
      <div className="illustrations" aria-hidden="true">
        {projects.map(({slug},i)=><img key={slug} className={current===i?'visible':''} src={art(slug)} fetchPriority={i===1?'high':'low'} alt=""/>)}
      </div>
      <div className="copy">
        <div aria-live="polite" aria-atomic="true" key={item.slug} className="legend">
          <div className="count">{number(current)} / {number(length-1)}</div>
          <h1 className={'title '+item.slug}>{item.name}</h1>
          <p>{item.type}</p>
          <a className="sketch-fee" href={offerLink(offer)}>
            {offer.id==='layout'?'Вёрстка':offer.id==='company'?'Сайт компании':offer.id==='landing'?'Лендинг':'Каталог'} {price(offer.amount)}
          </a>
        </div>
        <button className="stroke" onClick={()=>show(current)}>Открыть проект{ink}</button>
      </div>
      <div className="turns">
        <button onClick={()=>jump(-1)} aria-label="Предыдущий эскиз"><ArrowLeft weight="light"/></button>
        <button onClick={()=>jump(1)} aria-label="Следующий эскиз"><ArrowRight weight="light"/></button>
      </div>
      <div className="etch" aria-hidden="true">{projects.map((p,i)=><i key={p.slug} className={current===i?"lit":""}/>)}</div>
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
          <span className="no">{number(i)}</span>
          <img className="thumb" src={screen(item)} loading="lazy" alt=""/>
          <span>{item.name}{item.status&&<small>{item.status}</small>}</span>
          <ArrowUpRight weight="light" aria-hidden="true"/>
        </button>
      </li>)}</ol>
      <button className="layouts" onClick={()=>show(selected)} aria-label={'Смотреть макеты '+p.name}>
        <span key={p.slug}>
          <img loading="lazy" src={screen(p)} alt={'Сайт '+p.name+' на компьютере'}/>
          <img loading="lazy" src={screen(p,true)} alt="Версия для телефона"/>
        </span>
        <em>{p.type}</em>
      </button>
    </div>
  </section>
}

function Studio(){
  return <section id="artist" className="studio">
    <img src={art('artist')} alt="Руки художника за эскизом сайта Hazze в раскрытом альбоме" loading="lazy"/>
    <div>
      <h2>Я художник<br/>и разработчик</h2>
      <p>Меня зовут Антон Власов. Я рисую сайты. Для первого эскиза мне важно понять, что человек должен заметить сразу и куда он захочет перейти.</p>
      <p>Для салона плитки мне хотелось показать, как цвет меняет комнату. Поэтому в каталоге можно выбрать оттенок и сразу увидеть, как он выглядит в интерьере.</p>
      <p>Сам собираю макеты в Figma, пишу код, работаю с WordPress и Tilda. Показываю сайт в браузере, проверяю на телефоне и остаюсь на связи после запуска.</p>
      <a className="stroke" href="#tariffs">Сколько стоит сайт{ink}</a>
    </div>
  </section>
}
function Contact(){
  return <footer id="contact">
    <div className="letter">
      <h2>Что будем<br/>рисовать?</h2>
      <p>Пришлите в Telegram пару слов о задаче, примеры сайтов, которые вам нравятся, и желаемую дату запуска.</p>
      <a className="stroke" href={telegram} {...external}>@EasyStylee{ink}</a>
    </div>
    <div className="end"><a href="#artist">Антон Власов</a><a href="#works">Все работы</a><a href="#top">Наверх <ArrowUp weight="light"/></a></div>
  </footer>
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
        <span className="count">{number(index)} / 07</span>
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
          <small>{[item.type,item.status].filter(Boolean).join(' · ')}</small>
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
      <Sketchbook show={show}/>
      <WorkIndex show={show}/>
      <Studio/>
      <Services show={show}/>
    </main>
    <Contact/>
    {index!==null&&<Case index={index} change={show} close={()=>show(null)}/>}
  </>
}
