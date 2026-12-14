import {Showroom} from './Showroom';
import {ScreenStrip,shot} from './Works';
import {useRef} from 'react';
import {Monitor} from '@phosphor-icons/react/dist/csr/Monitor';
import {DeviceTablet} from '@phosphor-icons/react/dist/csr/DeviceTablet';
import {DeviceMobile} from '@phosphor-icons/react/dist/csr/DeviceMobile';
import {CornersIn} from '@phosphor-icons/react/dist/csr/CornersIn';
import {CornersOut} from '@phosphor-icons/react/dist/csr/CornersOut';
import {X} from '@phosphor-icons/react/dist/csr/X';

const views=[
  ['Компьютер', Monitor, '', 'на компьютере'],
  ['Планшет', DeviceTablet, 'tablet-', 'на планшете'],
  ['Телефон', DeviceMobile, 'phone-', 'на телефоне']
];

export function Devices({item,frame,setFrame,device,setDevice,live,setLive,zoom,setZoom,close,children}){
  const gesture=useRef(),group=useRef(),suppress=useRef(false),dir=useRef(1);
  function select(index,delta=index-device){
    dir.current=Math.sign(delta);
    setDevice((index+views.length)%views.length);
  }
  function keyboard(e){
    if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.stopPropagation();
    e.preventDefault();
    const delta=e.key==='ArrowRight'?1:-1;
    select(device+delta,delta);
    if(group.current.contains(e.target))
      group.current.children[(device+delta+views.length)%views.length].focus({preventScroll:true});
  }
  function start(e){
    if(!e.isPrimary||e.button!==0)return;
    suppress.current=false;
    gesture.current={x:e.clientX,y:e.clientY};
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function track(e){
    if(!gesture.current||!e.isPrimary)return;
    const dx=e.clientX-gesture.current.x;
    if(Math.abs(dx)>9){
      suppress.current=true;
      e.currentTarget.style.setProperty('--shift',Math.max(-76,Math.min(76,dx*.46))+'px');
    }
  }
  function end(e){
    if(!gesture.current||!e.isPrimary)return;
    const dx=e.clientX-gesture.current.x,dy=e.clientY-gesture.current.y;
    gesture.current=null;
    e.currentTarget.style.removeProperty('--shift');
    if(e.type==='pointerup'&&Math.abs(dx)>35&&Math.abs(dx)>Math.abs(dy)*1.3){
      const delta=-Math.sign(dx);
      suppress.current=true;
      select(device+delta,delta);
    }
  }
  return <>
    <div className="case-bar">
      <button className="try-tab" aria-pressed={live} onClick={()=>setLive(!live)}>В действии</button>
      <div role="group" aria-label="Версия сайта" className="switch" onKeyDown={keyboard} ref={group}>
        {views.map(([label,Icon],i)=><button key={label} aria-pressed={!live&&device===i} onClick={()=>select(i)}><Icon aria-hidden="true"/>{label}</button>)}
      </div>
      <button aria-label="Закрыть проект" onClick={close}><X weight="light"/></button>
    </div>
    <div className="case-main">
      {live?<Showroom item={item}/>:<div className="case-screens">
      <button className="proof-window" onKeyDown={keyboard} aria-label={zoom?'Уменьшить макет':'Увеличить макет'}
        onPointerDown={start} onPointerMove={track} onPointerCancel={end} onPointerUp={end}
        onClick={e=>{if(!e.detail||!suppress.current)setZoom(!zoom)}}>
        <span className="proof-stage" key={item.slug+frame} style={{'--direction':dir.current}}>
          {views.map(([,,prefix,suffix],i)=>{
            const path=shot(item,frame,prefix);
            return <img key={prefix} className={'proof-'+i} draggable="false" aria-hidden={i!==device} src={path} alt={item.name+' '+suffix}/>;
          })}
        </span>
        <span className="expand-icon" aria-hidden="true">{zoom?<CornersIn/>:<CornersOut/>}</span>
      </button>
      <ScreenStrip item={item} frame={frame} choose={setFrame}/>
      </div>}
      {children}
    </div>
  </>
}
