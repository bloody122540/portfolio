'use strict';
const one = (selector, root = document) => root.querySelector(selector);
const all = (selector, root = document) => [...root.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const ease = 'cubic-bezier(.21,.82,.22,1)';
const wrap = (index, length) => (index + length) % length;
const number = n => String(n).padStart(2, '0');

function animate(el, frames, duration, delay = 0) {
  if (reduced.matches || !el.animate) return;
  return el.animate(frames, { duration, delay, easing: ease, fill: 'backwards' });
}

// The page remains readable even when scripts or motion are disabled.
const menu = one('.menu');
const nav = one('#navigation');
menu.hidden = false;
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  if (open) one('a', nav).focus({preventScroll:true});
}
menu.addEventListener('click', () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', e => { if (!menu.contains(e.target)) toggleMenu(false); });
document.addEventListener('focusin', e => {
  if (!menu.contains(e.target) && !nav.contains(e.target)) toggleMenu(false);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false);
    menu.focus();
  }
});
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    let order = 0;
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      target.classList.add('shown');
      if (target.getBoundingClientRect().top > 0) {
        animate(target, [{opacity:0,transform:'translateY(32px)'},{opacity:1,transform:'none'}], 640, (order++ % 3) * 70);
      }
    }
  }, {threshold:.035});
  all('[data-in]').forEach(el => observer.observe(el));
}

// Only shot IDs are shared across pages. Names and email never enter storage.
const key = 'hazze.references.v1';
const saved = new Set();
const params = new URLSearchParams(location.search);
const ids = all('.look, .choices button').map(el => el.dataset.id || el.dataset.save);
function readSelection() {
try {
  for (const id of JSON.parse(sessionStorage.getItem(key) || '[]')) if (ids.includes(id)) saved.add(id);
} catch { /* Storage is optional. The brief link also carries the selection. */ }
}
readSelection();
for (const id of (params.get('looks') || '').split(',')) if (ids.includes(id)) saved.add(id);
const finishes = new Map();
function readFinishes(list) {
  for (const pair of list.split(',')) {
    const [id, grade] = pair.split(':');
    if (ids.includes(id) && ['film','mono'].includes(grade)) finishes.set(id,grade);
  }
}
try { readFinishes(sessionStorage.getItem(key+'.finishes') || ''); } catch { /* Optional storage */ }
readFinishes(params.get('finish') || '');
const reference = params.get('shot');
if (ids.includes(reference)) saved.add(reference);

function updateSelection() {
  const grades = [...finishes].map(([id,f])=>id+':'+f).join(',');
  try {
    if (ids.length) {
      sessionStorage.setItem(key,JSON.stringify([...saved]));
      sessionStorage.setItem(key+'.finishes',grades);
    }
  } catch { /* Private browsing can disallow writes. */ }
  for (const button of all('[data-save]')) {
    button.hidden = false;
    const active = saved.has(button.dataset.save);
    button.setAttribute('aria-pressed',String(active));
    const label = one('span:not(.icon)',button);
    if (label) label.textContent = active ? 'Saved to brief' : 'Save to brief';
  }
  if (ids.length) {
    one('[data-count]').textContent = saved.size ? '('+saved.size+')' : '';
    for (const link of all('a[href*="contact.html"]')) {
      const url = new URL(link.href);
      url.searchParams.delete('looks');
      url.searchParams.delete('finish');
      if (grades) url.searchParams.set('finish',grades);
      if (saved.size) url.searchParams.set('looks',[...saved].join(','));
      link.href = url.href;
    }
  }
  if (one('.selection')) {
    one('.selection').hidden = !saved.size;
    one('.selection span').textContent = saved.size+' reference'+(saved.size===1?'':'s')+' saved';
  }
  if (one('.chosen')) {
    for (const choice of all('.choices button')) choice.dataset.finish=finishes.get(choice.dataset.save) || 'original';
    one('.chosen').textContent = [...saved].map(id=>one('[data-save="'+id+'"]').getAttribute('aria-label')+(finishes.has(id)?' ('+finishes.get(id)+')':'')).join(' · ') || 'No references selected yet.';
  }
}
all('[data-save]').forEach(button=>button.addEventListener('click',()=>{
  const id = button.dataset.save;
  if (saved.has(id)) saved.delete(id);
  else saved.add(id);
  updateSelection();
  animate(button,[{transform:'scale(.89)'},{transform:'scale(1.05)'},{transform:'none'}],350);
  if (one('#review') && !one('#review').hidden) editBrief(false);
}));
updateSelection();
window.addEventListener('pageshow', event=>{
  if (!event.persisted || !ids.length) return;
  try {
    if (sessionStorage.getItem(key)===null) return;
    saved.clear();
    finishes.clear();
    readSelection();
    readFinishes(sessionStorage.getItem(key+'.finishes') || '');
    updateSelection();
    if (form && !review.hidden) editBrief(false);
  } catch { /* The current page still has its own choices. */ }
});

function swipe(el, change) {
  let start;
  el.addEventListener('touchstart', e=>{
    start = e.touches.length===1 && !e.target.closest('button,a') ? e.touches[0] : null;
  },{passive:true});
  el.addEventListener('touchcancel',()=>{start=null;});
  el.addEventListener('touchend', e=>{
    const point = e.changedTouches[0];
    if (!start || !point) return;
    const dx = point.clientX-start.clientX;
    if (Math.abs(dx)>45 && Math.abs(dx)>1.45*Math.abs(point.clientY-start.clientY)) change(dx<0?1:-1);
    start=null;
  },{passive:true});
}

function initGallery() {
  const cover = one('.cover');
  const dialog = one('dialog');
  const thumbnails = all('[data-look]');
  const gallery = one('.gallery');
  const shots = new Map(all('.look').map(el=>[el.dataset.id,{
    ...el.dataset, name:one('h3',el).textContent, image:one('img',el)
  }]));
  const exposure = one('.exposure');
  const headline = one('h1',cover);
  const cta = one('[data-open]',cover);
  const status = one('[role=status]',cover);
  let current=0, viewing=0, sequence=ids, ticket=0;
  function cancelIntro(image) {
    image.getAnimations().forEach(a=>a.cancel());
  }
  one('.roller').hidden=false;
  one('.views').hidden=false;
  function showTitle(node,shot) {
    const [first,second] = shot.name.split(' ');
    const line=document.createElement('span');
    line.textContent=second;
    node.replaceChildren(first+' ',line);
  }

  // Decode before revealing a new print. An interrupted transition keeps the last frame.
  async function changeCover(step) {
    const next = wrap(current+step,thumbnails.length);
    if (current===next) return;
    current=next;
    const request=++ticket;
    const shot=shots.get(thumbnails[next].dataset.look);
    const image=shot.image.cloneNode();
    image.removeAttribute('srcset');
    image.loading='eager';
    image.dataset.id=shot.id;
    try { await image.decode(); } catch {
      if (request===ticket) {
        current=thumbnails.findIndex(t=>t.dataset.look===cta.dataset.open);
        status.textContent='Photo unavailable. Try another cover.';
      }
      return;
    }
    if (request!==ticket) return;
    const old=exposure.lastElementChild;
    cancelIntro(old);
    exposure.replaceChildren(old,image);
    cancelIntro(image);
    // The edge of the incoming print and the outgoing image move at different speeds.
    const sign = step>0 ? 1 : -1;
    const edge = sign>0?'inset(0 0 0 100%)':'inset(0 100% 0 0)';
    old.alt='';
    animate(old,[{transform:'none'},{transform:'translateX('+(-sign*12)+'%) scale(1.09)'}],910);
    const transition=animate(image,[
      {clipPath:edge,transform:'scale(1.12) translateX('+(sign*5)+'%)'},
      {clipPath:'inset(0)',transform:'scale(1.025)',offset:.74},
      {clipPath:'inset(0)',transform:'none'}
    ],910);
    if (transition) transition.onfinish=()=>old.remove();
    else old.remove();
    one('.label',cover).textContent=shot.category;
    showTitle(headline,shot);
    cta.dataset.open=shot.id;
    one('.meter b').textContent=number(current+1);
    one('.meter span').style.setProperty('--offset',current*100+'%');
    thumbnails.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===current)));
    all('.copy > :is(h1,.label)').forEach((el,i)=>{
      el.getAnimations().forEach(a=>a.cancel());
      animate(el,[{opacity:0,transform:'translateY(16px)',clipPath:'inset(0 0 90% 0)'},{opacity:1,transform:'none',clipPath:'inset(0)'}],590,45*i);
    });
    status.textContent=shot.name+', '+(current+1)+' of '+thumbnails.length;
  }
  thumbnails.forEach((button,i)=>button.onclick=()=>changeCover(i-current));
  all('[data-step]',cover).forEach(button=>button.onclick=()=>changeCover(Number(button.dataset.step)));
  swipe(cover,changeCover);

  const compare=one('.compare');
  const proof=one('.proof');
  const range=one('input',proof);
  const print=one('.print');
  function revealOriginal() {
    one('.lightbox').style.setProperty('--reveal',range.value+'%');
    range.setAttribute('aria-valuetext',range.value+'% original');
  }
  range.oninput=revealOriginal;
  function previewSplit(open) {
    one('.original-print')?.remove();
    compare.setAttribute('aria-pressed',String(open));
    proof.hidden=!open;
    if (!open) return;
    const original=one('img',print).cloneNode();
    original.classList.add('original-print');
    original.alt='';
    print.append(original);
    one('.finish-name',proof).textContent=print.dataset.finish;
    range.value=50;
    revealOriginal();
    range.focus({preventScroll:true});
  }
  compare.onclick=()=>previewSplit(proof.hidden);
  function setFinish() {
    const finish=finishes.get(sequence[viewing]) || 'original';
    print.dataset.finish=finish;
    compare.hidden=finish==='original';
    previewSplit(!compare.hidden&&!proof.hidden);
    all('[data-grade]').forEach(btn=>btn.setAttribute('aria-pressed',String(btn.dataset.grade===finish)));
  }
  for(const btn of all('[data-grade]')) btn.onclick=()=>{
    const id=sequence[viewing];
    const grade=btn.dataset.grade;
    if (grade==='original') finishes.delete(id);
    else finishes.set(id,grade);
    setFinish();
    updateSelection();
  };
  function showPhoto(direction=0) {
    viewing=wrap(viewing+direction,sequence.length);
    const shot=shots.get(sequence[viewing]);
    const photo=shot.image.cloneNode();
    photo.loading='eager';
    photo.removeAttribute('srcset');
    previewSplit(false);
    if(Number(photo.getAttribute('width'))>Number(photo.getAttribute('height'))) photo.classList.add('wide');
    one('.print').replaceChildren(photo);
    setFinish();
    one('.details .label').textContent=shot.category;
    showTitle(one('#shot-name'),shot);
    one('.caption').textContent=shot.summary;
    one('[data-save]',dialog).dataset.save=shot.id;
    one('.position').textContent=number(viewing+1)+' / '+number(sequence.length);
    one('.actions a').href='contact.html?shot='+shot.id;
    updateSelection();
    if (direction) {
      animate(photo,[{opacity:.3,transform:'translateX('+direction*35+'px) scale(1.04)'},{opacity:1,transform:'none'}],490);
      animate(one('#shot-name'),[{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none'}],410);
    }
  }
  let source;
  all('[data-open]').forEach(link=>link.onclick=e=>{
    if (e.ctrlKey || e.metaKey || e.shiftKey || !dialog.showModal) return;
    e.preventDefault();
    source=link;
    sequence=link===cta ? [...thumbnails.map(el=>el.dataset.look),...ids.filter(id=>!thumbnails.some(t=>t.dataset.look===id))] : ids;
    viewing=sequence.indexOf(link.dataset.open);
    showPhoto();
    dialog.showModal();
    dialog.scrollTop=0;
    const from = (link===cta?exposure:one('.frame',link)).getBoundingClientRect();
    const to = one('.print').getBoundingClientRect();
    const dx = from.x+from.width/2-to.x-to.width/2;
    const dy = from.y+from.height/2-to.y-to.height/2;
    const scale = Math.min(1.09,from.width/to.width,from.height/to.height);
    const transform = 'translate('+dx+'px,'+dy+'px) scale('+scale+')';
    animate(one('.print'),[{transform,opacity:.35},{transform:'none',opacity:1}],520);
  });
  one('.close').onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.addEventListener('close',()=>{
    previewSplit(false);
    source?.focus({preventScroll:true});
  });
  all('[data-step]',dialog).forEach(button=>button.onclick=()=>showPhoto(Number(button.dataset.step)));
  swipe(one('.print'),showPhoto);
  document.addEventListener('keydown',e=>{
    if (e.target===range || e.altKey || e.ctrlKey || e.metaKey || !['ArrowLeft','ArrowRight'].includes(e.key)) return;
    const step=e.key==='ArrowRight'?1:-1;
    if (dialog.open) showPhoto(step);
    else if (cover.contains(e.target) || (e.target===document.body && cover.getBoundingClientRect().bottom>innerHeight/2)) changeCover(step);
    else return;
    e.preventDefault();
  });
  all('[data-view]').forEach(button=>button.onclick=()=>{
    if (button.getAttribute('aria-pressed')==='true') return;
    const cards=all('.look');
    const boxes=cards.map(card=>one('.frame',card));
    const before=boxes.map(el=>el.getBoundingClientRect());
    gallery.classList.toggle('list',button.dataset.view==='list');
    all('[data-view]').forEach(el=>el.setAttribute('aria-pressed',String(button===el)));
    const after=boxes.map(el=>el.getBoundingClientRect());
    boxes.forEach((frame,i)=>{
      frame.getAnimations().forEach(a=>a.cancel());
      const dx=before[i].left-after[i].left, dy=before[i].top-after[i].top;
      const scale=Math.min(before[i].width/after[i].width,before[i].height/after[i].height);
      animate(frame,[{transformOrigin:'left top',transform:'translate('+dx+'px,'+dy+'px) scale('+scale+')'},
        {transformOrigin:'left top',transform:'none'}],640,i*15);
      animate(one('a > div:last-child',cards[i]),[{opacity:0},{opacity:1}],300,180);
    });
  });
}
if (one('.cover')) initGallery();

const form=one('#brief');
const review=one('#review');
function editBrief(focus=true) {
  form.hidden=false;
  review.hidden=true;
  if (focus) form.elements.kind.focus();
}
if (form) {
  const kind=form.elements.kind;
  const type=params.get('type') || all('.choices button').find(el=>el.dataset.save===reference)?.dataset.kind || one('.choices [aria-pressed=true]')?.dataset.kind;
  if ([...kind.options].some(o=>o.value===type)) kind.value=type;
  one('button[type=submit]',form).disabled=false;
  if (location.protocol!=='file:' && (params.has('shot') || params.has('looks') || params.has('finish'))) {
    const url=new URL(location.href);
    url.searchParams.delete('shot');
    url.searchParams.delete('finish');
    url.searchParams.delete('looks');
    history.replaceState(null,'',url);
  }
  for(const field of [form.elements.client,form.elements.details]) {
    field.oninput=()=>field.setCustomValidity(field.value.trim()?'':'Please add a few details.');
  }
  form.onsubmit=e=>{
    e.preventDefault();
    const data=new FormData(form);
    const lines=['Hazze Studio / '+data.get('kind'),one('.chosen').textContent,'',data.get('details').trim(),'',data.get('client').trim(),data.get('email')];
    const draft=lines.join('\n');
    one('pre',review).textContent=draft;
    one('#email').href='mailto:?subject='+encodeURIComponent(lines[0])+'&body='+encodeURIComponent(draft);
    one('[role=status]',review).textContent='';
    form.hidden=true;
    review.hidden=false;
    one('h3',review).focus();
    animate(review,[{opacity:0,transform:'translateY(15px)'},{opacity:1,transform:'none'}],350);
  };
  one('#edit').onclick=()=>editBrief();
  one('#copy').onclick=async()=>{
    const msg=one('[role=status]',review);
    try {
      await navigator.clipboard.writeText(one('pre',review).textContent);
      msg.textContent='Brief copied.';
    } catch {msg.textContent='Select the text above to copy it manually.';}
  };
}
