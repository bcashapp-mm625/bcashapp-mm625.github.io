/* SAND storefront widgets: customer chat (WhatsApp-like layout, keyboard safe) + live notification toasts. */
(function(){
var API='https://sand-api-bcashapp-mm625.vercel.app/api';
var tok=function(){return localStorage.getItem('sand-token')};
var css=document.createElement('style');
css.textContent=[
'.sw-fab{position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));z-index:900;width:58px;height:58px;border-radius:50%;border:0;background:linear-gradient(135deg,var(--gold-2,#d4a24c),var(--gold,#ad7a3b));color:#fff;font-size:1.6rem;box-shadow:0 10px 26px rgba(80,50,10,.35);display:flex;align-items:center;justify-content:center;cursor:pointer}',
'@media(max-width:760px){.sw-fab{bottom:calc(84px + env(safe-area-inset-bottom));width:52px;height:52px}}',
'.sw-fab .bd{position:absolute;top:-4px;right:-4px;min-width:22px;height:22px;border-radius:11px;background:#d23b2f;color:#fff;font-size:.75rem;font-weight:700;display:flex;align-items:center;justify-content:center;padding:0 5px}',
'.sw-panel{position:fixed;z-index:9990;left:0;right:0;top:var(--sw-top,0px);height:var(--sw-h,100dvh);display:none;flex-direction:column;background:var(--paper,#fffaf2);color:var(--brown,#3a2616);overscroll-behavior:contain;font-family:inherit}',
'.sw-panel.open{display:flex}',
'@media(min-width:640px){.sw-panel{left:16px;right:auto;top:auto;bottom:16px;width:390px;height:min(620px,calc(100dvh - 32px));border-radius:22px;border:1px solid var(--line-2,#e3cfae);box-shadow:0 20px 60px rgba(60,35,5,.35);overflow:hidden}}',
'.sw-hd{flex:none;display:flex;align-items:center;gap:10px;padding:calc(10px + env(safe-area-inset-top)) 12px 10px;background:linear-gradient(135deg,var(--gold-2,#d4a24c),var(--gold,#ad7a3b));color:#fff}',
'@media(min-width:640px){.sw-hd{padding-top:10px}}',
'.sw-hd b{font-size:1.05rem}.sw-hd small{display:block;opacity:.9;font-size:.78rem}.sw-hd .x{margin-inline-start:auto;border:0;background:rgba(255,255,255,.2);color:#fff;width:40px;height:40px;border-radius:50%;font-size:1.1rem}',
'.sw-ms{flex:1 1 auto;min-height:0;overflow-y:auto;-webkit-overflow-scrolling:touch;padding:12px;display:flex;flex-direction:column;gap:8px;background:var(--card-2,#f6ead7)}',
'.sw-b{max-width:82%;padding:9px 13px;border-radius:16px;white-space:pre-wrap;word-break:break-word;font-size:.95rem;line-height:1.55}',
'.sw-b.user{align-self:flex-start;background:linear-gradient(135deg,var(--gold-2,#d4a24c),var(--gold,#ad7a3b));color:#fff;border-end-start-radius:4px}',
'.sw-b.bot,.sw-b.admin{align-self:flex-end;background:var(--card,#fff);border:1px solid var(--line-2,#e3cfae);border-end-end-radius:4px}',
'.sw-b.admin{border-color:var(--gold,#ad7a3b)}.sw-b i{display:block;font-style:normal;font-size:.7rem;opacity:.65;margin-bottom:2px}',
'.sw-ch{scrollbar-width:none;flex:none;display:flex;gap:6px;overflow-x:auto;padding:8px 10px;background:var(--paper,#fffaf2);border-top:1px solid var(--line,#ecdcc0);-webkit-overflow-scrolling:touch}',
'.sw-ch button{flex:none;border:1px solid var(--line-2,#e3cfae);background:var(--card,#fff);color:var(--brown,#3a2616);border-radius:999px;padding:8px 14px;font-size:.88rem;font-family:inherit}',
'.sw-ib{flex:none;display:flex;gap:8px;padding:8px 10px calc(8px + env(safe-area-inset-bottom));background:var(--paper,#fffaf2);border-top:1px solid var(--line,#ecdcc0)}',
'.sw-ib input{flex:1;min-width:0;height:48px;border-radius:24px;border:1.5px solid var(--line-2,#e3cfae);background:var(--card,#fff);color:var(--brown,#3a2616);padding:0 16px;font-size:16px!important;font-family:inherit}',
'.sw-ib button{flex:none;width:48px;height:48px;border-radius:50%;border:0;background:var(--gold,#ad7a3b);color:#fff;font-size:1.2rem}',
'.sw-note{text-align:center;color:var(--muted,#8a7660);font-size:.85rem;padding:24px 16px}.sw-note a{display:inline-block;margin-top:10px;background:var(--gold,#ad7a3b);color:#fff;padding:10px 18px;border-radius:12px;text-decoration:none;font-weight:700}',
'.sw-toasts{position:fixed;top:calc(10px + env(safe-area-inset-top));left:10px;right:10px;z-index:99999;display:flex;flex-direction:column;gap:8px;pointer-events:none;align-items:center}',
'.sw-t{pointer-events:auto;max-width:420px;width:100%;background:var(--card,#fff);color:var(--brown,#3a2616);border:1px solid var(--gold,#ad7a3b);border-radius:14px;padding:10px 14px;box-shadow:0 10px 30px rgba(60,35,5,.25);font-size:.92rem;animation:swin .25s ease}',
'.sw-t b{display:block}@keyframes swin{from{transform:translateY(-12px);opacity:0}to{opacity:1}}',
'body.sw-lock{overflow:hidden!important}'
].join('\n');
document.head.appendChild(css);
function el(h){var d=document.createElement('div');d.innerHTML=h;return d.firstElementChild}
var fab=el('<button class="sw-fab" type="button" aria-label="الدعم والدردشة"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:26px;height:26px" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></button>');
var panel=el('<div class="sw-panel" role="dialog" aria-label="خدمة العملاء"><div class="sw-hd"><div style="display:flex"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:24px;height:24px" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg></div><div><b>خدمة عملاء سند</b><small id="swSt">بنرد عليك هنا</small></div><button class="x" type="button" aria-label="إغلاق"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" style="width:16px;height:16px" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg></button></div><div class="sw-ms" id="swMs"></div><div class="sw-ch" id="swCh"></div><form class="sw-ib" id="swF" autocomplete="off"><input id="swI" placeholder="اكتب رسالتك…" maxlength="1000" enterkeyhint="send" autocomplete="off"><button type="submit" aria-label="إرسال"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="width:18px;height:18px" aria-hidden="true"><path d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z"/></svg></button></form></div>');
var toasts=el('<div class="sw-toasts"></div>');
document.body.appendChild(toasts);document.body.appendChild(fab);document.body.appendChild(panel);
var ms=panel.querySelector('#swMs'),inp=panel.querySelector('#swI'),form=panel.querySelector('#swF'),chips=panel.querySelector('#swCh'),st=panel.querySelector('#swSt');
var CH=['فين طلبي؟','الشحن بكام؟','طرق الدفع','سياسة الإرجاع','كلّم موظف'];
chips.innerHTML=CH.map(function(c){return '<button type="button">'+c+'</button>'}).join('');
var last=0,open=false,badge=0,timer=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function api(p,o){o=o||{};o.headers=Object.assign({'content-type':'application/json'},tok()?{authorization:'Bearer '+tok()}:{});return fetch(API+p,o).then(function(r){return r.json().catch(function(){return{}}).then(function(d){if(!r.ok){var e=new Error(d.error||'err');e.status=r.status;throw e}return d})})}
function setBadge(n){badge=n;var b=fab.querySelector('.bd');if(!n){if(b)b.remove();return}if(!b){b=document.createElement('span');b.className='bd';fab.appendChild(b)}b.textContent=n}
function toast(title,body){var t=el('<div class="sw-t"><b>'+esc(title)+'</b>'+(body?esc(body):'')+'</div>');toasts.appendChild(t);setTimeout(function(){t.remove()},6000)}
function scrollDown(){ms.scrollTop=ms.scrollHeight}
function render(list){list.forEach(function(m){if(m.id<=last)return;last=m.id;var d=document.createElement('div');d.className='sw-b '+m.sender;d.innerHTML=(m.sender==='bot'?'<i>مساعد سند الآلي</i>':m.sender==='admin'?'<i>فريق سند</i>':'')+esc(m.body);ms.appendChild(d)});scrollDown()}
function needLogin(){ms.innerHTML='<div class="sw-note">سجّل دخولك عشان تبدأ محادثة مع خدمة العملاء.<br><a href="account.html">تسجيل الدخول</a></div>';form.style.display='none';chips.style.display='none'}
async function load(first){if(!tok())return needLogin();form.style.display='';chips.style.display='';try{var d=await api('/chat?after='+last);if(first){ms.innerHTML='';last=0;d=await api('/chat?after=0');if(!d.messages.length){ms.innerHTML='<div class="sw-note">أهلاً بيك! اسألني عن طلباتك، الشحن، الدفع، الإرجاع أو أسعار المنتجات. ولو عايز موظف اضغط «كلّم موظف».</div>'}}
  if(d.messages.length){var n=ms.querySelector('.sw-note');if(n)n.remove();render(d.messages)}
  st.textContent=d.thread&&d.thread.status==='human'?'بانتظار رد موظف':(d.bot===false?'فريقنا هيرد عليك':'المساعد الآلي شغّال')}catch(e){if(e.status===401){localStorage.removeItem('sand-token');needLogin()}}}
function sizeFix(){var v=window.visualViewport;if(!v)return;panel.style.setProperty('--sw-h',v.height+'px');panel.style.setProperty('--sw-top',v.offsetTop+'px');if(open)scrollDown()}
if(window.visualViewport){visualViewport.addEventListener('resize',sizeFix);visualViewport.addEventListener('scroll',sizeFix)}
function openP(){open=true;panel.classList.add('open');document.body.classList.add('sw-lock');fab.style.display='none';setBadge(0);sizeFix();load(true);clearInterval(timer);timer=setInterval(function(){if(open)load(false)},6000)}
function closeP(){open=false;panel.classList.remove('open');document.body.classList.remove('sw-lock');fab.style.display='';clearInterval(timer);inp.blur()}
fab.onclick=openP;panel.querySelector('.x').onclick=closeP;
async function send(text){text=(text||'').trim();if(!text)return;if(!tok())return needLogin();inp.value='';var tmp=document.createElement('div');tmp.className='sw-b user';tmp.textContent=text;var n=ms.querySelector('.sw-note');if(n)n.remove();ms.appendChild(tmp);scrollDown();
  try{var d=await api('/chat/messages',{method:'POST',body:JSON.stringify({body:text})});tmp.remove();render(d.messages);st.textContent=d.status==='human'?'بانتظار رد موظف':'المساعد الآلي شغّال'}catch(e){tmp.remove();inp.value=text;toast('تعذّر الإرسال',e.status===429?'استنى شوية وجرّب تاني':'جرّب تاني')}}
form.onsubmit=function(e){e.preventDefault();send(inp.value);inp.focus()};
chips.onclick=function(e){if(e.target.tagName==='BUTTON')send(e.target.textContent)};
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&open)closeP()});
/* realtime: events long-poll (about 1s latency) */
var since=null,running=false;
async function loop(){if(running||!tok())return;running=true;try{if(since===null){var r0=await api('/events');since=r0.last_id}
 while(tok()){try{var r=await api('/events?since='+since+'&wait=8');since=r.last_id;r.events.forEach(function(ev){
  if(ev.type==='notification'){var p=ev.payload||{};toast(p.title||'إشعار جديد',p.body||'');window.dispatchEvent(new CustomEvent('sand-refresh'))}
  if(ev.type==='chat'){if(open)load(false);else setBadge(badge+1)}
  if(ev.type==='order_status'){window.dispatchEvent(new CustomEvent('sand-order',{detail:ev.payload}))}
  if(ev.type==='return'||ev.type==='ticket')window.dispatchEvent(new CustomEvent('sand-refresh'))})}catch(e){if(e.status===401)break;await new Promise(function(r){setTimeout(r,4000)})}}}catch(e){}running=false}
if(window.SandPush&&tok())setTimeout(function(){SandPush.init({api:API,token:tok,scope:'user',immediate:true})},1500);
loop();window.addEventListener('storage',function(){loop()});window.SandWidgets={open:openP,toast:toast,start:loop};
})();
