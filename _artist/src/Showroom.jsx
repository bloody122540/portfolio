import {useLayoutEffect,useRef,useState} from 'react';
import {gsap} from 'gsap';
import {Flip} from 'gsap/Flip';
import {ArrowLeft} from '@phosphor-icons/react/dist/csr/ArrowLeft';
import {ArrowRight} from '@phosphor-icons/react/dist/csr/ArrowRight';
import './showroom.css';

gsap.registerPlugin(Flip);
export const actions={
  'pokolenie-plitki':'Примерить плитку',fm:'Подобрать машину',baranov:'Выбрать ситуацию',
  hazze:'Листать съёмку','nike-air-mag':'Выбрать размер','fit-studio':'Выбрать тренировку','leader-classic':'Настроить диаграмму'
};
function Options({label,items,active,pick}){
  return <div className="try-options" role="group" aria-label={label}>{items.map((s,i)=>
    <button type="button" key={s} onClick={()=>pick(i)} aria-pressed={i===active}>{s}</button>)}</div>
}

const finishes=[['Бордовый','#85292a'],['Золотой','#b38037'],['Графит','#494947']];
function Room(){
  const [tile,pick]=useState(0);
  const [split,move]=useState(100);
  return <div className="room-sample">
    <div className="try-image">
      <svg viewBox="0 0 900 600" role="img" aria-label={'Ванная, оттенок плитки '+finishes[tile][0]}>
        <defs>
          <clipPath id="wall"><path clipRule="evenodd" d="M178 138H805L900 109V511L859 492L854 424Q882 422 876 390Q875 384 837 382Q843 336 832 334L826 331V320L807 316L805 330Q788 332 792 362L771 362V366L758 367L763 380Q741 381 741 389Q735 417 767 421L764 470H698Q729 416 732 339Q732 326 445 327L444 292H465V262H460V279H445L444 216Q446 184 458 184Q474 182 475 223H483Q481 175 459 175Q434 176 435 217V264H424V212H416V263H414V276H417L414 327Q215 328 212 339Q211 411 245 470H178Z M426 277H435V327H424Z"/></clipPath>
          <clipPath id="reveal-wall"><rect width={split*9} height="600"/></clipPath>
        </defs>
        <image width="900" height="600" href="../pokolenie-plitki/assets/preview-bath.webp"/>
        <g clipPath="url(#wall)" style={{mixBlendMode:'color'}}>
          <rect clipPath="url(#reveal-wall)" width="900" height="600" fill={finishes[tile][1]} opacity={tile?1:0}/>
        </g>
        {tile>0&&split<100&&<path d={'M'+split*9+' 0v600'} stroke="#fff9ee" strokeWidth="3"/>}
      </svg>
      <img className="underpainting" src="./art/pokolenie-plitki.webp" alt=""/>
      {tile!==0&&<div className="compare-wall"><label>Сравнить с бордовым<input aria-label="Доля нового оттенка" type="range" min="0" max="100" value={split} onChange={e=>move(Number(e.target.value))}/></label></div>}
    </div>
    <div className="try-options" role="group" aria-label="Оттенок плитки">
      {finishes.map(([label,color],i)=><button key={label} aria-pressed={i===tile} onClick={()=>{pick(i);move(100)}}><i style={{background:color}}/>{label}</button>)}
    </div>
    <small>Примерка цвета на стене. Оттенки условные.</small>
  </div>
}

const cars=[['tiggo','CHERY Tiggo'],['evolute','Evolute'],['polo','Volkswagen Polo'],['tractor','Тягач'],['tipper','Самосвал']];
function Fleet(){
  const [group,pick]=useState(0), grid=useRef(),before=useRef();
  const filtered=cars.filter((_,i)=>!group||(i<3?1:2)===group);
  function choose(i){
    if(i===group)return;
    if(!matchMedia('(prefers-reduced-motion: reduce)').matches)
      before.current=Flip.getState([...grid.current.children]);
    pick(i);
  }
  useLayoutEffect(()=>{
    if(!before.current)return;
    const animation=Flip.from(before.current,{targets:[...grid.current.children],duration:.48,ease:'power2.out',scale:true});
    before.current=null;
    return ()=>animation.kill();
  },[group]);
  return <div className="fleet-sample">
    <Options label="Тип машины" items={['Все','Легковые','Грузовые']} active={group} pick={choose}/>
    <div className="try-image" ref={grid}>
      {filtered.map(([code,label])=><figure key={code}><img src={'../Исходники/assets/fleet/'+code+'.webp'} alt=""/><figcaption>{label}</figcaption></figure>)}
    </div>
    <small aria-live="polite">В подборке моделей: {filtered.length}</small>
  </div>
}

const questions=[
  ['Вам должны деньги','Проверю, чем подтверждается долг. Если должник уже проходит банкротство, помогу подать заявление о включении требований в реестр кредиторов.'],
  ['Оспаривают сделку','Разберу доводы другой стороны. Вместе соберём документы, которые подтверждают оплату, поставку или выполнение работ.'],
  ['Требуют долги компании','Разберу, какие решения руководителя ставят под сомнение. Помогу подготовить возражения по заявлению о субсидиарной ответственности.']
];
function Practice(){
  const [active,pick]=useState(0);
  return <div className="law-sample">
    <div className="try-image"><img src="../baranov/assets/images/office-683x1024.webp" alt="Виктор Баранов в кабинете"/>
      <div><strong>Практика</strong><Options label="Ваша ситуация" items={questions.map(q=>q[0])} active={active} pick={pick}/>
      <p aria-live="polite" key={active}>{questions[active][1]}</p></div>
    </div>
  </div>
}

function Gallery({nike=false}){
  const [i,pick]=useState(0),[size,setSize]=useState(41),touch=useRef();
  const photos=nike?['right','left','back'].map(s=>'../nike-air-mag/images/product-slides/nike-air-mag-'+s+'.webp'):
    [1,4,3].map(n=>'../hazze/images/portfolio/portfolio-'+n+'.jpg').concat('../hazze/images/blog/blog-5.jpg');
  const label=nike?['Справа','Слева','Сзади']:['Портрет в шляпе','Портрет с розой','Синий свет','Пурпурный свет'];
  const slide=d=>pick(n=>(n+d+photos.length)%photos.length);
  return <div className={nike?'shoe-sample':'editorial-sample'}>
    <div className="try-image" onTouchStart={e=>touch.current=e.touches.length===1?e.touches[0]:null}
      onTouchEnd={e=>{if(!touch.current)return;const t=e.changedTouches[0],x=t.clientX-touch.current.clientX;if(Math.abs(x)>42&&Math.abs(x)>Math.abs(t.clientY-touch.current.clientY)*1.5)slide(-Math.sign(x));touch.current=null}}>
      <img key={i} src={photos[i]} alt={label[i]}/>
      <button onClick={()=>slide(-1)} aria-label="Предыдущий кадр"><ArrowLeft/></button>
      <button onClick={()=>slide(1)} aria-label="Следующий кадр"><ArrowRight/></button>
    </div>
    {nike?<><Options label="Выбор размера" items={[38,40,41,42,44,45]} active={[38,40,41,42,44,45].indexOf(size)} pick={n=>setSize([38,40,41,42,44,45][n])}/>
      <small aria-live="polite">{label[i]} · Выбран размер {size}</small></>:
      <div className="contact-sheet">{photos.map((src,n)=><button aria-pressed={i===n} key={src} onClick={()=>pick(n)}><img alt={label[n]} src={src}/></button>)}</div>}
  </div>
}
function Training(){
  const [type,pick]=useState(0);
  return <div className="coach-sample">
    <div className="try-image">{['Кардио','Силовые'].map((name,i)=><button key={name} aria-pressed={type===i} onClick={()=>pick(i)}>
      <img alt="" src={'../fit-studio/images/coach-'+(i?'strength':'cardio')+'.webp'}/><span>{name}</span></button>)}</div>
    <p key={type} aria-live="polite">{type?'После разминки тренер подберёт вес гантелей и покажет упражнения для ног, спины и плеч.':'Тренер покажет технику прыжков со скакалкой. Короткие серии чередуются с отдыхом.'}</p>
  </div>
}
function Gauge(){
  const [score,change]=useState(25);
  const name=score<33?'Низкий риск':score<66?'Средний риск':'Высокий риск';
  return <div className="gauge-sample"><div className="try-image">
    <svg viewBox="0 0 340 187" aria-hidden="true">
      <path d="M20 169a150 150 0 1 1 300 0" fill="none" stroke="#343435" strokeWidth="14" strokeLinecap="round"/>
      <path d="M20 169a150 150 0 1 1 300 0" fill="none" stroke="#72c08e" strokeWidth="14" pathLength="100" strokeDasharray={score+' 100'} strokeLinecap="round"/>
      <text x="170" y="126" fontSize="50" textAnchor="middle" fill="#fff">{Math.round(score/5)}%</text>
      <text x="170" y="160" fontSize="16" textAnchor="middle" fill="#b9e8ca">{name}</text>
    </svg>
    <input type="range" min="0" max="100" value={score} aria-label="Уровень риска" aria-valuetext={name+', '+score+' из 100'} onChange={e=>change(Number(e.target.value))}/>
    <small>Демонстрация интерфейса. Данные условные.</small>
  </div></div>
}
export function Showroom({item}){
  const Example={'pokolenie-plitki':Room,baranov:Practice,fm:Fleet,hazze:Gallery,'nike-air-mag':Gallery,'fit-studio':Training,'leader-classic':Gauge}[item.slug];
  return <div className="showroom" key={item.slug} role="group" aria-label={actions[item.slug]}><Example nike={item.slug==='nike-air-mag'}/></div>
}
