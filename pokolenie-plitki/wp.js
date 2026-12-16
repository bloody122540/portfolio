function gtPage(path,query){
 const current=gt.pages[path]||gt.pages[decodeURI(path)]
 if(current){
 let robots=document.querySelector('meta[name=robots]')
 if(!robots){robots=document.createElement('meta');robots.name='robots';document.head.append(robots)}
 robots.content='noindex,nofollow,noarchive'
 document.querySelector('meta[property="og:title"]').content=current.title+' | Поколение плитки'
 document.querySelector('meta[property="og:url"]').content=current.url
 document.querySelectorAll('meta[property="og:description"]').forEach(m=>m.content=current.desc)
 document.title=current.title+' | Поколение плитки'
 document.querySelector('meta[name=description]').content=current.desc
 const h=main.querySelector('h1')
 if(h&&current.heading)h.innerHTML=current.heading
 else if(h&&(path==='questions'||path==='sale')&&current.title)h.textContent=current.title
 if(h&&current.productHeading&&!current.heading)h.textContent=current.productHeading
 if(current.text){
 const copy=main.querySelector('.copy')
 if(copy)copy.innerHTML=current.text
 else if(h)h.insertAdjacentHTML('afterend','<div class="copy">'+current.text+'</div>')
 }
 const canonical=document.querySelector('link[rel=canonical]')
 if(canonical)canonical.href=current.url
 }
 for(const a of document.querySelectorAll('.voices a'))a.setAttribute('aria-label','Читать отзыв на Яндекс Картах')
 for(const img of main.querySelectorAll('img:not([alt])'))img.alt=''
 for(const a of document.querySelectorAll('a[href^="#"]')){
 const dest=gt.pages[a.getAttribute('href').slice(1)]
 if(dest&&dest!==gt.pages.home&&!a.matches(".brand,.salonBrand"))a.href=dest.url
 }
}
function currentToneSafe(p){return p&&(p.tint?shadeLabel(p):currentTone(p)?.[0])}
function materialTitle(p){
 const format=String(p.attrs?.Формат||'').trim(),name=p.name.trim()
 const core=format.replace(/\s*(см|мм)$/i,'')
 if(p.base)return [name,format,'База '+p.base].filter(Boolean).join(' · ')
 if(!core||name.includes(format))return name
 if(name.endsWith(core))return name.slice(0,-core.length)+format
 return name+' '+format
}
function productName(p){return [p.brand,materialTitle(p)].filter(Boolean).join(' ')}
function materialInfo(p){
 return [p.attrs?.Поверхность,p.tint?"":currentToneSafe(p)||p.color,p.attrs?.Артикул&&'Арт. '+p.attrs.Артикул].filter(Boolean).join(' · ')
}
function projectCredit(i){
 const c=gt.originals[i]?.credit||rooms[i]?.[4]
 if(!c?.name)return ''
 const links=Object.entries({portfolio:'Портфолио',social:'Соцсеть',contact:'Связаться с дизайнером'}).filter(([k])=>/^https?:\/\//i.test(c[k])).map(([k,title])=>'<a target="_blank" rel="noopener noreferrer" href="'+esc(c[k])+'">'+title+'</a>')
 return '<figcaption class="gtCredit"><span>Автор проекта</span><strong>'+esc(c.name)+'</strong>'+links.join('')+'</figcaption>'
}
function gtRoom(i){
 const room=rooms[i]
 return `<div class="gtScene">${roomImage(i)}${room[2].map(([key,x,y])=>`<button type="button" class="gtPin" data-pin="${esc(key)}" style="left:${x}%;top:${y}%" aria-label="Открыть ${esc(item(key).name)}">+</button>`).join('')}</div>`
}
function saleOpen(i){
 const [n,title,date,img,cat]=offers[i],extra=gt.promo[i]
 const list=extra.ids.length?extra.ids.map(item).filter(Boolean):products.filter(p=>p.cat===cat)
 modal(`<h2>${title}</h2><p class="gtDiscount">Скидка ${n}% ${date}</p><p>${extra.terms||'Точный перечень акционных позиций и цену подтвердит менеджер.'}</p>${extra.ids.length?list.map(p=>`<a class="gtOfferItem" href="${esc(p.url)}">${esc(productName(p))} ${p.price!=null?basketMoney(p.price*(1-n/100)):''}</a>`).join(''):`<a class="gtOfferItem" href="#catalog/${cat}">Открыть раздел · ${list.length} поз.</a>`}<button class="primary" data-form="">Уточнить условия</button>`)
}
function updateBasketRows(rows){
 for(const row of rows){
 const p=item(row.id)
 if(!p){row.price=null;continue}
 Object.assign(row,tileResult(p,row.unit,row.asked||row.qty))
 row.name=productName(p)
 row.sku=p.attrs?.Артикул||p.id
 }
 localStorage.setItem(basketKey,JSON.stringify(rows));return rows
}
