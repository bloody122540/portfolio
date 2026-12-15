import {useEffect, useLayoutEffect, useRef, useState} from 'react';
import {ArrowLeft} from '@phosphor-icons/react/dist/csr/ArrowLeft';
import {ArrowRight} from '@phosphor-icons/react/dist/csr/ArrowRight';
import {Services,readSelection,PencilMark} from './Services';
import {useChapters} from './Chapters';
import {Drawing} from './Drawing';
import {Header,Studio,Contact} from './Stationery';
import {projects} from './content';
import {CopyText} from './Stationery';
import {actions} from './Showroom';
import {WorkIndex,sections,shot} from './Works';
import {Devices} from './Devices';
import '@fontsource/prata';
import '@fontsource-variable/golos-text';
import '@fontsource/bad-script';


const length=projects.length;
const asset=path=>window.portfolioAssets?.[path] || path;
const art=name=>asset('./art/'+name+'.webp');
const external={target:'_blank',rel:'noopener noreferrer'};
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)');
const ink=<img className="ink" src={art('stroke')} alt="" />;

function Sketchbook({show,openQuote,hasQuote}){
  const [current,update]=useState(1);
  const [medium,switchMedium]=useState(1);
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
  function swipe(e){
    if(!start.current)return;
    const p=e.changedTouches[0],x=p.clientX-start.current.clientX,y=p.clientY-start.current.clientY;
    if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.6)jump(x<0?1:-1);
    start.current=null;
  }
  return <div id="top" ref={track} style={{'--turns':length-1}}>
    <section ref={scene} className="hero" data-medium={medium} aria-label="Эскизы проектов" onTouchStart={e=>{start.current=e.touches.length===1?e.touches[0]:null}} onTouchEnd={swipe}>
      <Header openQuote={openQuote} hasQuote={hasQuote}/>
      <Drawing medium={medium} slug={item.slug} next={projects[(current+1)%length].slug}/>
      {medium===2&&<button className="easel" key={item.slug} aria-label={'Увеличить макет '+item.name} aria-haspopup="dialog" onClick={()=>show(current)}>
        <img src={shot(item,0)} alt="" className="canvas-wide"/>
        <img src={shot(item,0,'phone-')} alt="" className="canvas-phone"/>
      </button>}
      <div className="copy">
        <div aria-live="polite" aria-atomic="true" key={item.slug} className="legend">
          <h1 className={'title '+item.slug} aria-label={item.name}>{item.name.split(' ').map((word,i)=>
            <span className="word" key={i} aria-hidden="true">{i?' ':''}<span style={{'--delay':i*85+'ms'}}>{word}</span></span>)}</h1>
        </div>
        <button className="stroke" onClick={()=>show(current,0,undefined,true)}>{actions[item.slug]}<img key={item.slug} className="ink" alt="" src={art('stroke')}/></button>
        <a className="jump-works" href="#works">К работам</a>
      </div>
      <div className="turns">
        <button onClick={()=>jump(-1)} aria-label="Предыдущий эскиз"><ArrowLeft weight="light"/></button>
        <button onClick={()=>jump(1)} aria-label="Следующий эскиз"><ArrowRight weight="light"/></button>
      </div>
      <div className="etch" aria-hidden="true">{projects.map((p,i)=><i key={p.slug} className={current===(i+1)%length?"lit":""}/>)}</div>
      {medium!==2&&<span className="brush-invite" aria-hidden="true">Проведите по рисунку</span>}
      <div className="media-switch" role="group" aria-label="Слои проекта">
        {['Эскиз','Акварель','Сайт'].map((label,i)=><button type="button" key={label} aria-pressed={i===medium}
          onClick={()=>switchMedium(i)}>{label}{i===medium&&<PencilMark/>}</button>)}
      </div>
    </section>
  </div>
}

const platforms=['desktop','tablet','phone'];
const deviceForWidth=()=>innerWidth<=760?2:innerWidth<=1024?1:0;
const routeFor=({index,live,frame,device})=>'#case/'+projects[index].slug+'/'+(live?'live':frame)+'/'+platforms[device];
function readCase(){
  const [kind,slug,view,platform]=location.hash.slice(1).split('/');
  const index=projects.findIndex(p=>p.slug===slug);
  if(kind!=='case'||index<0)return null;
  return {index,frame:['0','1','2'].includes(view)?Number(view):0,device:platforms.includes(platform)?platforms.indexOf(platform):deviceForWidth(),live:view==='live'};
}
function Case({active,change,close,discuss}){
  const {index,frame,device,live}=active;
  const ref=useRef();
  const [zoom,setZoom]=useState(false);
  const item=projects[index];
  const screenName=live?actions[item.slug]:frame?sections[item.slug][frame-1]:'Главная';
  const link=location.origin+location.pathname+routeFor(active);
  useLayoutEffect(()=>{
    const dialog=ref.current;
    const before=document.documentElement.style.overflow;
    const opener=document.activeElement;
    dialog.showModal();
    document.documentElement.style.overflow='hidden';
    return ()=>{dialog.close();document.documentElement.style.overflow=before;opener?.focus({preventScroll:true})};
  },[]);
  // Events stay in the document. No visitor IDs, quote content or network calls.
  function signal(name){
    document.dispatchEvent(new CustomEvent('portfolio:'+name,{detail:{slug:item.slug,screen:live?'live':frame,platform:platforms[device]}}));
  }
  useEffect(()=>{
    signal('case-open');
    const host=ref.current;
    function tried(e){
      if(!e.target.closest('.showroom button,.showroom input,.showroom .try-image>img'))return;
      if(e.type==='touchend'&&!e.target.closest('.shoe-sample,.editorial-sample'))return;
      signal('demo-use');
      detach();
    }
    function detach(){for(const event of ['click','input','touchend'])host.removeEventListener(event,tried)}
    for(const event of ['click','input','touchend'])host.addEventListener(event,tried);
    return detach;
  },[index,live]);
  function turn(direction){
    setZoom(false);
    change({index:(index+length+direction)%length,frame:0});
    ref.current.scrollTop=0;
  }
  function keyboard(e){
    if(e.target.closest('.showroom')||e.metaKey||e.altKey||e.ctrlKey)return;
    if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();turn(e.key==='ArrowLeft'?-1:1)}
  }
  return <dialog className={zoom?'project zoomed':'project'} aria-labelledby="case-name" ref={ref} onCancel={e=>{e.preventDefault();if(zoom)setZoom(false);else close()}} onClick={e=>{if(e.target===ref.current)close()}} onKeyDown={keyboard}>
    <article>
      <Devices item={item} live={live} setLive={value=>{setZoom(false);change({live:value})}}
        frame={frame} setFrame={n=>change({frame:n})} device={device} setDevice={n=>change({device:n,live:false})}
        zoom={zoom} setZoom={setZoom} close={close}>
        <div className="case-copy">
          <small>{item.status?item.status+' · ':''}{screenName}</small>
          <h2 id="case-name" aria-live="polite">{item.name}</h2>
          <p>{item.description}</p>
          <button className="discuss" onClick={()=>{signal('discuss');discuss(item.name+' · '+screenName,link)}}>Обсудить похожий проект</button>
          <a className="stroke" href={'../'+item.slug+'/'} {...external}>{item.status?'Смотреть демо':'Открыть сайт'}{ink}</a>
          <div className="case-link"><CopyText text={link} label="Копировать ссылку" description="Копировать ссылку на этот экран"/></div>
        </div>
      </Devices>
      <div className="case-nav">
        <button onClick={()=>turn(-1)}><ArrowLeft weight="light"/> Назад</button>
        <button onClick={()=>turn(1)}>Следующий проект <ArrowRight weight="light"/></button>
      </div>
    </article>
  </dialog>
}
export function App(){
  useChapters();
  const [active,setActive]=useState(readCase);
  const [interest,setInterest]=useState(null);
  const returnPoint=useRef(null);
  function show(index,frame=0,device=deviceForWidth(),live=false){
    const next={index,frame,device,live};
    returnPoint.current={href:location.href,y:window.scrollY};
    history.pushState({fromPage:true},'',routeFor(next));
    setActive(next);
  }
  function change(patch){
    const next={...active,...patch};
    history.replaceState(history.state,'',routeFor(next));
    setActive(next);
  }
  function close(){
    if(history.state?.fromPage)history.back();
    else{
      history.replaceState(null,'','#works');
      setActive(null);
      requestAnimationFrame(()=>document.getElementById('works').scrollIntoView());
    }
  }
  function discuss(name,url){
    setInterest({name,url});
    close();
    setOpen(true);
  }
  useEffect(()=>{
    function navigate(){
      const page=readCase();
      if(page)setOpen(false);
      setActive(page);
      const point=returnPoint.current;
      if(!page&&point?.href===location.href){
        requestAnimationFrame(()=>{
          if(location.href===point.href)window.scrollTo({top:point.y,behavior:'instant'});
        });
      }
    }
    addEventListener('popstate',navigate);
    return ()=>removeEventListener('popstate',navigate);
  },[]);
  const [items,setItems]=useState(readSelection);
  const [open,setOpen]=useState(false);
  const contact={openQuote:()=>setOpen(true),hasQuote:items.length>0};
  useEffect(()=>{
    // Support direct links to sections, including the previous about page anchor.
    const reveal=()=>{
      const id=location.hash.slice(1);
      if(!id.startsWith("case/")&&id&&!document.querySelector("dialog[open]"))document.getElementById(id==='workshop'?'artist':id)?.scrollIntoView({behavior:'instant'});
    };
    let frame;
    const schedule=event=>{
      cancelAnimationFrame(frame);
      // Let back navigation restore the exact scroll offset within the section.
      if(event?.oldURL.includes('#case/'))return;
      frame=requestAnimationFrame(reveal);
    };
    schedule();
    window.addEventListener('hashchange',schedule);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener('hashchange',schedule)};
  },[]);
  return <>
    <main>
      <Sketchbook show={show} {...contact}/>
      <WorkIndex show={show}/>
      <Studio show={show}/>
      <Services interest={interest} clearInterest={()=>setInterest(null)} show={show} items={items} setItems={setItems} open={open&&!active} setOpen={setOpen}/>
    </main>
    <Contact {...contact}/>
    {active&&<Case active={active} change={change} close={close} discuss={discuss}/>}
  </>
}
