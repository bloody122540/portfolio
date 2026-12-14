const find=selector=>document.querySelector(selector);
const assets=[...document.querySelectorAll('[data-asset]')];
const periods=[...document.querySelectorAll('.periods button')];
const quotes=[...document.querySelectorAll('[data-quote]')];
let index=0, period=0;
function chart(){
  assets.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===index)));
  periods.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===period)));
  const selected=quotes[index];
  const price=selected.querySelector('b').textContent;
  find('#price').textContent=price;
  find('#chart').setAttribute('aria-label',[assets[index].innerText,periods[period].innerText,price].join(', '));
  // Stable sample series. No market feed or customer data.
  let seed=381+index*17+period*571;
  const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)-.5;
  let y=0;
  const values=Array.from({length:121},(_,i)=>{
    y+=noise()*18;
    return y+Math.sin(i/(6+period))*13+noise()*12;
  });
  const drift=[-119,-75,84,-45][index]*[1,-.38,1.4][period]+values[0]-values.at(-1);
  const series=values.map((p,i)=>p+i/120*drift);
  const min=Math.min(...series),range=Math.max(...series)-min;
  const path='M'+series.map((p,i)=>i*8+' '+(18+230*(p-min)/range).toFixed(2)).join('L');
  find('#plot').setAttribute('d',path);
  find('#area').setAttribute('d',path+'L960 270H0Z');
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
    find('#plot').animate([{strokeDasharray:'1',strokeDashoffset:1},{strokeDasharray:'1',strokeDashoffset:0}],{duration:790,easing:'ease-out'});
    find('#area').animate([{opacity:0},{opacity:1}],{duration:900});
  }
}
assets.forEach((b,i)=>{b.onclick=quotes[i].onclick=()=>{index=i;chart()}});
periods.forEach((b,i)=>b.onclick=()=>{period=i;chart()});
chart();
const slider=find('#riskRange');
function balance(){
  find('.pie').style.setProperty('--weight',slider.value+'%');
  find('#shares').textContent=slider.value+'%';
  find('#bonds').textContent=(100-slider.value)+'%';
  slider.setAttribute('aria-valuetext',slider.value+'%');
}
slider.addEventListener('input',balance);
balance();
find('form').onsubmit=e=>{
  e.preventDefault();
  find('.ready h3').textContent=find('#account').value.trim();
  e.target.hidden=true;
  find('.ready').hidden=false;
  find('.ready a').focus({preventScroll:true});
  find('.mast .outline').textContent='Мой счёт';
};
const bull=find('.sculpt img');
if(matchMedia('(pointer:fine) and (prefers-reduced-motion:no-preference)').matches){
  find('.hero').addEventListener('pointermove',e=>{
    bull.style.transform='perspective(1200px) rotateY('+((e.clientX/innerWidth-.5)*12)+'deg) rotateX('+((.5-e.clientY/innerHeight)*7)+'deg)';
  });
  find('.hero').onpointerleave=()=>bull.style.removeProperty('transform');
}
