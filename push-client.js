/* Web Push enable banner. SandPush.init({api, token: fn}) */
window.SandPush={enable:async function(o){ if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return {ok:false,reason:'unsupported'};
 var tok=o.token;if(!tok())return {ok:false,reason:'auth'};
 function b64(s){var p='='.repeat((4-s.length%4)%4),r=(s+p).replace(/-/g,'+').replace(/_/g,'/'),a=atob(r),u=new Uint8Array(a.length);for(var i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u}
 try{var p=await Notification.requestPermission();if(p!=='granted')return {ok:false,reason:'denied'};
  var reg=await navigator.serviceWorker.ready;var k=await (await fetch(o.api+'/push/key')).json();
  var s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(k.key)});
  var r=await fetch(o.api+'/push/subscribe',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tok()},body:JSON.stringify({subscription:s.toJSON()})});
  if(!r.ok)return {ok:false,reason:'server'};localStorage.setItem('sand-push-'+o.scope,'1');return {ok:true}}catch(e){return {ok:false,reason:String(e&&e.message||e).slice(0,80)}}},
init:function(o){
 if(!('serviceWorker' in navigator)||!('PushManager' in window)||!('Notification' in window))return;
 var tok=o.token;if(!tok())return;
 function b64(s){var p='='.repeat((4-s.length%4)%4),r=(s+p).replace(/-/g,'+').replace(/_/g,'/'),a=atob(r),u=new Uint8Array(a.length);for(var i=0;i<a.length;i++)u[i]=a.charCodeAt(i);return u}
 async function sub(){var reg=await navigator.serviceWorker.ready;var k=await (await fetch(o.api+'/push/key')).json();var s=await reg.pushManager.getSubscription()||await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64(k.key)});
  var r=await fetch(o.api+'/push/subscribe',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+tok()},body:JSON.stringify({subscription:s.toJSON()})});if(!r.ok)throw new Error('sub');localStorage.setItem('sand-push-'+o.scope,'1')}
 if(Notification.permission==='granted'){sub().catch(function(){});return}
 if(Notification.permission==='denied')return;
 if(Date.now()-(+localStorage.getItem('sand-push-dismiss-'+o.scope)||0)<30*864e5)return;
 var v=+localStorage.getItem('sand-visits-'+o.scope)||0;localStorage.setItem('sand-visits-'+o.scope,v+1);if(v<1)return;
 var ios=/iphone|ipad|ipod/i.test(navigator.userAgent),standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 var d=document.createElement('div');d.setAttribute('style','position:fixed;right:12px;left:12px;bottom:calc(86px + env(safe-area-inset-bottom));z-index:9000;max-width:440px;margin:auto;background:var(--card,#fff);color:var(--brown,#3a2616);border:1px solid var(--gold,#ad7a3b);border-radius:16px;padding:14px;box-shadow:0 12px 34px rgba(60,35,5,.3);font-size:.92rem;line-height:1.6;font-family:inherit');
 d.innerHTML='<b>🔔 فعّل الإشعارات</b><div style="margin:4px 0 10px">'+(o.text||'هنبعتلك إشعار لما حالة طلبك تتغير أو يجيلك رد، حتى لو الموقع مقفول.')+'</div>'+(ios&&!standalone?'<div style="margin-bottom:10px;color:var(--muted,#8a7660)">على آيفون لازم تضيف الموقع للشاشة الرئيسية الأول (زر المشاركة ثم «إضافة إلى الشاشة الرئيسية») وتفتحه منها.</div>':'')+'<div style="display:flex;gap:8px"><button id="spy" style="flex:1;min-height:44px;border:0;border-radius:12px;background:var(--gold,#ad7a3b);color:#fff;font-family:inherit;font-size:16px">تفعيل</button><button id="spn" style="min-height:44px;border:1px solid var(--line-2,#e3cfae);border-radius:12px;background:transparent;color:inherit;font-family:inherit;font-size:16px;padding:0 16px">مش دلوقتي</button></div>';
 document.body.appendChild(d);
 d.querySelector('#spn').onclick=function(){localStorage.setItem('sand-push-dismiss-'+o.scope,Date.now());d.remove()};
 d.querySelector('#spy').onclick=async function(){try{var p=await Notification.requestPermission();if(p==='granted'){await sub();d.remove()}else d.remove()}catch(e){d.remove()}}}};
