import {useEffect,useRef,useState} from 'react';
import {PaperFlight} from './PaperFlight';
import {Play} from '@phosphor-icons/react/dist/csr/Play';
import {Pause} from '@phosphor-icons/react/dist/csr/Pause';
import {CaretDown} from '@phosphor-icons/react/dist/csr/CaretDown';
import {List} from '@phosphor-icons/react/dist/csr/List';
import {X} from '@phosphor-icons/react/dist/csr/X';
import {ArrowUp} from '@phosphor-icons/react/dist/csr/ArrowUp';
import {PaperPlaneTilt} from '@phosphor-icons/react/dist/csr/PaperPlaneTilt';
import {Copy} from '@phosphor-icons/react/dist/csr/Copy';
import {Check} from '@phosphor-icons/react/dist/csr/Check';
import {catalog,price} from './catalog';
import {telegram} from './content';

export function CopyText({text,label,description}){
  const [state,set]=useState('');
  useEffect(()=>{
    if(!state)return;
    if(state==='Выделите текст')return;
    const t=setTimeout(()=>set(''),2400);
    return ()=>clearTimeout(t)
  },[state]);
  async function copy(){
    try{await navigator.clipboard.writeText(text);set('Скопировано')}
    catch{set('Выделите текст');}
  }
  return <><button type="button" className="copy-text" aria-label={state||description||label} onClick={copy} aria-live="polite">
    {state==='Скопировано'?<Check/>:<Copy/>}{state||label}
  </button>
  {state==='Выделите текст'&&<textarea readOnly aria-label={label} onFocus={e=>e.target.select()} value={text}/>}</>
}

function Mark(){
  return <svg className="monogram" viewBox="0 0 84 60" fill="currentColor" aria-hidden="true">
    <path d="M1 51C9 50 23 25 36 6Q38 3 39 5L49 48L42 52L34 16C17 43 9 55 3 55Z"/>
    <path d="M11 41C7 41 8 38 14 36Q32 31 52 33Q33 34 15 41Z"/>
    <path d="M43 10Q51 2 52 10L59 41Q68 22 80 6Q82 5 82 8C77 13 62 45 58 51Q56 54 54 50Z"/>
    <path d="M25 55Q44 49 75 50Q47 52 25 58Z"/>
  </svg>
}
function Brand(){
  return <a className="brand" href="#top"><Mark/><span><b>Антон Власов</b><small>Дизайн и разработка сайтов</small></span></a>
}
export function Header({openQuote,hasQuote}){
  const [mode,menu]=useState('');
  const head=useRef(),mobile=useRef(),toggle=useRef();
  const close=()=>menu('');
  useEffect(()=>{
    if(!mode)return;
    const keyboard=e=>{if(e.key==='Escape'){close();(mode==='phone'?mobile:toggle).current?.focus({preventScroll:true})}};
    const outside=e=>{if(!head.current?.contains(e.target))close()};
    const onScroll=()=>{if(head.current?.getBoundingClientRect().top< -5)close()};
    document.addEventListener('keydown',keyboard);
    document.addEventListener('pointerdown',outside);
    document.addEventListener('focusin',outside);
    window.addEventListener('scroll',onScroll,{passive:true});
    window.addEventListener('resize',close);
    return ()=>{
      document.removeEventListener('keydown',keyboard);
      document.removeEventListener('pointerdown',outside);
      document.removeEventListener('focusin',outside);
      window.removeEventListener('scroll',onScroll);
      window.removeEventListener('resize',close);
    };
  },[mode]);
  const quote=()=>{close();(mode==='phone'?mobile:toggle).current?.focus({preventScroll:true});openQuote()};
  return <header ref={head} className={'masthead '+mode} onClick={e=>{if(e.target.closest('a'))close()}}>
    <Brand/>
    <button ref={mobile} className="mobile-menu" onClick={()=>menu(mode==='phone'?'':'phone')} aria-label={mode==='phone'?'Закрыть меню':'Меню'} aria-expanded={mode==='phone'} aria-controls="sections">{mode==='phone'?<X/>:<List/>}</button>
    <nav id="sections" aria-label="Основное меню">
      <a href="#works">Работы</a>
      <a href="#artist">Обо мне</a>
      <div className="nav-offers">
        <button ref={toggle} type="button" onClick={()=>menu(mode==='offers'?'':'offers')} aria-expanded={mode==='offers'} aria-controls="offers">Услуги и цены <CaretDown/></button>
        <div className="offer-list" id="offers" hidden={mode!=='offers'}>
          {catalog.slice(0,3).map(s=><a key={s.id} href={'#plan-'+s.id}>
            <img src={'./services/'+s.id+'.webp'} alt=""/><span>{s.name}<small>{price(s.amount)}</small></span>
          </a>)}
          <div><a href="#prices">Все услуги</a><button type="button" onClick={quote}>Моя смета{hasQuote&&<i/>}</button></div>
        </div>
      </div>
      <a className="pocket" href="#tariffs">Тарифы</a>
      <a className="pocket" href="#prices">Все услуги</a>
      <button className="pocket" onClick={quote}>Моя смета{hasQuote&&<i/>}</button>
      <a className="write-link" href="#contact">Обсудить проект</a>
    </nav>
  </header>
}

const process=[
  ['В мастерской','art/artist','Художник рисует эскиз для сайта Hazze в раскрытом альбоме'],
  ['Эскиз','traces/hazze','Карандашный портрет модели в очках'],
  ['В цвете','art/hazze','В цветном рисунке появились красный и бирюзовый свет'],
  ['Сайт','screens/hazze','Первый экран Hazze с готовой фотографией и типографикой']
];
export function Studio({show}){
  const [stage,select]=useState(0);
  const [playing,play]=useState(false);
  const album=useRef(),initiated=useRef(false);
  useEffect(()=>{
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const stop=()=>play(false);
    const observer=new IntersectionObserver(([entry])=>{
      if(!entry.isIntersecting){stop();return}
      if(entry.intersectionRatio<.44)return;
      if(initiated.current||reduce.matches||navigator.connection?.saveData)return;
      initiated.current=true;
      play(true);
    },{threshold:.45});
    observer.observe(album.current);
    reduce.addEventListener('change',stop);
    document.addEventListener('visibilitychange',stop);
    return ()=>{observer.disconnect();reduce.removeEventListener('change',stop);document.removeEventListener('visibilitychange',stop)};
  },[]);
  useEffect(()=>{
    if(!playing)return;
    const pending=new Image();
    let disposed=false;
    pending.src='./'+process[stage+1][1]+'.webp';
    const timer=setTimeout(async()=>{
      try{await pending.decode()}catch{if(!disposed)play(false);return}
      if(disposed)return;
      if(stage===2)play(false);
      select(stage+1);
    },stage===0?2150:1670);
    return ()=>{disposed=true;clearTimeout(timer)};
  },[stage,playing]);
  return <section id="artist" className="studio">
    <figure className="study" ref={album}>
      <div aria-live={playing?"off":"polite"} className="open-album">
        <img key={stage} className={'stage-'+stage} loading={stage?'eager':'lazy'} src={'./'+process[stage][1]+'.webp'} alt={process[stage][2]}/>
      </div>
      <figcaption role="group" aria-label="Как создавался образ Hazze">
        <button className="run-study" type="button" aria-label={playing?'Приостановить показ':'Показать этапы работы'} onClick={()=>{initiated.current=true;if(!playing&&stage===3)select(0);play(!playing)}}>
          {playing?<Pause weight="fill"/>:<Play weight="fill"/>}
        </button>
        {process.map(([name],i)=><button key={name} onClick={()=>{initiated.current=true;play(false);select(i)}} aria-pressed={i===stage}>{name}</button>)}
      </figcaption>
      {stage===3&&<button className="see-hazze" onClick={()=>show(0,0,undefined,true)}>Листать съёмку Hazze</button>}
    </figure>
    <div>
      <h2>Я художник<br/>и разработчик</h2>
      <p>Меня зовут Антон Власов. Когда рисую сайт, сначала решаю, куда упадёт взгляд. А потом продумываю, что человеку захочется сделать дальше.</p>
      <p>В <button className="ink-link" onClick={()=>show(1,0,undefined,true)}>каталоге плитки</button> можно примерить оттенок в интерьере. На <button className="ink-link" onClick={()=>show(2,0,undefined,true)}>сайте ФМ</button> можно сразу подобрать машину под задачу.</p>
      <p>Сам веду проект от эскиза в Figma до запуска. Пишу код, работаю с WordPress и Tilda, проверяю сайт на телефоне. После запуска остаюсь на связи.</p>
      <a className="stroke" href="#tariffs">Сколько стоит сайт<img className="ink" src="./art/stroke.webp" alt=""/></a>
    </div>
  </section>
}

export function Contact({openQuote,hasQuote}){
  return <footer id="contact">
    <PaperFlight/>
    <div className="letter">
      <h2>Что будем<br/>рисовать?</h2>
      <p>Расскажите о своём проекте в Telegram. Обсудим задачу, выберем формат сайта и договоримся о сроках и стоимости.</p>
      <div className="letter-actions">
        <a className="write-link" href={telegram} target="_blank" rel="noopener noreferrer"><PaperPlaneTilt/>Написать в Telegram</a>
        <CopyText label="@EasyStylee" text="@EasyStylee" description="Скопировать адрес Telegram @EasyStylee"/>
      </div>
    </div>
    <div className="colophon">
      <Brand/>
      <div className="foot-nav" role="navigation" aria-label="Ссылки в подвале">
        <a href="#works">Работы</a><a href="#artist">Обо мне</a><a href="#tariffs">Тарифы</a><a href="#prices">Услуги</a>
        <button onClick={openQuote}>Моя смета{hasQuote&&<i/>}</button>
      </div>
      <a href="#top" className="return">Наверх <ArrowUp weight="light"/></a>
    </div>
  </footer>
}
