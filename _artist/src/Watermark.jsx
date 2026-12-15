import {useEffect,useRef} from 'react';

// Low resolution alpha, full image texture. No video, GPU filters or idle frame loop.
function nib(){
  const stamp=document.createElement('canvas');
  stamp.width=stamp.height=144;
  const g=stamp.getContext('2d');
  let s=298;
  const rand=()=>((s=Math.imul(s,1664525)+1013904223>>>0)/4294967296);
  const a=g.createImageData(144,144);
  for(let y=-72,k=3;y<72;y++)for(let x=-72;x<72;x++,k+=4){
    const t=Math.atan2(y,x);
    const edge=49+4*Math.sin(9*t)+3*Math.cos(17*t)+1.55*Math.cos(t*55)+
      3*Math.sin((x+y*2)*.5)+3*Math.cos((x-y)*.37);
    const depth=(edge-Math.hypot(x,y)+(rand()-.5)*10)/16;
    a.data[k]=depth>0?255*depth:rand()<.023&&depth>-.6?115:0;
  }
  g.putImageData(a,0,0);
  return stamp;
}
let brush;
export function Watermark({slug,graphite}){
  const ref=useRef();
  useEffect(()=>{
    const canvas=ref.current,frame=canvas.parentElement,hero=frame.parentElement;
    const reduce=matchMedia('(prefers-reduced-motion: reduce)');
    if(navigator.connection?.saveData)return;
    const alt=new Image();
    let ready=false,busy=false,raf=0,previous,lastTime=0,pts=[],active=false,ctx;
    let overlay;
    function clear(){
      cancelAnimationFrame(raf);
      raf=0;pts=[];previous=null;active=false;
      canvas.hidden=true;
    }
    function prepare(){
      busy=true;
      alt.src='./'+(graphite?'art/':'traces/')+slug+'.webp';
      alt.decode().then(()=>{
        if(!busy)return;
        brush??=nib();
        overlay=document.createElement('canvas');
        overlay.width=960;overlay.height=540;
        const g=overlay.getContext('2d');
        if(!g)return;
        if(!graphite){
          g.fillStyle='#f9e7d2';g.fillRect(0,0,960,540);
          g.globalCompositeOperation='multiply';
        }
        g.drawImage(alt,0,0,960,540);
        ready=true;
        if(pts.length&&!raf)raf=requestAnimationFrame(draw);
      }).catch(clear);
    }
    function draw(now){
      raf=0;
      if(reduce.matches||document.hidden||hero.getBoundingClientRect().bottom<=0){clear();return}
      if(now-lastTime<25){raf=requestAnimationFrame(draw);return}
      lastTime=now;
      pts=pts.filter(p=>now-p.born<1150);
      if(!pts.length){clear();return}
      if(!ctx){
        canvas.width=960;canvas.height=540;
        ctx=canvas.getContext('2d');
        if(!ctx){clear();return}
      }
      canvas.hidden=false;
      ctx.clearRect(0,0,960,540);
      for(const {x,y,born,r} of pts){
        const t=Math.max(0,(now-born)/1150);
        const size=r*(1+Math.min(.2,t*1.6)-.46*t*t);
        ctx.globalAlpha=Math.max(0,Math.min(.96,(1-t)**2*2.6));
        ctx.drawImage(brush,x-size,y-size,size*2,size*2);
      }
      ctx.globalAlpha=1;
      ctx.globalCompositeOperation='source-in';
      ctx.drawImage(overlay,0,0);
      ctx.globalCompositeOperation='source-over';
      raf=requestAnimationFrame(draw);
    }
    function mark(e){
      if(reduce.matches||document.hidden||!e.isPrimary||e.target!==hero||
        !frame.querySelector('canvas').hidden||hero.closest('[inert]'))return;
      const rect=canvas.parentElement.getBoundingClientRect();
      const scale=Math.max(rect.width/960,rect.height/540);
      const dx=e.clientX-rect.left,dy=e.clientY-rect.top;
      if(dx<0||dy<0||dx>rect.width||dy>rect.height)return;
      if(!active){
        const pos=getComputedStyle(frame.firstElementChild).objectPosition.split(' ');
        active={ox:(rect.width-960*scale)*parseFloat(pos[0])/100,oy:(rect.height-540*scale)*parseFloat(pos[1])/100};
      }
      const x=(dx-active.ox)/scale,y=(dy-active.oy)/scale;
      if(x<338||y<28||y>510)return;
      const born=performance.now();
      const r=e.pointerType==='touch'?116:86;
      let gap=previous?Math.hypot(x-previous.x,y-previous.y):0;
      if(previous&&gap<3&&born-previous.born<38)return;
      if(previous&&born-previous.born<110&&gap<210){
        const count=Math.ceil(gap/22);
        for(let i=1;i<count;i++)pts.push({x:previous.x+(x-previous.x)*i/count,y:previous.y+(y-previous.y)*i/count,born,r});
      }
      pts.push(previous={x,y,born,r});
      if(pts.length>38)pts.splice(0,pts.length-38);
      if(!busy)prepare();
      if(ready&&!raf)raf=requestAnimationFrame(draw);
    }
    const leave=()=>{previous=null};
    hero.addEventListener('pointermove',mark,{passive:true});
    hero.addEventListener('pointerdown',mark,{passive:true});
    hero.addEventListener('pointerleave',leave);
    window.addEventListener('resize',clear);
    document.addEventListener('visibilitychange',clear);
    return ()=>{
      busy=false;clear();
      hero.removeEventListener('pointermove',mark);
      hero.removeEventListener('pointerdown',mark);
      hero.removeEventListener('pointerleave',leave);
      window.removeEventListener('resize',clear);
      document.removeEventListener('visibilitychange',clear);
    };
  },[slug,graphite]);
  return <canvas className="watermark" ref={ref} width="1" height="1" hidden/>;
}
