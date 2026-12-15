document.addEventListener('input',e=>{
 if(!e.target.matches('.siFind input'))return
 const root=e.target.closest('.siteIndex'),norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[xх×]/g,'х').replace(/[\s.,]/g,'')
 const q=norm(e.target.value)
 let found=0
 for(const block of root.querySelectorAll('.siBlock,.siProducts details')){
 const title=block.querySelector('h2,summary')?.firstChild?.textContent||''
 const all=!q||norm(title).includes(q)
 let n=0
 for(const li of block.querySelectorAll('li')){
 li.hidden=!all&&!norm(li.textContent).includes(q)
 if(!li.hidden)n++
 }
 found+=n
 block.hidden=!n
 if(block.matches('details')){block.open=!!q&&!!n;block.querySelector('summary small').textContent=n}
 }
 for(const group of root.querySelectorAll('.siSide,.siNav,.siProducts'))group.hidden=!group.querySelector('li:not([hidden])')
 const status=root.querySelector('.siStatus')
 status.hidden=!q
 status.textContent=found?'Найдено ссылок: '+found:'Совпадений нет. Попробуйте другое название или артикул.'
})
