/* Homepage shell: menu, jumps to a service card, booking links and the
   scroll reveals. The service carousel stays in index.html and offers
   window.__svc = { go, seen }. Every link here also works without this file. */
(function(){
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var nav = document.querySelector('.nav'), services = document.getElementById('services');

  /* the bar turns solid once the page moves */
  function bar(){ nav.classList.toggle('is-solid', scrollY > 24); }
  bar(); addEventListener('scroll', bar, { passive: true });

  /* services drop-down: click, or hover with a mouse */
  var dt = document.getElementById('svT'), dp = document.getElementById('svP'), drop = dt.parentNode, away = 0;
  function openDrop(on){ clearTimeout(away); dp.classList.toggle('is-open', on); dt.setAttribute('aria-expanded', on); }
  dt.addEventListener('click', function(e){ e.stopPropagation(); openDrop(e.detail && drop.matches(':hover') && matchMedia('(hover: hover)').matches ? true : !dp.classList.contains('is-open')); });
  drop.addEventListener('pointerenter', function(e){ if(e.pointerType === 'mouse') openDrop(true); });
  drop.addEventListener('pointerleave', function(e){ if(e.pointerType === 'mouse') away = setTimeout(function(){ openDrop(false); }, 180); });
  drop.addEventListener('focusout', function(e){ if(!drop.contains(e.relatedTarget)) openDrop(false); });
  document.addEventListener('click', function(e){ if(!drop.contains(e.target)) openDrop(false); });

  /* phone menu */
  var bt = document.getElementById('burger'), sh = document.getElementById('menuSheet');
  function sheet(on){ sh.classList.toggle('is-open', on); bt.setAttribute('aria-expanded', on); bt.setAttribute('aria-label', on ? 'Close menu' : 'Open menu'); document.documentElement.style.overflow = on ? 'hidden' : ''; }
  bt.addEventListener('click', function(){ sheet(!sh.classList.contains('is-open')); });
  sh.addEventListener('click', function(e){ if(e.target.closest('a')) sheet(false); });
  matchMedia('(min-width:1021px)').addEventListener('change', function(m){ if(m.matches) sheet(false); });
  addEventListener('keydown', function(e){
    if(e.key !== 'Escape') return;
    if(dp.classList.contains('is-open')){ openDrop(false); dt.focus(); }
    if(sh.classList.contains('is-open')){ sheet(false); bt.focus(); }
  });

  /* a service link brings its card up: /?s=bell and friends */
  function jump(s, instant){
    var how = { behavior: instant || reduce ? 'auto' : 'smooth', block: 'start' };
    if(s === 'work'){ document.getElementById('work').scrollIntoView(how); return true; }
    if(!window.__svc || !window.__svc.go(s, instant)) return false;
    services.scrollIntoView(how);
    return true;
  }
  document.addEventListener('click', function(e){
    var a = e.target.closest('[data-jump]');
    if(!a || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    if(jump(a.getAttribute('data-jump'))){
      e.preventDefault(); openDrop(false);
      try{ history.replaceState(null, '', '/?s=' + a.getAttribute('data-jump')); }catch(err){}
    }
  });
  var s = new URLSearchParams(location.search).get('s');
  /* a section link replaces the card in the address, so a reload lands right */
  addEventListener('hashchange', function(){ if(location.search.indexOf('s=') > 0 && location.hash) try{ history.replaceState(null, '', '/' + location.hash); }catch(err){} });
  if(s && !location.hash){
    var land = function(){ jump(s, true); };
    land(); if(document.readyState !== 'complete') addEventListener('load', land, { once: true });
  }

  /* reveals */
  if(reduce || !('IntersectionObserver' in window)) return;
  document.documentElement.classList.add('rvl');
  var io = new IntersectionObserver(function(es){ es.forEach(function(x){ if(x.isIntersecting || x.boundingClientRect.top < 0){ x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -12% 0px' });
  document.querySelectorAll('[data-r],.hund').forEach(function(el){ io.observe(el); });
})();
