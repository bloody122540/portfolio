import {useEffect,useLayoutEffect,useRef,useState} from 'react';
import {ArrowRight} from '@phosphor-icons/react/dist/csr/ArrowRight';
import {ArrowLeft} from '@phosphor-icons/react/dist/csr/ArrowLeft';
import {Flight} from './Swallow';
import {catalog,price} from './catalog';
import {gsap} from 'gsap';
import './journey.css';

const stops=[
  {id:'landing',title:<>Лендинг<br/>под ключ</>,short:'Лендинг',text:'Одна страница для запуска продукта. Покажу, как он работает, отвечу на главные вопросы и подключу форму заявки.',demo:'Пример лендинга'},
  {id:'company',title:<>Сайт<br/>компании</>,short:'Компания',text:'Расскажу об услугах, соберу ваши проекты и отзывы. В WordPress вы сможете добавлять работы самостоятельно.',demo:'Пример сайта'},
  {id:'shop',title:<>Интернет-<br/>магазин</>,short:'Магазин',text:'Проведу покупателя от витрины до оформления заказа. Соберу каталог, страницы товаров и корзину.',demo:'Пример каталога'}
].map(s=>({...s,service:catalog.find(c=>c.id===s.id)}));

const quiet=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
export function Journey({items,choose,show}){
  const area=useRef(),stage=useRef(),painting=useRef(),previous=useRef(0),start=useRef();
  const [active,setActive]=useState(0);
  const stop=stops[active];
  const service=stop.service;
  useLayoutEffect(()=>{
    const onHash=()=>{
      const index=stops.findIndex(s=>'#plan-'+s.id===location.hash);
      if(span()<1&&(index>=0||location.hash==='#tariffs'))setActive(Math.max(0,index));
    };
    onHash();
    window.addEventListener('hashchange',onHash);
    return ()=>window.removeEventListener('hashchange',onHash);
  },[]);
  const span=()=>area.current.offsetHeight-stage.current.offsetHeight;
  const move=i=>{
    const n=(i+stops.length)%stops.length;
    const distance=span();
    if(distance>0){
      const offset=area.current.getBoundingClientRect().top+scrollY;
      window.scrollTo({top:Math.round(offset+distance*[0,.5,1][n]),behavior:'instant'});
    }
    setActive(n);
  };
  useEffect(()=>{
    let frame;
    function read(){
      frame=null;
      const length=span();
      if(length<1)return;
      const progress=-area.current.getBoundingClientRect().top/length;
      // Small dead bands prevent flickering between two chapters on a trackpad.
      setActive(old=>{
        if(progress<(old===0 ? .275 : .225))return 0;
        if(progress>(old===2 ? .725 : .775))return 2;
        return 1;
      });
    }
    const sync=()=>{if(!frame)frame=requestAnimationFrame(read)};
    const handle=e=>{
      if(e.altKey||e.ctrlKey||e.metaKey||document.querySelector('dialog[open]'))return;
      const r=stage.current.getBoundingClientRect();
      if(r.top>innerHeight*.28||r.bottom<innerHeight*.7)return;
      if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();move(active+(e.key==='ArrowRight'?1:-1))}
    };
    read();
    addEventListener('scroll',sync,{passive:true});
    addEventListener('resize',sync);
    addEventListener('keydown',handle);
    return ()=>{removeEventListener('scroll',sync);removeEventListener('resize',sync);removeEventListener('keydown',handle);cancelAnimationFrame(frame)};
  },[active]);
  useLayoutEffect(()=>{
    const xPercent=-active*100/3;
    const el=painting.current;
    const direction=Math.sign(active-previous.current);
    previous.current=active;
    if(quiet()||!direction){gsap.set(el,{xPercent});return}
    const pan=gsap.to(el,{xPercent,duration:1.16,ease:'power2.inOut',overwrite:true});
    return ()=>pan.kill();
  },[active]);
  function swipe(e){
    if(!start.current)return;
    const p=e.changedTouches[0],x=p.clientX-start.current.clientX,y=p.clientY-start.current.clientY;
    if(Math.abs(x)>46&&Math.abs(x)>Math.abs(y)*1.6)move(active+(x<0?1:-1));
    start.current=null;
  }
  return <section id="tariffs" ref={area} aria-label="Тарифы на разработку сайта">
    {stops.map(s=><span className="stop-anchor" key={s.id} id={'plan-'+s.id} aria-hidden="true"/>)}
    <div className={'journey view-'+stop.id} ref={stage} onTouchStart={e=>{start.current=e.touches.length===1?e.touches[0]:null}} onTouchEnd={swipe}>
      <div className="coast" aria-hidden="true">
        <img ref={painting} src="./art/harbour.webp" width="2172" height="724" alt="" loading="lazy" decoding="async"/>
      </div>
      <Flight stage={active}/>
      <div className="chapter">
        <div className="chapter-no">Тарифы</div>
        <div className="chapter-stack" aria-live="polite" aria-atomic="true">
          {stops.map((s,i)=><div key={s.id} className="chapter-body" aria-hidden={active!==i}>
            <h2 aria-label={s.service.name}><span>{s.title}</span><span>{s.service.name}</span></h2>
            <p>{s.text}</p>
            <strong>{price(s.service.amount)}<img src="./art/stroke.webp" alt=""/></strong>
          </div>)}
        </div>
        <div className="chapter-buttons">
          <button className="quote-it" onClick={()=>choose(service)} aria-haspopup="dialog">{items.includes(service)?'В моей смете':'Добавить в смету'}</button>
          <button className="proof" onClick={()=>show(service.example,service.id==="shop"?1:0,undefined,service.id!=="shop")} aria-haspopup="dialog">{stop.demo}</button>
        </div>
      </div>
      <div className="route-controls">
        <button aria-label="Предыдущий тариф" onClick={()=>move(active-1)}><ArrowLeft weight="light"/></button>
        <div className="route-options" role="group" aria-label="Выбор тарифа">
          {stops.map((s,i)=><button key={s.id} aria-pressed={i===active} onClick={()=>move(i)}>{s.short}<small>{price(s.service.amount)}</small></button>)}
        </div>
        <button aria-label="Следующий тариф" onClick={()=>move(active+1)}><ArrowRight weight="light"/></button>
        <a href="#prices">Все услуги</a>
      </div>
    </div>
  </section>
}
