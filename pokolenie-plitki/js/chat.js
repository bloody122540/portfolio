(()=>{
const wrap=document.createElement('div')
wrap.className='liveChat widget'
wrap.innerHTML=`<button class="chatLaunch" aria-expanded="false" aria-controls="chatPanel" aria-label="Чат с продавцом">Чат</button><section id="chatPanel" hidden aria-label="Переписка с салоном"><div class="gtHead"><strong>Поколение плитки</strong><button type="button" aria-label="Закрыть чат">×</button></div><div class="gtStream" role="log" aria-live="polite"></div><form class="gtTalk"><label class="dsContact">Почта или телефон для ответа<input name="contact" maxlength="140" placeholder="По желанию" autocomplete="off"></label><textarea required maxlength="2000" rows="2" placeholder="Напишите сообщение" aria-label="Сообщение"></textarea><button type="submit">Отправить</button></form><small role="status"></small></section>`
if(document.body.dataset.route==='profile'||document.body.dataset.route.startsWith('product/')){const trigger=wrap.querySelector('.chatLaunch');trigger.textContent='Открыть чат с салоном';trigger.removeAttribute('aria-label');main.after(wrap)}
else document.body.append(wrap)
const panel=wrap.querySelector('section'),launch=wrap.querySelector('.chatLaunch'),log=wrap.querySelector('.gtStream'),form=wrap.querySelector('form'),area=form.querySelector('textarea'),status=wrap.querySelector('small')

wrap.querySelector('.dsContact').remove()
status.textContent='Демоверсия. Сообщения видны только вам.'
log.innerHTML='<p class="seller">Здравствуйте! Какой материал вас интересует?</p>'
async function sync(body=''){
 if(body){const el=document.createElement('p');el.className='buyer';el.textContent=body;log.append(el);log.scrollTop=log.scrollHeight}
 return true
}
function toggle(show){panel.hidden=!show;launch.setAttribute('aria-expanded',String(show));if(show){sync();area.focus()}else launch.focus()}
launch.onclick=()=>toggle(panel.hidden)
panel.querySelector('button').onclick=()=>toggle(false)
form.onsubmit=async e=>{e.preventDefault();e.stopPropagation();if(!area.value.trim())return;form.querySelector('button').disabled=true;if(await sync(area.value.trim()))area.value='';form.querySelector('button').disabled=false}
document.addEventListener('click',e=>{if(e.target.closest('.openLiveChat,[data-chat]')){dialog.close();toggle(true)}})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden)toggle(false)})

function alignDemoChat(){
 const hero=document.querySelector('main > .hero')
 wrap.classList.toggle('demoHero',!!hero&&hero.getBoundingClientRect().bottom>=innerHeight-72)
}
alignDemoChat()
for(const event of ['scroll','resize','hashchange'])window.addEventListener(event,alignDemoChat,{passive:true})
if(location.search.includes('chat=1'))toggle(true)
})()