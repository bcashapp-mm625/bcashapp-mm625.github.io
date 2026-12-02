/* PWA install prompt for the store. Shows once (snooze 14d) when the app is not installed.
   Android/Chrome: native beforeinstallprompt. iPhone Safari: Add to Home Screen instructions. */
(function(){
 if(typeof window==='undefined')return;
 if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
 var KEY='sand-install-dismiss';
 if(Date.now()-(+localStorage.getItem(KEY)||0)<14*864e5)return;
 var ios=/iphone|ipad|ipod/i.test(navigator.userAgent)&&!/CriOS|FxiOS|EdgiOS/.test(navigator.userAgent);
 var deferred=null,started=false;
 window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;start()});
 window.addEventListener('appinstalled',function(){localStorage.setItem(KEY,Date.now()+365*864e5);var b=document.querySelector('.sand-install-banner');if(b)b.remove()});
 if(ios)setTimeout(start,6000);
 function busy(){return !!document.querySelector('.sand-push-banner')}
 function start(){if(started)return;started=true;poll()}
 function poll(){if(busy()){setTimeout(poll,2500);return}show()}
 function show(){
  if(!deferred&&!ios)return;
  if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
  var d=document.createElement('div');d.className='sand-install-banner';
  d.setAttribute('style','position:fixed;right:12px;left:12px;bottom:calc(150px + env(safe-area-inset-bottom));z-index:8990;max-width:440px;margin:auto;background:var(--card,#fff);color:var(--brown,#3a2616);border:1px solid var(--gold,#ad7a3b);border-radius:16px;padding:14px;box-shadow:0 12px 34px rgba(60,35,5,.3);font-size:.92rem;line-height:1.6;font-family:inherit');
  var bell='<svg viewBox="0 0 24 24" width="18" height="18" style="flex:none" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>';
  var share='<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" style="vertical-align:-2px" aria-hidden="true"><path d="M12 16V3M8 7l4-4 4 4"/><path d="M5 12H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-1"/></svg>';
  d.innerHTML='<b style="display:flex;align-items:center;gap:6px">'+bell+' ثبّت تطبيق سند على موبايلك</b><div style="margin:4px 0 10px">هيفتح أسرع ومن غير شريط المتصفح، والإشعارات توصل أحسن.'+(ios?'<br>اضغط زر المشاركة '+share+' تحت، وبعدين «إضافة إلى الشاشة الرئيسية»، وبعدين «إضافة».':'')+'</div><div style="display:flex;gap:8px">'+(deferred?'<button id="siy" style="flex:1;min-height:44px;border:0;border-radius:12px;background:var(--gold,#ad7a3b);color:#fff;font-family:inherit;font-size:16px">تثبيت</button>':'')+'<button id="sin" style="min-height:44px;border:1px solid var(--line-2,#e3cfae);border-radius:12px;background:transparent;color:inherit;font-family:inherit;font-size:16px;padding:0 16px">مش دلوقتي</button></div>';
  document.body.appendChild(d);
  d.querySelector('#sin').onclick=function(){localStorage.setItem(KEY,Date.now());d.remove()};
  var y=d.querySelector('#siy');
  if(y)y.onclick=async function(){try{deferred.prompt();var r=await deferred.userChoice;if(r&&r.outcome==='accepted')localStorage.setItem(KEY,Date.now()+365*864e5)}catch(e){}d.remove()};
 }
})();
