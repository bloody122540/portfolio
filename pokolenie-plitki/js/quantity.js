const areaText=n=>Number(n.toFixed(8)).toLocaleString("ru-RU",{maximumFractionDigits:8,useGrouping:false})
function tileInfo(p){
 const m=String(p.attrs?.Формат||'').replaceAll(',','.').match(/([\d.]+)\s*[хx×]\s*([\d.]+)/i)
 const tile=[0,1,2,6].includes(p.cat)
 const nominal=m&&tile?+(+m[1]*+m[2]/(/мм/i.test(p.attrs.Формат)?1e6:1e4)).toFixed(8):0
 const count=+p.packPieces||0,area=+p.packArea||0
 const piece=count&&area?area/count:p.unit==='шт.'&&!count?0:nominal
 const pack=area||count*piece
 const unit=p.unit||'шт.'
 const units=[]
 if(unit==='м²'){
  if(piece&&(!p.whole||count))units.push('шт.')
  units.push('м²')
  if(pack)units.push('упак.')
 }else if(unit==='шт.'&&count){
  units.push(unit)
  if(piece)units.push('м²')
  units.push('упак.')
 }else if(unit==='упак.'&&pack){
  units.push(unit,'м²')
  if(count)units.push('шт.')
 }else units.push(unit)
 return {tile,nominal,piece,count,area:pack,units}
}
function roundUnits(n,step){
 const nearest=Math.round(n/step)
 return nearest>0&&n<=+(nearest*step).toFixed(8)?nearest:Math.ceil(n/step)
}
function tileResult(p,unit,n){
 const f=tileInfo(p),box=unit==='упак.',meter=unit==='м²'
 if(!f.units.includes(unit))return {qty:n,unit,price:null,piece:0,pieces:0,area:0,label:'Единица изменилась. Выберите товар заново',asked:n}
 let pieces=box?n*f.count:meter?(f.piece?roundUnits(n,f.piece):0):n
 const whole=p.whole||p.unit==='упак.'||meter&&f.area>0
 let packs=box?n:whole&&f.area&&meter?roundUnits(n,f.area):whole&&f.count?Math.ceil(pieces/f.count):0
 if(whole&&packs&&f.count)pieces=packs*f.count
 const area=+(packs&&f.area?packs*f.area:pieces&&f.piece?pieces*f.piece:meter?n:0).toFixed(8)
 const qty=box?n:meter?area:pieces
 const base=p.unit==='м²'?area:p.unit==='упак.'?packs:pieces
 const price=p.price==null||!base||!qty?null:p.price*base/qty
 const parts=[]
 if(packs)parts.push(areaText(packs)+' уп.')
 if(pieces&&(f.piece||box||unit==='шт.'))parts.push(areaText(pieces)+' шт.')
 if(area)parts.push(areaText(area)+' м²')
 const label=parts.join(' · ')||areaText(qty)+' '+unit
 return {qty,unit,price,piece:f.piece,pieces,area,label,asked:meter&&f.area?area:n}
}
function quantityStep(p,unit){
 const f=tileInfo(p)
 if(unit==='м²'&&f.area)return f.area
 return (p.whole||p.unit==='упак.')&&unit==='шт.'&&f.count?f.count:1
}
function steppedQuantity(p,unit,n,direction){
 const step=quantityStep(p,unit)
 const units=roundUnits(n,step)
 const max=Math.floor(99999/step+1e-9)
 return +(Math.max(1,Math.min(max,units+direction))*step).toFixed(8)
}
function qtyStep(unit,n,key=''){
 return `<div class="qStep"><button type="button" data-qstep="-1" aria-label="Уменьшить количество">−</button><input type="text" inputmode="${unit==='м²'?'decimal':'numeric'}" maxlength="14" value="${areaText(n)}" aria-label="Количество в ${esc(unit)}" ${key}><span>${esc(unit)}</span><button type="button" data-qstep="1" aria-label="Увеличить количество">+</button></div>`
}
function productPurchase(p,small=false,compactTile=false){
 const f=tileInfo(p),unit=f.units[0],initial=quantityStep(p,unit),v=tileResult(p,unit,initial)
 const relation=[f.piece&&f.units.includes('м²')?'1 шт. '+(f.piece===+f.piece.toFixed(8)?'= ':'≈ ')+areaText(f.piece)+' м²':'',f.count?'1 уп. = '+f.count+' шт.'+(f.area?' = '+areaText(f.area)+' м²':''):f.area?'1 уп. = '+areaText(f.area)+' м²':''].filter(Boolean)
 const units=f.units.length>1?`<div class="qUnits" role="group" aria-label="Единица измерения">${f.units.map((u,i)=>`<button type="button" data-qunit="${u}" aria-pressed="${i===0}">${small?u:({'шт.':'Штуки','м²':'м²','упак.':'Упаковки'})[u]}</button>`).join('')}</div>`:''
 const conversions=relation.length?'<div class="qRelation">'+relation.join('<br>')+'</div>':''
 const stepper=qtyStep(unit,initial)
 const summary='<span class="qSummary" aria-live="polite">'+esc(v.label)+'</span>'
 const calculation=compactTile&&conversions
   ? '<details class="stoneMath"><summary>'+summary+'<span>Расчёт '+chevron+'</span></summary>'+conversions+'</details>'
   : '<div class="qSummary" aria-live="polite">'+esc(v.label)+'</div>'
 const controls=compactTile ? '<div class="stoneControls">'+units+stepper+'</div>' : units+conversions+stepper
 return `${shadePanel(p)}<div role="group" class="tileCalc qCalc${small?' qMini':''}" data-id="${esc(p.id)}" data-unit="${esc(unit)}" aria-label="Количество и стоимость">
 ${small?'':'<h2><span class="gtPriceLabel">Цена </span>'+money(p)+'</h2>'+stockLabel(p)}
 ${controls}${calculation}
 <div class="qBottom"><output aria-label="Итого">${v.price==null?'По запросу':basketMoney(v.qty*v.price)}</output>${addToBasketButton(p)}</div></div>`
}
function readQty(input,unit){
 const text=input.value.trim().replace(',','.')
 return (unit==='м²'?/^(?:\d+\.?\d*|\.\d+)$/:/^\d+$/).test(text)&&+text>0&&+text<=99999?+text:0
}
function refreshQty(box,button){
 const p=item(box.dataset.id),input=box.querySelector('input'),f=tileInfo(p)
 let u=box.dataset.unit,n=readQty(input,u)
 if(button?.dataset.qunit){
 const old=tileResult(p,u,n||1)
 const next=button.dataset.qunit
 if(next!==u)n=next==='м²'?old.area||1:next==='шт.'?old.pieces||1:f.count&&old.pieces?Math.ceil(old.pieces/f.count):f.area&&old.area?roundUnits(old.area,f.area):1
 box.dataset.unit=u=next
 box.querySelectorAll('[data-qunit]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)))
 input.inputMode=u==='м²'?'decimal':'numeric'
 input.setAttribute('aria-label','Количество в '+u)
 box.querySelector('.qStep span').textContent=u
 }
 if(button?.dataset.qstep)n=steppedQuantity(p,u,n,Number(button.dataset.qstep))
 if(button){
  if(u==='м²'&&f.area)n=tileResult(p,u,n||f.area).qty
  input.value=areaText(n||quantityStep(p,u))
 }
 n=readQty(input,u)
 const v=tileResult(p,u,n||1),ok=n>0&&v.qty<=99999
 box.querySelector('.basketAdd').disabled=!ok
 input.setAttribute('aria-invalid',String(!ok))
 box.querySelector('[data-qstep="-1"]').disabled=n<=quantityStep(p,u)
 box.querySelector('.qSummary').textContent=ok?(u==='м²'&&f.area&&n!==v.area?'Округлим до упаковки. ':'')+v.label:u==='м²'?'Введите площадь от 0 до 99 999 м²':'Введите целое число от 1 до 99 999'
 box.querySelector('output').textContent=ok?(v.price==null?'По запросу':basketMoney(v.price*v.qty)):''
 return ok?v:null
}
document.addEventListener('click',e=>{
 const button=e.target.closest('[data-qstep],[data-qunit]')
 if(!button)return
 const box=button.closest('.qCalc')
 if(box)return refreshQty(box,button)
 const input=button.closest('.qStep').querySelector('input')
 const row=readList(basketKey)[+input.dataset.basketQty]
 if(!row||!item(row.id))return
 const step=quantityStep(item(row.id),row.unit)
 const n=readQty(input,row.unit)||step
 input.value=areaText(steppedQuantity(item(row.id),row.unit,n,Number(button.dataset.qstep)))
 input.dispatchEvent(new Event('change',{bubbles:true}))
})
document.addEventListener('input',e=>{if(e.target.matches('.qCalc input'))refreshQty(e.target.closest('.qCalc'))})
document.addEventListener('keydown',e=>{if(e.target.matches('.qStep input')&&e.key==='Enter')e.target.blur()})


document.addEventListener('change',e=>{
 if(!e.target.matches('.qCalc input'))return
 const box=e.target.closest('.qCalc'),v=refreshQty(box)
 if(v&&v.unit==='м²'&&tileInfo(item(box.dataset.id)).area){
  e.target.value=areaText(v.qty)
  refreshQty(box)
 }
})
