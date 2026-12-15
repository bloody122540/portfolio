import {useEffect,useRef} from 'react';
import {MotionPathPlugin} from 'gsap/MotionPathPlugin';

// Scene units match the original desk painting. Each fold shares a physical edge.
// Vertex data: along/across the crease, height, then texture coordinates.
const paper=[
  [232,0,0,876,93],[-13,-89,7,636,147],[2,-9,0,669,169],
  [-31,0,-66,662,232],[1,9,0,704,182],[-13,89,7,724,236],
  [-48,-89,-20,600,172],[-16,11,-37,711,204]
];
const panels=[[0,1,2],[0,2,3],[0,3,4],[0,4,5],[1,6,2],[3,7,4]];
const path=MotionPathPlugin.getRawPath('M748 388 C657 393 508 490 456 424 C384 330 596 311 580 247 C566 191 468 270 525 294 C564 314 625 273 672 205');
MotionPathPlugin.cacheRawPathMeasurements(path);
const pos=t=>MotionPathPlugin.getPositionOnPath(path,t,true);
const track=Array.from({length:161},(_,i)=>pos(i/160));
function face(g,pts){
  g.beginPath();
  pts.forEach(({x,y},i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  g.closePath();
}
function renderPanel(g,image,points,indices,bank){
  const [a,b,c]=indices.map(i=>points[i]);
  const [[,,,u,v],[,,,u1,v1],[,,,u2,v2]]=indices.map(i=>paper[i]);
  const det=(u1-u)*(v2-v)-(u2-u)*(v1-v);
  const x1=((b.x-a.x)*(v2-v)-(c.x-a.x)*(v1-v))/det;
  const x2=((c.x-a.x)*(u1-u)-(b.x-a.x)*(u2-u))/det;
  const y1=((b.y-a.y)*(v2-v)-(c.y-a.y)*(v1-v))/det;
  const y2=((c.y-a.y)*(u1-u)-(b.y-a.y)*(u2-u))/det;
  g.save();
  face(g,[a,b,c]);
  g.strokeStyle='#ead3b9';g.lineWidth=.72;g.stroke();
  g.clip();
  if(image.naturalWidth){
    g.transform(x1,y1,x2,y2,a.x-x1*u-x2*v,a.y-y1*u-y2*v);
    g.drawImage(image,0,0,1000,563);
  }else{
    g.fillStyle=indices[2]===3?'#d9aa77':'#fff9e8';
    g.fill();
  }
  g.restore();
  g.fillStyle='rgba(148,78,40,'+(Math.max(0,bank*(indices[1]===1?1:-1))*.22)+')';
  g.fill();
}
function render(g,image,t){
  g.clearRect(0,0,1000,564);
  const p=pos(t),size=.14+.86*(t*t*(3-2*t));
  const bank=Math.sin(9*t)*.46*Math.sin(t*Math.PI);
  const yaw=p.angle*Math.PI/180+.43*t**8;
  const pitch=.87+bank;
  const height=26+size*69+Math.sin(Math.PI*t)*92;
  const cos=Math.cos(yaw),sin=Math.sin(yaw);
  const mesh=paper.map(([u,v,z])=>{
    const f=z*Math.cos(pitch)+v*Math.sin(pitch);
    const across=v*Math.cos(pitch)-z*Math.sin(pitch);
    const k=820/(820-f);
    return {x:p.x+(cos*u-sin*across)*size*k,y:p.y+(sin*u+cos*across)*size*k,z:f,
      sx:p.x+(cos*u-sin*v)*size*.87-height*.38,sy:p.y+height+(sin*u+cos*v*.42)*size*.76};
  });
  g.save();
  g.lineWidth=1.1;
  g.strokeStyle='#68381499';g.setLineDash([6,5]);
  g.beginPath();
  for(let i=0;i<Math.floor(t*160);i++)g.lineTo(track[i].x,track[i].y);
  g.stroke();
  g.restore();
  if(!t)return;
  g.save();
  const shadow=mesh.map(q=>({x:q.sx,y:q.sy}));
  // Project only the soft cast shadow, with the solid silhouette off the canvas.
  const skew=g.getTransform().a;
  g.shadowOffsetX=1400*skew;
  g.shadowOffsetY=14*skew;
  g.shadowBlur=height*.125*skew;g.shadowColor='#61330545';
  g.translate(-1400,0);
  face(g,[shadow[0],shadow[1],shadow[2],shadow[5]]);
  g.fillStyle='#593109';g.fill();
  g.restore();
  const depth=tri=>tri.reduce((sum,i)=>sum+mesh[i].z,0);
  for(const tri of [...panels].sort((a,b)=>depth(a)-depth(b)))renderPanel(g,image,mesh,tri,bank);
}
export function PaperFlight(){
  const ref=useRef(),replay=useRef();
  useEffect(()=>{
    const canvas=ref.current,desk=canvas.parentElement;
    const g=canvas.getContext('2d');
    if(!g)return;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    const photo=new Image();
    let raf=0,visible=false,clock=0,previous=0,progress=0,loaded=false;
    const draw=()=>render(g,photo,progress);
    function size(){
      const width=Math.min(1750,Math.ceil(desk.clientWidth*(devicePixelRatio||1)));
      if(!width||canvas.width===width)return;
      canvas.width=width;canvas.height=Math.round(width*.563);
      g.setTransform(width/1000,0,0,width/1000,0,0);
      if(visible)draw();
    }
    function stop(){cancelAnimationFrame(raf);raf=0}
    function tick(now){
      if(!visible||document.hidden){stop();return}
      if(!clock)clock=now;
      const t=Math.min(1,(now-clock)/2650);
      if(now-previous>25||t===1){
        previous=now;
        progress=t<.76?t*1.14:.8664+.1336*(1-((1-t)/.24)**2);
        draw();
      }
      raf=t<1?requestAnimationFrame(tick):0;
    }
    function run(){
      stop();size();clock=0;
      if(reduce.matches||!visible||document.hidden){progress=1;draw();return}
      raf=requestAnimationFrame(tick);
    }
    replay.current=run;
    const onVisible=()=>{if(document.hidden){stop();progress=1}else if(visible)draw()};
    const watch=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting;
      if(!visible){stop();return}
      if(!loaded){
        loaded=true;photo.onload=draw;photo.src='./art/contact.webp';
        run();
      }else{progress=1;draw()}
    },{threshold:.18});
    watch.observe(desk);
    const resize=new ResizeObserver(size);
    resize.observe(desk);
    reduce.addEventListener('change',run);
    document.addEventListener('visibilitychange',onVisible);
    return ()=>{stop();watch.disconnect();resize.disconnect();photo.onload=null;
      reduce.removeEventListener('change',run);
      document.removeEventListener('visibilitychange',onVisible)};
  },[]);
  return <div className="desk">
    <canvas aria-hidden="true" ref={ref} width="1" height="1"/>
    <button type="button" aria-label="Повторить полёт самолётика" title="Повторить полёт" onClick={()=>replay.current?.()}/>
  </div>
}
