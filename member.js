/* SAND customer account area: orders + live tracking, returns, notifications, support tickets, addresses, profile, marketer. */
var LBL={new:'تم استلام الطلب',payment_review:'مراجعة الدفع',confirmed:'جاري التجهيز',shipped:'تم الشحن',out_for_delivery:'خرج للتوصيل',delivered:'تم التسليم',cancelled:'ملغي'};
var RLBL={requested:'قيد المراجعة',approved:'تم القبول',rejected:'مرفوض',received:'تم استلام المرتجع',refunded:'تم الاسترداد',cancelled:'ملغي'};
var RSN={defective:'المنتج معيب',wrong_item:'منتج غير المطلوب',not_as_described:'مختلف عن الوصف',changed_mind:'غيّرت رأيي',other:'سبب آخر'};
var TCAT={order:'مشكلة في طلب',payment:'الدفع',account:'الحساب',return:'مرتجع',other:'أخرى'};
var TST={open:'مفتوحة',in_progress:'جاري الرد',resolved:'تم الحل'};
var ERR2={same_password:'كلمة السر الجديدة لازم تختلف عن الحالية.',cannot_cancel:'الطلب اتجهّز ومينفعش يتلغي دلوقتي، تواصل مع الدعم.',too_many_attachments:'الحد الأقصى 3 صور.',bad_name:'اكتب اسمك.',returns_disabled:'الإرجاع غير متاح حالياً.',window_closed:'انتهت مدة الإرجاع لهذا الطلب.',not_delivered:'الإرجاع متاح بعد التسليم فقط.',nothing_left:'كل المنتجات اتطلب إرجاعها قبل كده.',use_returns:'الطلب اتسلّم، استخدم «طلب إرجاع».',not_found:'غير موجود',slow_down:'استنى شوية وجرّب تاني.',insufficient_balance:'الرصيد المتاح مش كفاية.',below_minimum:'أقل من الحد الأدنى للسحب.',wrong_password:'كلمة السر غير صحيحة.',open_orders:'عندك طلبات أو مرتجعات لسه مفتوحة.',open_balance:'عندك رصيد أو سحب مفتوح.',already_exists:'البيانات دي مستخدمة قبل كده.',attachment_too_large:'الصورة كبيرة (الحد حوالي 600KB).',bad_attachment:'الصورة غير مقبولة.'};
var M={tab:'orders',orders:[],returns:[],notes:[],tickets:[],addrs:[],aff:null,open:{},data:{}};
function tk(){return localStorage.getItem('sand-token')}
function eh(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function egp(p){return (p/100).toLocaleString('ar-EG',{maximumFractionDigits:2})+' ج.م'}
function dt(d){return new Date(d).toLocaleString('ar-EG',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}
async function A(p,o){o=o||{};o.headers=Object.assign({'content-type':'application/json',authorization:'Bearer '+tk()},o.headers||{});var r=await fetch(API+p,o);var d=await r.json().catch(function(){return{}});if(!r.ok){if(r.status===401){localStorage.removeItem('sand-token');localStorage.removeItem('sand-user');location.reload()}var e=new Error(ERR2[d.error]||E[d.error]||'حصلت مشكلة، جرّب تاني');e.code=d.error;throw e}return d}
function flash(t,ok){var m=document.getElementById('mMsg');if(!m)return;m.className='msg '+(t?(ok?'ok':'err'):'');m.textContent=t||'';if(t){m.scrollIntoView({block:'nearest'});clearTimeout(flash.t);flash.t=setTimeout(function(){m.className='msg';m.textContent=''},6000)}}
function unread(){return M.notes.filter(function(n){return!n.read}).length}
function ticketUnread(){return M.tickets.filter(function(t){return t.user_unread>0}).length}
function show(){var u=null;try{u=JSON.parse(localStorage.getItem('sand-user')||'null')}catch(e){}
 $('#guest').classList.toggle('hidden',!!u);$('#member').classList.toggle('hidden',!u);if(!u)return;
 $('#mApp').innerHTML='<div class="acc-card prof"><h2>أهلاً '+eh(u.full_name)+'</h2><div class="meta">'+eh([u.username,u.phone].filter(Boolean).join(' · '))+'</div><div id="mTabs" class="mtabs"></div><div id="mMsg" class="msg"></div><div id="mBody"></div></div>';
 loadAll();}
async function loadAll(){try{var r=await Promise.all([A('/orders'),A('/returns'),A('/notifications'),A('/tickets'),A('/addresses'),A('/affiliate/me').catch(function(){return null})]);M.orders=r[0];M.returns=r[1];M.notes=r[2];M.tickets=r[3];M.addrs=r[4];M.aff=r[5]}catch(e){$('#mBody').innerHTML='<div class="empty-box">تعذّر تحميل بياناتك. <button class="mini" onclick="loadAll()">حاول تاني</button></div>';return}
 draw()}
function draw(){var T=[['orders','طلباتي'],['returns','المرتجعات'],['notes','الإشعارات',unread()],['tickets','الدعم الفني',ticketUnread()],['addrs','عناويني']];
 if(M.aff&&M.aff.enabled)T.push(['aff','التسويق']);T.push(['prof','حسابي']);
 $('#mTabs').innerHTML=T.map(function(t){return '<button type="button" data-t="'+t[0]+'" class="'+(M.tab===t[0]?'on':'')+'">'+t[1]+(t[2]?'<span class="bd">'+t[2]+'</span>':'')+'</button>'}).join('');
 document.querySelectorAll('#mTabs button').forEach(function(b){b.onclick=function(){M.tab=b.dataset.t;if(M.tab==='notes')markRead();draw()}});
 var f={orders:vOrders,returns:vReturns,notes:vNotes,tickets:vTickets,addrs:vAddrs,aff:vAff,prof:vProf}[M.tab];$('#mBody').innerHTML=f();bind()}
async function markRead(){if(!unread())return;try{await A('/notifications/read',{method:'POST',body:'{}'});setTimeout(function(){M.notes.forEach(function(n){n.read=true});if(M.tab!=='notes')draw()},3000)}catch(e){}}
/* ---------- orders & tracking ---------- */
var STEPS=['new','confirmed','shipped','out_for_delivery','delivered'];
function timeline(o){var tl=(o.timeline||[]).slice();var seen={};tl.forEach(function(e){seen[e.status]=1});var h='<ul class="tl">';
 tl.forEach(function(e,i){h+='<li class="'+(i===tl.length-1&&o.status!=='cancelled'?'cur':'')+'"><b>'+(LBL[e.status]||e.status)+'</b><br><small>'+dt(e.created_at)+(e.note?' · '+eh(e.note):'')+'</small></li>'});
 if(o.status!=='cancelled'&&o.status!=='delivered'){var idx=STEPS.indexOf(o.status==='payment_review'?'new':o.status);STEPS.forEach(function(s,i){if(i>idx&&!seen[s])h+='<li class="fut"><b>'+LBL[s]+'</b></li>'})}
 return h+'</ul>'}
function vOrders(){if(!M.orders.length)return '<div class="empty-box" style="padding:18px">لسه معملتش أي طلب.<br><a class="btn btn-gold" href="./" style="margin-top:10px;display:inline-block">ابدأ التسوق</a></div>';
 return M.orders.map(function(x){var d=M.data[x.id];var op=M.open[x.id];
  var h='<div class="cardx"><div style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div><b>طلب #'+x.number+'</b><br><small>'+dt(x.created_at)+' · '+egp(x.total)+'</small></div><span class="st '+(x.status==='delivered'?'done':x.status==='cancelled'?'cx':'')+'">'+(LBL[x.status]||x.status)+'</span></div>';
  h+='<div class="row2"><button class="mini" data-act="track" data-id="'+x.id+'">'+(op?'إخفاء التفاصيل':'تتبع الطلب')+'</button>';
  if(x.status==='delivered')h+='<button class="mini gold" data-act="retform" data-id="'+x.id+'">طلب إرجاع</button>';
  if(['new','payment_review'].indexOf(x.status)>-1)h+='<button class="mini red" data-act="cancel" data-id="'+x.id+'">إلغاء الطلب</button>';
  h+='<button class="mini" data-act="tkorder" data-id="'+x.id+'">مشكلة في الطلب؟</button></div>';
  if(op){h+=d?('<div style="margin-top:10px">'+timeline(d)+'<div style="margin-top:8px">'+d.items.map(function(i){return '<div class="sub"><span>'+eh(i.name)+' × '+i.qty+'</span><b>'+egp(i.unit_price*i.qty)+'</b></div>'}).join('')+'<div class="sub"><span>الشحن</span><b>'+egp(d.shipping||0)+'</b></div><div class="sub"><b>الإجمالي</b><b>'+egp(d.total)+'</b></div></div></div>'):'<div class="skel" style="height:60px;margin-top:10px"></div>'}
  if(M.open['r'+x.id])h+=retForm(x.id);
  return h+'</div>'}).join('')}
async function openOrder(id){M.open[id]=!M.open[id];draw();if(M.open[id]&&!M.data[id]){try{M.data[id]=await A('/orders/'+id);draw()}catch(e){flash(e.message)}}}
/* ---------- returns ---------- */
function retForm(id){var r=M.data['ret'+id];if(!r)return '<div class="skel" style="height:60px;margin-top:10px"></div>';
 if(!r.eligible)return '<div class="msg err" style="display:block">'+(ERR2[r.reason]||'الإرجاع غير متاح لهذا الطلب.')+'</div>';
 var h='<form class="retf" data-id="'+id+'" style="margin-top:10px"><b>اختر المنتجات والكمية</b>';
 r.items.filter(function(i){return i.remaining>0}).forEach(function(i){h+='<label class="sub"><span><input type="checkbox" name="it" value="'+i.id+'" style="width:20px;height:20px"> '+eh(i.name)+'</span><select name="q'+i.id+'" style="width:80px">'+Array.from({length:i.remaining},function(_,k){return '<option value="'+(k+1)+'"'+(k+1===i.remaining?' selected':'')+'>'+(k+1)+'</option>'}).join('')+'</select></label>'});
 h+='<div class="f" style="margin-top:10px"><label>سبب الإرجاع</label><select name="reason">'+Object.keys(RSN).map(function(k){return '<option value="'+k+'">'+RSN[k]+'</option>'}).join('')+'</select></div><div class="f"><label>ملاحظات (اختياري)</label><textarea name="note" rows="2" maxlength="500"></textarea></div><small class="muted">آخر موعد للإرجاع: '+new Date(r.deadline).toLocaleDateString('ar-EG')+'</small><div class="row2"><button class="mini gold" type="submit">إرسال طلب الإرجاع</button></div></form>';return h}
function vReturns(){if(!M.returns.length)return '<div class="empty-box" style="padding:18px">مفيش طلبات إرجاع. تقدر تطلب إرجاع من صفحة طلباتك بعد التسليم.</div>';
 return M.returns.map(function(r){return '<div class="cardx"><div style="display:flex;justify-content:space-between;gap:8px"><div><b>مرتجع #'+r.number+'</b><br><small>طلب #'+r.order_number+' · '+dt(r.created_at)+'</small></div><span class="st '+(r.status==='refunded'?'done':r.status==='rejected'||r.status==='cancelled'?'cx':'')+'">'+(RLBL[r.status]||r.status)+'</span></div>'+
  '<div style="margin-top:8px">'+r.items.map(function(i){return '<div class="sub"><span>'+eh(i.name)+' × '+i.qty+'</span></div>'}).join('')+'</div><small class="muted">السبب: '+(RSN[r.reason]||'')+'</small>'+
  (r.admin_note?'<div class="sub"><span>رد المتجر</span><b>'+eh(r.admin_note)+'</b></div>':'')+(r.pickup_note?'<div class="sub"><span>الاستلام</span><b>'+eh(r.pickup_note)+'</b></div>':'')+
  (r.status==='refunded'?'<div class="sub"><span>المبلغ المسترد</span><b>'+egp(r.refund_amount)+'</b></div>'+(r.credit_note_no?'<small class="muted">إشعار دائن '+eh(r.credit_note_no)+'</small>':''):'')+
  '<div class="row2">'+(r.status==='requested'?'<button class="mini red" data-act="rcancel" data-id="'+r.id+'">إلغاء طلب الإرجاع</button>':'')+'<button class="mini" data-act="tkret" data-id="'+r.id+'" data-o="'+r.order_id+'">تواصل بخصوصه</button></div></div>'}).join('')}
/* ---------- notifications ---------- */
function vNotes(){if(!M.notes.length)return '<div class="empty-box" style="padding:18px">مفيش إشعارات لسه.</div>';return M.notes.map(function(n){return '<div class="cardx" style="'+(n.read?'':'border-color:var(--gold);background:var(--gold-soft)')+'"><b>'+eh(n.title)+'</b>'+(n.body?'<div>'+eh(n.body)+'</div>':'')+'<small class="muted">'+dt(n.created_at)+'</small></div>'}).join('')}
/* ---------- support tickets ---------- */
var TF=null;
function vTickets(){var h='<div class="row2" style="margin:0 0 10px"><button class="mini gold" data-act="newtk">+ تذكرة دعم جديدة</button></div>';
 if(TF)h+=tkForm();
 if(M.open.tk&&M.data.tk)h+=tkThread(M.data.tk);
 if(!M.tickets.length&&!TF)return h+'<div class="empty-box" style="padding:18px">مفيش تذاكر. لو عندك مشكلة افتح تذكرة وهنرد عليك.</div>';
 return h+M.tickets.map(function(t){return '<div class="cardx" data-act="tkopen" data-id="'+t.id+'" style="cursor:pointer"><div style="display:flex;justify-content:space-between;gap:8px"><div><b>#'+t.number+' · '+eh(t.subject)+'</b><br><small>'+TCAT[t.category]+(t.order_number?' · طلب #'+t.order_number:'')+(t.return_number?' · مرتجع #'+t.return_number:'')+' · '+dt(t.updated_at)+'</small></div><span class="st '+(t.status==='resolved'?'done':'')+'">'+TST[t.status]+(t.user_unread?' · جديد':'')+'</span></div></div>'}).join('')}
function tkForm(){var os=M.orders.map(function(o){return '<option value="'+o.id+'"'+(TF.order_id===o.id?' selected':'')+'>طلب #'+o.number+'</option>'}).join('');
 return '<form class="cardx tkf"><b>تذكرة جديدة</b><div class="f"><label>النوع</label><select name="category">'+Object.keys(TCAT).map(function(k){return '<option value="'+k+'"'+(TF.category===k?' selected':'')+'>'+TCAT[k]+'</option>'}).join('')+'</select></div><div class="f"><label>مرتبطة بطلب (اختياري)</label><select name="order_id"><option value="">بدون</option>'+os+'</select></div><div class="f"><label>العنوان</label><input name="subject" maxlength="150" required></div><div class="f"><label>التفاصيل</label><textarea name="body" rows="4" maxlength="3000" required></textarea></div><div class="f"><label>صور (حتى 3)</label><input type="file" name="files" accept="image/*" multiple></div><div class="row2"><button class="mini gold" type="submit">إرسال</button><button class="mini" type="button" data-act="tkcancel">إلغاء</button></div></form>'}
function tkThread(d){var t=d.ticket||d;var ms=d.messages||[];return '<div class="cardx" style="border-color:var(--gold)"><div style="display:flex;justify-content:space-between"><b>#'+t.number+' · '+eh(t.subject)+'</b><button class="mini" data-act="tkclose">✕</button></div><div>'+ms.map(function(m){return '<div class="tmsg '+(m.sender==='user'?'user':'admin')+'">'+eh(m.body)+(m.attachments||[]).map(function(a){return '<img data-att="'+a+'" alt="مرفق">'}).join('')+'<br><small class="muted">'+dt(m.created_at)+'</small></div>'}).join('')+'</div>'+
  (t.status!=='resolved'?'<form class="tkr" data-id="'+t.id+'"><div class="f"><textarea name="body" rows="2" maxlength="3000" placeholder="اكتب ردك…" required></textarea></div><div class="row2"><button class="mini gold" type="submit">إرسال</button><button class="mini" type="button" data-act="tkres" data-id="'+t.id+'">تم حل المشكلة</button></div></form>':'<small class="muted">التذكرة اتقفلت. افتح تذكرة جديدة لو لسه محتاج مساعدة.</small>')+'</div>'}
function rd(f){return new Promise(function(ok,no){var r=new FileReader();r.onload=function(){ok(r.result)};r.onerror=no;r.readAsDataURL(f)})}
function shrink(f){return new Promise(function(ok){var im=new Image(),u=URL.createObjectURL(f);im.onload=function(){var s=Math.min(1,1000/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.7))};im.onerror=function(){ok(null)};im.src=u})}
async function loadAtts(){var imgs=document.querySelectorAll('img[data-att]');for(var i=0;i<imgs.length;i++){try{var r=await fetch(API+'/ticket-attachments/'+imgs[i].dataset.att,{headers:{authorization:'Bearer '+tk()}});if(r.ok)imgs[i].src=URL.createObjectURL(await r.blob())}catch(e){}}}
/* ---------- addresses ---------- */
var AF=null,GOV=null;
function vAddrs(){var h='<div class="row2" style="margin:0 0 10px"><button class="mini gold" data-act="newaddr">+ عنوان جديد</button></div>';
 if(AF)h+='<form class="cardx adf"><b>'+(AF.id?'تعديل العنوان':'عنوان جديد')+'</b><div class="f"><label>المحافظة</label><select name="governorate_id" required>'+(GOV||[]).map(function(g){return '<option value="'+g.id+'"'+(String(AF.governorate_id)===String(g.id)?' selected':'')+'>'+eh(g.name_ar)+'</option>'}).join('')+'</select></div><div class="f"><label>المركز / المدينة</label><select name="center_id" id="afc" required><option value="">جاري التحميل…</option></select></div><div class="f"><label>القرية (اختياري)</label><input name="village" value="'+eh(AF.village||'')+'"></div><div class="f"><label>العنوان بالتفصيل</label><textarea name="details" rows="2" required>'+eh(AF.details||'')+'</textarea></div><div class="row2"><button class="mini gold" type="submit">حفظ</button><button class="mini" type="button" data-act="addrcancel">إلغاء</button></div></form>';
 if(!M.addrs.length&&!AF)return h+'<div class="empty-box" style="padding:18px">مفيش عناوين محفوظة.</div>';
 return h+M.addrs.map(function(a){return '<div class="cardx"><b>'+eh([a.governorate_name||a.governorate,a.center_name||a.center].filter(Boolean).join(' - '))+'</b>'+(a.is_default?' <span class="st done">الأساسي</span>':'')+'<div>'+eh((a.village?a.village+'، ':'')+a.details)+'</div><div class="row2">'+(a.is_default?'':'<button class="mini" data-act="addrdef" data-id="'+a.id+'">اجعله الأساسي</button>')+'<button class="mini" data-act="addredit" data-id="'+a.id+'">تعديل</button></div></div>'}).join('')}
async function fillCenters(){var g=document.querySelector('.adf [name=governorate_id]');if(!g)return;var c=document.getElementById('afc');try{var r=await j('/geo/centers?governorate_id='+g.value);c.innerHTML=r.map(function(x){return '<option value="'+x.id+'"'+(String(AF.center_id)===String(x.id)?' selected':'')+'>'+eh(x.name_ar)+'</option>'}).join('')}catch(e){c.innerHTML='<option value="">تعذّر التحميل</option>'}g.onchange=function(){AF.center_id='';fillCenters()}}
/* ---------- marketer ---------- */
function vAff(){var a=M.aff;if(!a||!a.enabled)return '';
 if(!a.joined)return '<div class="cardx"><h4>انضم كمسوّق</h4><p>هتاخد كود شخصي بسمك. أي حد يطلب بالكود ده وطلبه يتسلّم، بتاخد عمولة في محفظتك.</p><div class="row2"><button class="mini gold" data-act="affjoin">انضم دلوقتي</button></div></div>';
 var b=a.balance||{},r=a.rule||{};
 var h='<div class="cardx"><small class="muted">كودك</small><div class="big" dir="ltr" style="text-align:right;user-select:all">'+eh(a.code)+'</div><div class="row2"><button class="mini" data-act="affcopy">نسخ الكود</button></div><small class="muted">العمولة: '+(r.type==='percent'?(r.value/100)+'% من سعر المنتج':egp(r.value||0)+' للقطعة')+(a.hold_days?' · بتتحوّل لرصيدك المتاح بعد '+a.hold_days+' يوم من التسليم':'')+(a.active?'':' · حسابك متوقف حالياً')+'</small></div>';
 h+='<div class="grid2"><div class="cardx"><small class="muted">رصيد متاح</small><div class="big">'+egp(b.available||0)+'</div></div><div class="cardx"><small class="muted">معلّق</small><div class="big">'+egp(b.pending||0)+'</div></div></div>';
 h+='<form class="cardx wdf"><b>طلب سحب</b><div class="f"><label>المبلغ (ج.م)</label><input name="amt" type="number" inputmode="decimal" min="1" step="0.01" required></div><div class="f"><label>طريقة الاستلام</label><input name="method" placeholder="مثال: فودافون كاش" required maxlength="40"></div><div class="f"><label>رقم الحساب / المحفظة</label><input name="account" required maxlength="120"></div>'+(a.min_withdraw?'<small class="muted">الحد الأدنى '+egp(a.min_withdraw)+'</small>':'')+'<div class="row2"><button class="mini gold" type="submit">إرسال الطلب</button></div></form>';
 h+='<h4>طلبات بكودك</h4>'+(a.orders.length?a.orders.map(function(o){return '<div class="sub"><span>#'+o.number+' · '+(LBL[o.status]||o.status)+'</span><b>'+egp(o.commission)+'</b></div>'}).join(''):'<small class="muted">لسه مفيش طلبات.</small>');
 h+='<h4 style="margin-top:14px">طلبات السحب</h4>'+(a.withdrawals.length?a.withdrawals.map(function(w){return '<div class="sub"><span>'+egp(w.amount)+' · '+eh(w.method)+'</span><b>'+({requested:'قيد المراجعة',approved:'تمت الموافقة',rejected:'مرفوض',paid:'تم الدفع'}[w.status]||w.status)+'</b></div>'}).join(''):'<small class="muted">مفيش.</small>');
 h+='<h4 style="margin-top:14px">سجل المحفظة</h4>'+(a.ledger.length?a.ledger.map(function(l){return '<div class="sub"><span>'+eh(l.note||l.kind)+'<br><small class="muted">'+dt(l.created_at)+'</small></span><b>'+(l.amount>0?'+':'')+egp(l.amount)+'</b></div>'}).join(''):'<small class="muted">فاضي.</small>');return h}
/* ---------- profile ---------- */
function vProf(){var u=JSON.parse(localStorage.getItem('sand-user')||'{}');
 return '<form class="cardx pf"><b>بياناتي</b><div class="f"><label>الاسم</label><input name="full_name" value="'+eh(u.full_name)+'"></div><div class="f"><label>الموبايل</label><input name="phone" inputmode="tel" dir="ltr" value="'+eh(u.phone)+'"></div><div class="f"><label>الإيميل</label><input name="email" type="email" dir="ltr" value="'+eh(u.email||'')+'"></div><div class="f"><label>كلمة السر الحالية (لو بتغيّر الإيميل)</label><input name="current_password" type="password" autocomplete="current-password"></div><div class="row2"><button class="mini gold" type="submit">حفظ</button></div></form>'+
 '<form class="cardx pw2"><b>تغيير كلمة السر</b><div class="f"><label>الحالية</label><input name="current_password" type="password" autocomplete="current-password" required></div><div class="f"><label>الجديدة (8 حروف على الأقل)</label><input name="new_password" type="password" autocomplete="new-password" minlength="8" required></div><div class="row2"><button class="mini gold" type="submit">تغيير</button></div></form>'+
 '<div class="row2"><button class="mini" data-act="logout">تسجيل الخروج</button></div><div class="dang"><b>حذف الحساب</b><p class="muted" style="font-size:.88rem">بيتم إخفاء بياناتك الشخصية نهائياً. سجل الطلبات بيفضل محفوظ للمحاسبة من غير بياناتك.</p><form class="delf"><div class="f"><label>اكتب كلمة السر للتأكيد</label><input name="password" type="password" autocomplete="current-password" required></div><button class="mini red" type="submit">حذف حسابي نهائياً</button></form></div>'}
/* ---------- events ---------- */
function bind(){var B=document.getElementById('mBody');
 B.onclick=async function(e){var b=e.target.closest('[data-act]');if(!b)return;var id=b.dataset.id,act=b.dataset.act;
  try{
  if(act==='track')return openOrder(id);
  if(act==='retform'){M.open['r'+id]=!M.open['r'+id];draw();if(M.open['r'+id]&&!M.data['ret'+id]){M.data['ret'+id]=await A('/orders/'+id+'/returnable');draw()}return}
  if(act==='cancel'){if(!confirm('تأكيد إلغاء الطلب؟'))return;await A('/orders/'+id+'/cancel',{method:'POST',body:'{}'});flash('تم إلغاء الطلب',1);delete M.data[id];return loadAll()}
  if(act==='rcancel'){if(!confirm('تأكيد إلغاء طلب الإرجاع؟'))return;await A('/returns/'+id+'/cancel',{method:'POST',body:'{}'});flash('تم إلغاء طلب الإرجاع',1);return loadAll()}
  if(act==='tkorder'){TF={category:'order',order_id:id};M.tab='tickets';return draw()}
  if(act==='tkret'){TF={category:'return',order_id:b.dataset.o,return_id:id};M.tab='tickets';return draw()}
  if(act==='newtk'){TF={category:'order'};return draw()}
  if(act==='tkcancel'){TF=null;return draw()}
  if(act==='tkopen'){M.data.tk=await A('/tickets/'+id);M.open.tk=1;var t=M.tickets.filter(function(x){return x.id===id})[0];if(t)t.user_unread=0;draw();loadAtts();return}
  if(act==='tkclose'){M.open.tk=0;return draw()}
  if(act==='tkres'){await A('/tickets/'+id+'/resolve',{method:'PUT',body:'{}'});M.open.tk=0;flash('تم تحديث التذكرة',1);return loadAll()}
  if(act==='newaddr'){AF={};GOV=GOV||await j('/geo/governorates');AF.governorate_id=GOV[0].id;draw();return fillCenters()}
  if(act==='addredit'){var a=M.addrs.filter(function(x){return x.id===id})[0];AF=Object.assign({},a);GOV=GOV||await j('/geo/governorates');draw();return fillCenters()}
  if(act==='addrcancel'){AF=null;return draw()}
  if(act==='addrdef'){await A('/addresses/'+id+'/default',{method:'PUT',body:'{}'});flash('تم تغيير العنوان الأساسي',1);return loadAll()}
  if(act==='affjoin'){await A('/affiliate/join',{method:'POST',body:'{}'});flash('تم إنشاء كودك',1);return loadAll()}
  if(act==='affcopy'){try{await navigator.clipboard.writeText(M.aff.code);flash('تم نسخ الكود',1)}catch(x){flash('انسخ الكود بإيدك من الشاشة')}return}
  if(act==='logout'){localStorage.removeItem('sand-token');localStorage.removeItem('sand-user');location.reload()}
  }catch(x){flash(x.message)}};
 B.onsubmit=async function(e){e.preventDefault();var f=e.target,c=f.className.split(' ');var btn=f.querySelector('button[type=submit]');if(btn)btn.disabled=true;var fd=new FormData(f);
  try{
  if(f.classList.contains('retf')){var id=f.dataset.id,its=fd.getAll('it').map(function(x){return{order_item_id:x,qty:+fd.get('q'+x)}});if(!its.length)throw new Error('اختر منتج واحد على الأقل.');
   await A('/orders/'+id+'/returns',{method:'POST',body:JSON.stringify({reason:fd.get('reason'),note:fd.get('note'),items:its})});M.open['r'+id]=0;delete M.data['ret'+id];M.tab='returns';flash('تم إرسال طلب الإرجاع، هنراجعه ونرد عليك',1);return loadAll()}
  if(f.classList.contains('tkf')){var atts=[];var fl=f.querySelector('[name=files]').files;if(fl.length>3)throw new Error('الحد الأقصى 3 صور.');for(var i=0;i<fl.length;i++){var d=await shrink(fl[i]);if(!d)throw new Error('الصورة غير مقبولة.');atts.push(d)}
   var body={category:fd.get('category'),subject:fd.get('subject'),body:fd.get('body')};if(fd.get('order_id'))body.order_id=fd.get('order_id');if(TF&&TF.return_id&&fd.get('order_id')===TF.order_id)body.return_id=TF.return_id;if(atts.length)body.attachments=atts;
   await A('/tickets',{method:'POST',body:JSON.stringify(body)});TF=null;flash('تم فتح التذكرة وهنرد عليك',1);return loadAll()}
  if(f.classList.contains('tkr')){await A('/tickets/'+f.dataset.id+'/messages',{method:'POST',body:JSON.stringify({body:fd.get('body')})});M.data.tk=await A('/tickets/'+f.dataset.id);draw();loadAtts();return}
  if(f.classList.contains('adf')){var p={governorate_id:+fd.get('governorate_id'),center_id:+fd.get('center_id'),village:fd.get('village'),details:fd.get('details'),country_id:1};
   if(AF.id)await A('/addresses/'+AF.id,{method:'PUT',body:JSON.stringify(p)});else await A('/addresses',{method:'POST',body:JSON.stringify(p)});AF=null;flash('تم حفظ العنوان',1);return loadAll()}
  if(f.classList.contains('wdf')){var amt=Math.round(parseFloat(fd.get('amt'))*100);if(!(amt>0))throw new Error('اكتب مبلغ صحيح.');await A('/affiliate/withdrawals',{method:'POST',body:JSON.stringify({amount:amt,method:fd.get('method'),account:fd.get('account')})});flash('تم إرسال طلب السحب',1);return loadAll()}
  if(f.classList.contains('pf')){var pb={full_name:fd.get('full_name'),phone:fd.get('phone'),email:fd.get('email')};if(fd.get('current_password'))pb.current_password=fd.get('current_password');var r=await A('/me',{method:'PUT',body:JSON.stringify(pb)});var u=JSON.parse(localStorage.getItem('sand-user')||'{}');Object.assign(u,pb);delete u.current_password;localStorage.setItem('sand-user',JSON.stringify(u));flash('تم حفظ بياناتك',1);return}
  if(f.classList.contains('pw2')){await A('/me/password',{method:'PUT',body:JSON.stringify({current_password:fd.get('current_password'),new_password:fd.get('new_password'),confirm_password:fd.get('new_password')})});f.reset();flash('تم تغيير كلمة السر',1);return}
  if(f.classList.contains('delf')){if(!confirm('متأكد؟ الحذف نهائي.'))return;await A('/me',{method:'DELETE',body:JSON.stringify({password:fd.get('password')})});localStorage.removeItem('sand-token');localStorage.removeItem('sand-user');location.reload()}
  }catch(x){flash(x.message)}finally{if(btn)btn.disabled=false}};
 loadAtts()}
/* live refresh from realtime events */
var _rt;function rt(){clearTimeout(_rt);_rt=setTimeout(function(){if(!tk()||!$('#mApp').innerHTML)return;M.data={};loadAll()},400)}
window.addEventListener('sand-order',rt);window.addEventListener('sand-refresh',rt);
show();
