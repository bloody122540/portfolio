import {useLayoutEffect} from 'react';
import {gsap} from 'gsap';
import {SplitText} from 'gsap/SplitText';

gsap.registerPlugin(SplitText);

// Stage only visible chapters. Native scrolling and anchor links remain in charge.
export function useChapters(){
  useLayoutEffect(()=>{
    const mm=gsap.matchMedia();
    mm.add('(prefers-reduced-motion: no-preference)',()=>{
      const splits=[],animations=[];
      const enter=(target,options)=>{
        const targets=typeof target==='string'?document.querySelectorAll(target):target;
        if(!targets?.length)return;
        animations.push(gsap.from(targets,{duration:.72,ease:'power3.out',...options}));
      };
      const watcher=new IntersectionObserver(entries=>{
        for(const entry of entries){
          if(!entry.isIntersecting)continue;
          const el=entry.target;
          watcher.unobserve(el);el.classList.add('arrived');
          const heading=el.querySelector('h2');
          if(el.id!=='tariffs'&&heading&&!heading.querySelector('span,img')&&heading.offsetWidth){
            const split=SplitText.create(heading,{type:'words',wordsClass:'revealed-word'});
            splits.push(split);
            enter(split.words,{yPercent:44,rotate:3,opacity:0,stagger:.084,duration:.85,
              clipPath:'inset(0% -18% 100% -18%)',onComplete:()=>split.revert()});
          }
          if(el.id==='works'){
            enter('.archive li',{opacity:0,x:-18,stagger:.058});
            enter('.folio-preview',{scale:.94,y:22,opacity:0,rotate:1.55,duration:1.1});
          }else if(el.id==='artist'){
            enter('.studio p',{opacity:0,y:15,stagger:.1,delay:.13});
            enter('.study',{opacity:0,rotation:-4,y:26,duration:1.04});
          }else if(el.id==='tariffs'){
            enter('.coast',{opacity:0,scale:.96,duration:1.23});
            enter('.chapter-no,.chapter-buttons',{opacity:0,y:13,stagger:.14});
          }else if(el.id==='contact'){
            enter('.letter p,.letter-actions,.colophon',{opacity:0,y:18,stagger:.12,delay:.1});
          }
        }
      },{rootMargin:'0px 0px -7% 0px'});
      document.querySelectorAll('#works,#artist,#tariffs,.price-intro,#contact').forEach(el=>watcher.observe(el));
      return ()=>{
        watcher.disconnect();
        animations.forEach(t=>t.revert());
        splits.forEach(s=>s.revert());
      };
    });
    return ()=>mm.revert();
  },[]);
}
