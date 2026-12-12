
(function(){
  var nav=document.getElementById('nav'),mb=document.getElementById('menuBtn');
  if(mb){mb.onclick=function(){var o=nav.classList.toggle('open');mb.setAttribute('aria-expanded',o)};}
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
  // enquiry form (front-end only for now)
  var f=document.getElementById('enq');
  if(f){
    var ph=document.getElementById('f-phone'),gu=document.getElementById('f-guests'),err=document.getElementById('f-err');
    // phone: digits only, while typing and on paste
    ph.addEventListener('input',function(){var c=ph.value.replace(/\D/g,'').slice(0,12);if(c!==ph.value)ph.value=c});
    // guests: whole numbers only
    gu.addEventListener('input',function(){var c=gu.value.replace(/\D/g,'');if(c!==gu.value)gu.value=c});
    function fail(el,msg){err.textContent=msg;err.hidden=false;el.focus()}
    f.addEventListener('submit',function(e){
      e.preventDefault();err.hidden=true;
      var n=document.getElementById('f-name');
      if(!n.value.trim())return fail(n,'Please enter your name.');
      if(ph.value.length<10)return fail(ph,'Please enter a valid phone number (at least 10 digits).');
      if(gu.value&&parseInt(gu.value,10)<50)return fail(gu,'We cater events of 50 guests or more.');
      document.getElementById('ok').hidden=false; f.reset();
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
