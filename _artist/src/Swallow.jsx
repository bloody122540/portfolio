import {useLayoutEffect,useRef} from 'react';
import {gsap} from 'gsap';
import {MotionPathPlugin} from 'gsap/MotionPathPlugin';
import './swallow.css';

gsap.registerPlugin(MotionPathPlugin);

// The two wings fold around the spine independently, so the body keeps its shape.
export function Swallow(){
  return <span className="fold-bird" aria-hidden="true">
    <i className="far-wing"><i/></i>
    <i className="tail"/>
    <i className="breast"/>
    <i className="beak"/>
    <i className="near-wing"><i/></i>
  </span>
}

const arc='M-20 142 C88 174 144 66 242 80 S372 187 444 120 C503 62 418 53 427 103 S571 100 610 75 C746 -7 775 126 918 49 L1030 10';
export function Flight({stage}){
  const route=useRef(),pilot=useRef();
  useLayoutEffect(()=>{
    const bird=pilot.current;
    const observer=new IntersectionObserver(([entry])=>{
      bird.classList.toggle('in-view',entry.isIntersecting);
    });
    observer.observe(bird);
    return ()=>observer.disconnect();
  },[]);
  useLayoutEffect(()=>{
    const trail=route.current;
    const stop=[.225,.586,.911][stage];
    const mm=gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const point={};
      const routePath=MotionPathPlugin.getRawPath(arc);
      MotionPathPlugin.cacheRawPathMeasurements(routePath);
      const draw=t=>{
        MotionPathPlugin.getPositionOnPath(routePath,t,true,point);
        pilot.current.style.left=point.x/10+'%';
        pilot.current.style.top=point.y/2+'%';
        pilot.current.style.setProperty('--tilt', Math.max(-28,Math.min(25,point.angle))+'deg');
        trail.style.strokeDashoffset=String(1-t);
        trail.dataset.progress=String(t);
      };
      const last=Number(trail.dataset.progress??stop);
      const cursor={t:last};
      draw(last);
      const flight=gsap.to(cursor,{t:stop,duration:last===stop?0:1.16,ease:'power2.inOut',onUpdate:()=>draw(cursor.t)});
      return ()=>flight.kill();
    });
    mm.add('(prefers-reduced-motion: reduce)',()=>{
      pilot.current.style.left='72%';
      pilot.current.style.top='35%';
      trail.style.strokeDashoffset='1';
    });
    return ()=>mm.revert();
  },[stage]);
  return <div className="flight" aria-hidden="true">
    <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
      <defs><mask id="airline" maskUnits="userSpaceOnUse" x="0" y="0" width="1000" height="200">
        <path d={arc} ref={route} fill="none" stroke="white" strokeWidth="8" pathLength="1" strokeDasharray="1" strokeDashoffset="1"/>
      </mask></defs>
      <path d={arc} stroke="currentColor" fill="none" strokeWidth="1.25" strokeDasharray="5 6" vectorEffect="non-scaling-stroke" mask="url(#airline)"/>
    </svg>
    <span ref={pilot} className="pilot"><Swallow/></span>
  </div>
}
