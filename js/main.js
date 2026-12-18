// ===== Enquiry forms -> Google Sheet =====
// Paste the Google Apps Script web app URL here (see setup/google-sheet-script.gs).
var HEARTY_SHEET_URL='';
function heartySend(data,cb){
  if(!HEARTY_SHEET_URL){cb(false);return}
  data.page=location.pathname.split('/').pop()||'index.html';
  var body=new URLSearchParams();Object.keys(data).forEach(function(k){body.append(k,data[k]||'')});
  fetch(HEARTY_SHEET_URL,{method:'POST',mode:'no-cors',body:body}).then(function(){cb(true)}).catch(function(){cb(false)});
}
var HEARTY_FAIL='Sorry, we couldn’t send your enquiry right now. Please call or WhatsApp us on +91 95623 83456.';

(function(){
  var nav=document.getElementById('nav'),mb=document.getElementById('menuBtn');
  if(mb){
    var setOpen=function(o){nav.classList.toggle('open',o);mb.setAttribute('aria-expanded',o);mb.setAttribute('aria-label',o?'Close menu':'Open menu')};
    mb.onclick=function(e){e.stopPropagation();setOpen(!nav.classList.contains('open'))};
    // tap or click outside the menu closes it
    document.addEventListener('click',function(e){if(nav.classList.contains('open')&&!nav.querySelector('ul').contains(e.target))setOpen(false)});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&nav.classList.contains('open')){setOpen(false);mb.focus()}});
    nav.querySelectorAll('ul a').forEach(function(a){a.addEventListener('click',function(){setOpen(false)})});
  }
  // tabs (home menu preview / gallery filters / menu switch)
  document.querySelectorAll('[data-tabs]').forEach(function(group){
    var btns=group.querySelectorAll('button');
    btns.forEach(function(b){b.addEventListener('click',function(){
      btns.forEach(function(x){x.setAttribute('aria-selected',x===b)});
      var f=b.dataset.filter, scope=document.querySelector(group.dataset.tabs);
      if(!scope) return;
      scope.querySelectorAll('[data-cat]').forEach(function(el){el.hidden=!(f==='all'||el.dataset.cat.indexOf(f)>-1)});
    })});
  });
  // menu page jump buttons
  document.querySelectorAll('[data-jump]').forEach(function(b){b.addEventListener('click',function(){
    var t=document.getElementById(b.dataset.jump); if(t) t.scrollIntoView({behavior:'smooth',block:'start'});
  })});
  // contact page enquiry form -> WhatsApp
  var f=document.getElementById('enq');
  if(f){
    var ph=document.getElementById('f-phone'),err=document.getElementById('f-err');
    ph.addEventListener('input',function(){var c=ph.value.replace(/\D/g,'').slice(0,12);if(c!==ph.value)ph.value=c});
    var dt=document.getElementById('f-date');if(dt)dt.min=new Date().toISOString().slice(0,10);
    function fail(el,msg){err.textContent=msg;err.hidden=false;el.focus()}
    var r=function(n){var e=f.querySelector('input[name="'+n+'"]:checked');return e?e.value:''};
    var g=function(id){var e=document.getElementById(id);return e?e.value.trim():''};
    f.addEventListener('submit',function(e){
      e.preventDefault();err.hidden=true;
      if(!g('f-name'))return fail(document.getElementById('f-name'),'Please enter your name.');
      if(ph.value.length<10)return fail(ph,'Please enter a valid phone number (at least 10 digits).');
      var btn=f.querySelector('button[type=submit]');btn.disabled=true;
      heartySend({form:'Contact page',name:g('f-name'),phone:ph.value,event:r('f-type'),date:g('f-date'),guests:r('f-guests'),menu:g('f-menu'),venue:g('f-venue'),notes:g('f-msg'),contact_by:r('f-pref')},function(sent){
        btn.disabled=false;
        if(!sent){err.textContent=HEARTY_FAIL;err.hidden=false;return}
        var ok=document.getElementById('ok');ok.textContent='Thank you! We’ve received your enquiry and our team will contact you shortly.';ok.hidden=false;f.reset();
      });
    });
  }
  // photo viewer: gallery page grid + "We set the stage too" grids
  function lightbox(items){
    if(!items.length)return;
    var lb=document.getElementById('lb');
    if(!lb){lb=document.createElement('div');lb.className='lb';lb.id='lb';lb.hidden=true;lb.setAttribute('role','dialog');lb.setAttribute('aria-label','Photo viewer');
      lb.innerHTML='<div><img src="" alt=""><p></p></div><button class="x" aria-label="Close">\u2715</button><button class="pv" aria-label="Previous">\u2039</button><button class="nx" aria-label="Next">\u203A</button>';document.body.appendChild(lb);}
    var li=lb.querySelector('img'),lc=lb.querySelector('p'),cur=0,list=items;
    function vis(){return list.filter(function(x){return !x.hidden})}
    function open(i){var v=vis();cur=(i+v.length)%v.length;var im=v[cur].querySelector('img');li.src=im.src;li.alt=im.alt;var cap=v[cur].querySelector('figcaption');lc.textContent=cap?cap.textContent:im.alt;lb.hidden=false;lb.querySelector('.x').focus()}
    items.forEach(function(b){b.style.cursor='zoom-in';b.addEventListener('click',function(){list=items;open(vis().indexOf(b))})});
    if(lb.dataset.wired)return;lb.dataset.wired=1;
    lb.querySelector('.x').onclick=function(){lb.hidden=true};
    lb.querySelector('.pv').onclick=function(){open(cur-1)};
    lb.querySelector('.nx').onclick=function(){open(cur+1)};
    lb.addEventListener('click',function(e){if(e.target===lb)lb.hidden=true});
    document.addEventListener('keydown',function(e){if(lb.hidden)return;if(e.key==='Escape')lb.hidden=true;if(e.key==='ArrowLeft')open(cur-1);if(e.key==='ArrowRight')open(cur+1)});
  }
  lightbox([].slice.call(document.querySelectorAll('.gal-full button')));
  lightbox([].slice.call(document.querySelectorAll('.setup-grid figure')));
  // sticky header: solid background once the page is scrolled
  var hd=document.querySelector('header');
  if(hd){var sc=function(){hd.classList.toggle('scrolled',scrollY>30)};sc();addEventListener('scroll',sc,{passive:true});}
  // hide floating WhatsApp once the footer (which has its own icons) is on screen
  var wf=document.querySelector('.wa-float'),ft=document.querySelector('footer');
  if(wf&&ft&&'IntersectionObserver' in window){new IntersectionObserver(function(es){wf.classList.toggle('hide',es[0].isIntersecting)},{threshold:.05}).observe(ft);}
  // gentle lift-in for content below the fold
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window){
    var io=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){en.target.classList.remove('pre');io.unobserve(en.target)}})},{threshold:.12});
    document.querySelectorAll('.reveal').forEach(function(el){if(el.getBoundingClientRect().top>innerHeight){el.classList.add('pre');io.observe(el)}});
  }
})();
(function(){var y=new Date().getFullYear();document.querySelectorAll(".yr").forEach(function(e){e.textContent=y});})();
// FAQ: only one answer open at a time
(function(){var ds=[].slice.call(document.querySelectorAll("details"));ds.forEach(function(d){d.addEventListener("toggle",function(){if(d.open){ds.forEach(function(o){if(o!==d&&o.open)o.open=false})}})});})();
// Booking popup: every "Book Now" / "Plan your event" / enquiry link opens it; sends the details to Hearty on WhatsApp
(function(){
  var WA='919562383456';
  var types=['Wedding','Engagement / Reception','Corporate','Birthday / Party','Outdoor event','Other'];
  var m=document.createElement('div');m.className='bk';m.hidden=true;m.setAttribute('role','dialog');m.setAttribute('aria-modal','true');m.setAttribute('aria-labelledby','bk-title');
  m.innerHTML='<div class="bk-card">'+
   '<div class="bk-side"><img src="images/logo-white.png" alt="Hearty Caterers"><h3>Food is where the heart is…</h3><ul><li>Free menu planning</li><li>Tasting before you confirm</li><li>Events from 50 to 5000 guests</li></ul><p>Prefer to call?<br><b>+91 95623 83456</b><br><b>+91 81369 65051</b></p></div>'+
   '<div class="bk-main"><button type="button" class="bk-x" aria-label="Close">✕</button>'+
   '<form id="bk-form" novalidate><span class="eyebrow">Book your event</span><h2 id="bk-title">Tell us about your event</h2>'+
   '<div class="bk-row"><label>Your name<input id="bk-name" autocomplete="name" required></label><label>Phone / WhatsApp<input id="bk-phone" type="tel" inputmode="numeric" maxlength="12" autocomplete="tel" placeholder="10-digit number" required></label></div>'+
   '<fieldset class="bk-types"><legend>Event type</legend>'+types.map(function(t,i){return '<label><input type="radio" name="bk-type" value="'+t+'"'+(i?'':' checked')+'><span>'+t+'</span></label>'}).join('')+'</fieldset>'+
   '<div class="bk-row"><label>Event date<input id="bk-date" type="date"></label><label>Number of guests<input id="bk-guests" type="number" inputmode="numeric" min="50" placeholder="Minimum 50"></label></div>'+
   '<label>Venue / location<input id="bk-venue" placeholder="Hall or town"></label>'+
   '<label>Anything else? <small>(optional)</small><textarea id="bk-msg" rows="2" placeholder="Menu ideas, live counters, décor…"></textarea></label>'+
   '<p class="bk-err" role="alert" hidden></p>'+
   '<button class="btn bk-send" type="submit">Send enquiry <span class="arr" aria-hidden="true">→</span></button>'+
   '<p class="bk-note">We usually reply within a few hours.</p></form>'+
   '<div class="bk-done" hidden><h2>Thank you!</h2><p>We’ve received your enquiry. Our team will call you shortly to plan your event.</p></div>'+
   '</div></div>';
  document.body.appendChild(m);
  var f=m.querySelector('#bk-form'),err=m.querySelector('.bk-err'),done=m.querySelector('.bk-done'),last=null;
  var ph=m.querySelector('#bk-phone'),gu=m.querySelector('#bk-guests');
  ph.addEventListener('input',function(){var c=ph.value.replace(/\D/g,'').slice(0,12);if(c!==ph.value)ph.value=c});
  gu.addEventListener('input',function(){var c=gu.value.replace(/\D/g,'');if(c!==gu.value)gu.value=c});
  m.querySelector('#bk-date').min=new Date().toISOString().slice(0,10);
  function open(){last=document.activeElement;f.hidden=false;done.hidden=true;err.hidden=true;m.hidden=false;document.documentElement.classList.add('bk-lock');setTimeout(function(){m.querySelector('#bk-name').focus()},50)}
  function close(){m.hidden=true;document.documentElement.classList.remove('bk-lock');if(last)last.focus()}
  m.querySelector('.bk-x').onclick=close;
  m.addEventListener('click',function(e){if(e.target===m)close()});
  document.addEventListener('keydown',function(e){if(!m.hidden&&e.key==='Escape')close()});
  document.querySelectorAll('a[href$="#book"]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();var n=document.getElementById('nav');if(n)n.classList.remove('open');open()})});
  function fail(el,msg){err.textContent=msg;err.hidden=false;el.focus()}
  f.addEventListener('submit',function(e){
    e.preventDefault();err.hidden=true;
    var name=m.querySelector('#bk-name');
    if(!name.value.trim())return fail(name,'Please enter your name.');
    if(ph.value.length<10)return fail(ph,'Please enter a valid phone number (at least 10 digits).');
    if(gu.value&&parseInt(gu.value,10)<50)return fail(gu,'We cater events of 50 guests or more.');
    var d=m.querySelector('#bk-date').value,type=(m.querySelector('input[name="bk-type"]:checked')||{}).value;
    var sb=m.querySelector('.bk-send');sb.disabled=true;
    heartySend({form:'Book Now popup',name:name.value.trim(),phone:ph.value,event:type,date:d,guests:gu.value,menu:'',venue:m.querySelector('#bk-venue').value.trim(),notes:m.querySelector('#bk-msg').value.trim(),contact_by:''},function(sent){
      sb.disabled=false;
      if(!sent){err.textContent=HEARTY_FAIL;err.hidden=false;return}
      f.reset();f.hidden=true;done.hidden=false;
    });
  });
})();
// custom menu chips: open the category they point to
document.querySelectorAll('.cchips a[href^="#c-"]').forEach(function(a){a.addEventListener('click',function(e){var d=document.querySelector(a.getAttribute('href'));if(d&&d.tagName==='DETAILS'){e.preventDefault();d.open=true;setTimeout(function(){d.scrollIntoView({behavior:'smooth',block:'start'})},30)}})});
// ===== Motion: scroll-in, count-up, image fade, page transitions =====
(function(){
  var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(reduce||!('IntersectionObserver' in window))return;
  var below=function(el){return el.getBoundingClientRect().top>innerHeight*.92};
  var io=new IntersectionObserver(function(es){es.forEach(function(en){
    if(!en.isIntersecting)return;var el=en.target;io.unobserve(el);el.classList.add('in');
    // hand transforms back to hover effects once the entrance has finished
    var d=parseFloat(el.style.getPropertyValue('--d'))||0;
    setTimeout(function(){el.classList.remove('rv','in','rv-l','rv-r');el.style.removeProperty('--d')},(d+1.35)*1000);
  })},{threshold:.12,rootMargin:'0px 0px -40px 0px'});
  var mark=function(el,delay){if(el.closest('.rv')||el.closest('.reveal')||el.closest('footer'))return;
    if(!below(el))return;el.classList.add('rv');if(delay)el.style.setProperty('--d',delay+'s');io.observe(el)};
  // two-column blocks: left side slides in from the left, right side from the right
  document.querySelectorAll('.about, .why').forEach(function(g){[].slice.call(g.children).forEach(function(c,i){
    if(!below(c))return;c.classList.remove('reveal','pre');c.classList.add(i?'rv-r':'rv-l');mark(c,i*.12)})});
  // grids: children rise in one after another
  ['.svc-grid','.t-grid','.steps','.menu-cards','.feats','.setup-grid','.gal-full','.cgrid','.why-list','.ct-quick','.svc-rows','.kpis'].forEach(function(s){
    document.querySelectorAll(s).forEach(function(g){[].slice.call(g.children).forEach(function(c,i){mark(c,Math.min(i%4,3)*.12)})})});
  // section headings and standalone blocks
  document.querySelectorAll('section .head, section h2, .reels, .dl-wrap, .menu-switch, .map-card, .faq-wrap, .ct-form, .ct-side, .mb-head, .why-img, .collage').forEach(function(el){mark(el,0)});
  // eyebrow dash draws in when its section arrives
  var lio=new IntersectionObserver(function(es){es.forEach(function(en){if(en.isIntersecting){lio.unobserve(en.target);en.target.classList.remove('ln-pre')}})},{threshold:.5});
  document.querySelectorAll('.eyebrow').forEach(function(e){if(below(e)){e.classList.add('ln-pre');lio.observe(e)}});
  // gentle parallax on the hero / banner photo
  var bgs=[].slice.call(document.querySelectorAll('.hero .bg, .banner .bg')),tick=false;
  if(bgs.length&&'translate' in document.body.style){addEventListener('scroll',function(){if(tick)return;tick=true;requestAnimationFrame(function(){
    var y=scrollY;bgs.forEach(function(b){if(y<innerHeight*1.2)b.style.translate='0 '+(y*.22).toFixed(1)+'px'});tick=false})},{passive:true})}
  // count-up for the stat cards (500+, 10+)
  var cio=new IntersectionObserver(function(es){es.forEach(function(en){if(!en.isIntersecting)return;cio.unobserve(en.target);
    var b=en.target,m=b.textContent.trim().match(/^(\d+)(\+?)$/);if(!m)return;var to=+m[1],t0=null,dur=1400;
    (function step(t){t0=t0||t;var p=Math.min((t-t0)/dur,1),e=1-Math.pow(1-p,3);b.textContent=Math.round(to*e)+m[2];if(p<1)requestAnimationFrame(step)})(performance.now());
  })},{threshold:.6});
  document.querySelectorAll('.kpi b, .mb-head .count b').forEach(function(b){if(/^\d+\+?$/.test(b.textContent.trim()))cio.observe(b)});
  // images below the fold fade in when loaded
  document.querySelectorAll('main img, section img').forEach(function(img){
    if(img.complete||!below(img))return;img.classList.add('hc-img');
    var done=function(){img.classList.add('ok')};img.addEventListener('load',done);img.addEventListener('error',done);});
  // soft fade between pages
  document.addEventListener('click',function(e){
    var a=e.target.closest('a');if(!a||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.button)return;
    var h=a.getAttribute('href')||'';if(a.target||a.hasAttribute('download')||!/^[\w-]+\.html(\?.*)?$/.test(h))return;
    e.preventDefault();document.documentElement.classList.add('hc-leaving');setTimeout(function(){location.href=h},170);
  });
  addEventListener('pageshow',function(){document.documentElement.classList.remove('hc-leaving')});
})();
