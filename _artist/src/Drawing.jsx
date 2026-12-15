import {Watermark} from './Watermark';
import {useEffect,useLayoutEffect,useRef} from 'react';

// Small timing maps drive all the brush passes. No full-size pixel reads on scroll.
const clamp=v=>Math.max(0,Math.min(1,v));
const quiet=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
const picture=slug=>'./art/'+slug+'.webp';
const pencil=slug=>'./traces/'+slug+'.webp';
const images=new Map();
function read(src){
  if(images.has(src))return images.get(src);
  const el=new Image();
  el.decoding='async';
  el.src=src;
  const ready=el.decode().then(()=>el).catch(()=>{images.delete(src);return null});
  images.set(src,ready);
  if(images.size>6)images.delete(images.keys().next().value);
  return ready;
}
function surface(w,h){
  const el=document.createElement('canvas');
  el.width=w; el.height=h;
  return el.getContext('2d');
}
let maps;
function makeMaps(){
  if(maps)return maps;
  const width=320,height=180,count=width*height;
  const passes=[0,1,2].map(()=>new Uint16Array(count));
  let seed=105;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  const grain=Float32Array.from({length:256*256},random);
  function puddle(x,y){
    const i=Math.floor(x),j=Math.floor(y),u=x-i,v=y-j;
    const q=(j&255)*256+(i&255);
    return (grain[q]*(1-u)+grain[q+1]*u)*(1-v)+(grain[q+256]*(1-u)+grain[q+257]*u)*v;
  }
  for(let y=0,k=0;y<height;y++)for(let x=0;x<width;x++,k++){
    const u=x/width,v=y/height;
    const sweep=u*.86+(1-v)*.14;
    const bristle=(random()-.5)*.032;
    const rub=(x*.038+y*.085)+Math.sin(y*.08)*.12;
    const mark=(x*.1+y*.135)+Math.sin(x*.047)*.21;
    const pool=puddle(x/36,y/27)*.18+puddle(x/9,y/8)*.076+puddle(x/2,y/2)*.04;
    // Rub in broad diagonal bands, then draw fine hatching. Pigment blooms from the subject.
    passes[0][k]=1000*(1-clamp(.05+.72*sweep+.16*Math.abs(Math.sin(rub))+.035*Math.sin(13*rub)+bristle));
    passes[1][k]=1000*clamp(.04+.65*sweep+.16*Math.abs(Math.cos(mark))+.10*puddle(x/19,y/20)+bristle);
    passes[2][k]=1000*clamp(.55*Math.hypot((u-.674)*1.57,v-.47)+pool+.088*Math.abs(Math.sin(rub*.55))+bristle);
  }
  const mask=surface(width,height);
  const pixels=mask.createImageData(width,height);
  maps=(layer,i,fraction)=>{
    if(fraction>=1)return;
    const times=passes[i],data=pixels.data;
    const position=fraction*1090,spread=i===1?35:73;
    for(let k=0,j=3;k<count;k++,j+=4)
      data[j]=(position-times[k])*(255/spread);
    mask.putImageData(pixels,0,0);
    layer.globalCompositeOperation='destination-in';
    layer.drawImage(mask.canvas,0,0,layer.canvas.width,layer.canvas.height);
    layer.globalCompositeOperation='source-over';
  };
  return maps;
}

export function Drawing({slug,next,medium}){
  const still=useRef(),board=useRef(),committed=useRef(slug),busy=useRef(false);
  const first=useRef(true);

  useEffect(()=>{
    if(quiet()||navigator.connection?.saveData)return;
    const id=setTimeout(()=>{
      if(board.current?.parentElement.getBoundingClientRect().bottom>0){read(picture(next));read(pencil(next))}
    },1150);
    return ()=>clearTimeout(id);
  },[next]);
  useLayoutEffect(()=>{
    const canvas=board.current,photo=still.current;
    const intro=first.current;
    if(!intro&&committed.current===slug&&!busy.current)return;
    let cancelled=false,frame=0;
    const signal=matchMedia('(prefers-reduced-motion: reduce)');
    const finish=()=>{
      cancelAnimationFrame(frame);
      if(cancelled)return;
      first.current=false;
      photo.classList.remove('waiting');
      photo.src=picture(slug);
      photo.style.visibility='visible';
      canvas.hidden=true;
      canvas.width=1;canvas.height=1;
      committed.current=slug;
      busy.current=false;
    };
    if(quiet()||medium!==1||navigator.connection?.saveData||canvas.parentElement.getBoundingClientRect().bottom<1||
      (intro&&location.hash&&location.hash!=='#top')){finish();return}
    if(intro)photo.classList.add('waiting');
    const stop=()=>{if(document.hidden||signal.matches){finish();cancelled=true}};
    document.addEventListener('visibilitychange',stop);
    signal.addEventListener('change',stop);
    const render=async()=>{
      const [color,trace,paper]=await Promise.all([read(picture(slug)),read(pencil(slug)),read(picture('paper'))]);
      if(cancelled)return;
      if(!color||!trace||!paper||(!intro&&!photo.naturalWidth)||document.hidden||canvas.parentElement.getBoundingClientRect().bottom<=0){finish();return}
      const mask=makeMaps();
      const small=innerWidth<760||navigator.hardwareConcurrency<=4||navigator.deviceMemory<=4;
      const w=small?800:1200,h=w*9/16;
      const drawing=surface(w,h),layer=surface(w,h),old=surface(w,h);
      const screen=canvas.getContext('2d');
      if(!screen||!drawing||!layer||!old){finish();return}
      if(!intro)old.drawImage(busy.current?canvas:photo,0,0,w,h);
      drawing.fillStyle=drawing.createPattern(paper,'repeat');
      drawing.fillRect(0,0,w,h);
      drawing.globalCompositeOperation='multiply';
      drawing.drawImage(trace,0,0,w,h);
      drawing.globalCompositeOperation='source-over';
      canvas.width=w;canvas.height=h;
      const interrupted=busy.current;
      first.current=false;
      photo.classList.remove('waiting');
      busy.current=true;
      screen.drawImage(old.canvas,0,0);
      canvas.hidden=false;
      photo.style.visibility='hidden';
      const start=performance.now();
      let last=-100;
      const duration=intro?1720:interrupted?690:1220;
      const paint=(image,i,fraction)=>{
        if(fraction<=0)return;
        if(fraction>=1){screen.drawImage(image,0,0,w,h);return}
        layer.clearRect(0,0,w,h);
        layer.drawImage(image,0,0,w,h);
        mask(layer,i,fraction);
        screen.drawImage(layer.canvas,0,0);
      };
      function tick(now){
        if(cancelled)return;
        const t=(now-start)/duration;
        if(t>=1||canvas.parentElement.getBoundingClientRect().bottom<0){finish();return}
        if(now-last>=(small?30:20)){
          last=now;
          screen.clearRect(0,0,w,h);
          if(intro){
            paint(drawing.canvas,1,.28+t*2.35);
            paint(color,2,(t-.28)/.72);
          }else{
            paint(old.canvas,0,1-t/.36);
            paint(drawing.canvas,1,(t-.04)/.5);
            paint(color,2,(t-.39)/.61);
          }
        }
        frame=requestAnimationFrame(tick);
      }
      frame=requestAnimationFrame(tick);
    };
    render().catch(finish);
    return ()=>{
      cancelled=true;
      cancelAnimationFrame(frame);
      signal.removeEventListener('change',stop);
      document.removeEventListener('visibilitychange',stop);
    };
  },[slug,medium]);
  return <div className="illustrations" aria-hidden="true">
    <img ref={still} src={picture(committed.current)} fetchPriority="high" alt=""/>
    <canvas ref={board} hidden width="1" height="1"/>
    <div className="carbon">{(medium===0||(!navigator.connection?.saveData&&!quiet()&&medium===1))&&<img key={slug} alt="" src={pencil(slug)}/>}</div>
    {medium!==2&&<Watermark slug={slug} graphite={medium===0}/>}
  </div>
}
