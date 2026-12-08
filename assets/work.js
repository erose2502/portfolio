/* Web designs section (GSAP). The homepage scrolls down into it from the last
   service: the services sink back, the section rises over them and the cards
   deal in. Desktop lays the cards out as a 3D coverflow; phones (<=860px) as
   a vertical drum. index.html's wheel/key handlers call window.__work. */
(function(){
  var sec = document.getElementById('work');
  if(!sec || !window.gsap) return;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phoneMQ = matchMedia('(max-width:860px)');
  var stage = document.getElementById('wkStage');
  var cs = gsap.utils.toArray(stage.querySelectorAll('.wk__c')), n = cs.length;
  var track = document.getElementById('track'), dock = document.getElementById('dock');
  var nameEl = document.getElementById('wkName'), typeEl = document.getElementById('wkType'), nowEl = document.getElementById('wkNow');
  var at = 0, open = false, busy = null, keepLeft = 0, prevO = cs.map(function(){ return null; });
  var D = function(t){ return reduce ? .01 : t; };

  function off(i){ var o = ((i - at) % n + n) % n; if(o > n / 2) o -= n; return o; }

  /* card size from the stage, so it fits any window */
  function size(){
    var W = stage.clientWidth, H = stage.clientHeight, cw, ch;
    if(phoneMQ.matches){ cw = Math.min(W * .7, H * .58 / 1.25); ch = cw * 1.25; }
    else { cw = Math.min(W * .56, H * .92 * 1.6); ch = cw / 1.6; }
    cs.forEach(function(c){ c.style.width = cw + 'px'; c.style.height = ch + 'px'; c.style.marginLeft = -cw / 2 + 'px'; c.style.marginTop = -ch / 2 + 'px'; });
    return { cw: cw, ch: ch, W: W, H: H };
  }

  /* where a card sits for offset o from the front */
  function pose(o, k){
    var a = Math.min(Math.abs(o), 3), s = o < 0 ? -1 : 1; /* 3 = parked out of view (six or more cards) */
    if(phoneMQ.matches){
      var ys = [0, k.ch * .66, k.ch * 1.08];
      return { x: 0, y: s * (a < 3 ? ys[a] : k.ch * 1.4), rotationX: -s * [0, 48, 64, 72][a], rotationY: 0, scale: [1, .86, .74, .66][a], autoAlpha: [1, .75, .4, 0][a], zIndex: 10 - a, filter: 'brightness(' + [1, .7, .5, .4][a] + ')' };
    }
    var xs = [0, k.cw * .74, k.cw * 1.2];
    return { x: s * (a < 3 ? xs[a] : k.cw * 1.6), y: 0, rotationX: 0, rotationY: -s * [0, 38, 22, 14][a], scale: [1, .7, .6, .5][a], autoAlpha: [1, .8, .45, 0][a], zIndex: 10 - a, filter: 'brightness(' + [1, .62, .45, .4][a] + ')' };
  }

  function lay(instant){
    var k = size();
    cs.forEach(function(c, i){
      var o = off(i), p = pose(o, k), jump = prevO[i] !== null && Math.abs(o - prevO[i]) > 1;
      c.style.zIndex = p.zIndex; delete p.zIndex;
      c.classList.toggle('is-front', o === 0);
      c.tabIndex = o === 0 ? 0 : -1;
      if(instant) gsap.set(c, p);
      else if(jump){ /* wrapping from one end to the other: fade across instead of flying over */
        var to = p.autoAlpha; p.autoAlpha = 0;
        gsap.set(c, p); gsap.to(c, { autoAlpha: to, duration: D(.6), ease: 'power2.out', overwrite: 'auto' });
      }
      else gsap.to(c, Object.assign(p, { duration: D(.95), ease: 'expo.out', overwrite: 'auto' }));
      prevO[i] = o;
    });
    nowEl.textContent = String(at + 1).padStart(2, '0');
  }

  function caption(instant){
    var c = cs[at], nm = c.getAttribute('data-name'), tp = '{ ' + c.getAttribute('data-type') + ' }';
    if(instant || reduce){ nameEl.textContent = nm; typeEl.textContent = tp; return; }
    gsap.timeline()
      .to([nameEl, typeEl], { autoAlpha: 0, y: -10, duration: .22, ease: 'power2.in', stagger: .03, overwrite: 'auto' })
      .add(function(){ nameEl.textContent = nm; typeEl.textContent = tp; })
      .fromTo([nameEl, typeEl], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: .6, ease: 'expo.out', stagger: .06 });
  }

  function step(d){ at = (at + d + n) % n; lay(); caption(); }

  /* the services sink back by moving the slide on screen: a transform on the
     scroll-snapped carousel itself makes Chrome reset it to the first slide */
  function curSlide(){ return document.querySelector('.svc.on') || track; }
  function activeVideo(){ var s = document.querySelector('.svc.on'); return s && s.querySelector('video'); }

  function openWork(instant){
    if(open) return;
    open = true; if(busy) busy.kill();
    keepLeft = track.scrollLeft; /* the carousel must come back on the same service */
    document.body.classList.add('in-work');
    sec.setAttribute('aria-hidden', 'false'); track.setAttribute('aria-hidden', 'true');
    var v = activeVideo(); if(v) v.pause();
    var k = size();
    var tl = busy = gsap.timeline({ onComplete: function(){ busy = null; } });
    tl.set(sec, { autoAlpha: 1 });
    if(instant){ tl.set(sec, { yPercent: 0, borderRadius: 0 }); lay(true); caption(true); tl.progress(1); return; }
    /* the services sink back as the section rises over them */
    tl.fromTo(sec, { yPercent: 100, borderRadius: phoneMQ.matches ? 28 : 36 }, { yPercent: 0, duration: D(1.15), ease: 'expo.inOut' }, 0)
      .to(sec, { borderRadius: 0, duration: D(.5), ease: 'power2.out' }, D(.85))
      .to(curSlide(), { yPercent: -14, scale: .92, autoAlpha: .3, duration: D(1.15), ease: 'expo.inOut' }, 0);
    /* cards deal into place */
    prevO = cs.map(function(){ return null; });
    lay(true);
    cs.forEach(function(c, i){
      var o = off(i), p = pose(o, k);
      var from = phoneMQ.matches
        ? { y: p.y + k.H * .7, rotationX: -70, scale: .7, autoAlpha: 0 }
        : { x: p.x + k.W * .55, rotationY: -75, scale: p.scale * .8, autoAlpha: 0 };
      tl.from(c, Object.assign(from, { duration: D(1.3), ease: 'expo.out', immediateRender: true }), D(.5) + (Math.abs(o) * .07 + (o > 0 ? .03 : 0)));
    });
    var top = sec.querySelector('.wk__top'), bar = sec.querySelector('.wk__bar');
    nameEl.textContent = cs[at].getAttribute('data-name'); typeEl.textContent = '{ ' + cs[at].getAttribute('data-type') + ' }';
    tl.fromTo([top, nameEl, typeEl, bar], { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: D(.9), ease: 'expo.out', stagger: .07 }, D(.8));
    tl.add(function(){ var f = cs[at]; if(f && document.activeElement && document.activeElement.closest('.dock')) f.focus({ preventScroll: true }); });
    try{ history.replaceState(null, '', '?s=work'); }catch(e){}
  }

  function closeWork(){
    if(!open) return;
    open = false; if(busy) busy.kill();
    if(track.scrollLeft !== keepLeft) track.scrollTo({ left: keepLeft, behavior: 'auto' });
    document.body.classList.remove('in-work');
    sec.setAttribute('aria-hidden', 'true'); track.removeAttribute('aria-hidden');
    var slide = curSlide();
    var tl = busy = gsap.timeline({ onComplete: function(){ busy = null; gsap.set(sec, { autoAlpha: 0 }); gsap.set(slide, { clearProps: 'transform,opacity,visibility' }); } });
    tl.to(sec, { yPercent: 100, borderRadius: phoneMQ.matches ? 28 : 36, duration: D(1), ease: 'expo.inOut' }, 0)
      .to(slide, { yPercent: 0, scale: 1, autoAlpha: 1, duration: D(1), ease: 'expo.inOut' }, 0);
    var v = activeVideo(); if(v && !reduce){ var p = v.play(); if(p && p.catch) p.catch(function(){}); }
    var nx = document.getElementById('next'); if(nx) nx.focus({ preventScroll: true });
    try{ var s = document.querySelector('.svc.on'); history.replaceState(null, '', '?s=' + (s ? s.getAttribute('data-svc') : '')); }catch(e){}
  }

  /* clicks: a side card comes to the front, the front card opens the live site */
  stage.addEventListener('click', function(e){
    var c = e.target.closest('.wk__c'); if(!c) return;
    if(!c.classList.contains('is-front')){ e.preventDefault(); at = +c.getAttribute('data-i'); lay(); caption(); }
  });
  document.getElementById('wkPrev').addEventListener('click', function(){ step(-1); });
  document.getElementById('wkNext').addEventListener('click', function(){ step(1); });
  document.getElementById('wkBack').addEventListener('click', closeWork);

  /* touch: on the last service, swipe up to come down here; inside, swipe
     along the cards to step, and swipe down on the first card to go back */
  var t0 = null;
  addEventListener('touchstart', function(e){ var t = e.touches[0]; t0 = { x: t.clientX, y: t.clientY }; }, { passive: true });
  addEventListener('touchend', function(e){
    if(!t0) return;
    var t = e.changedTouches[0], dx = t.clientX - t0.x, dy = t.clientY - t0.y; t0 = null;
    var vert = Math.abs(dy) > 50 && Math.abs(dy) > Math.abs(dx) * 1.3, hor = Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3;
    if(document.body.classList.contains('watching')) return;
    if(!open){
      var s = document.querySelector('.svc.on'), all = document.querySelectorAll('.track > .svc');
      if(vert && dy < 0 && s === all[all.length - 1]) openWork();
      return;
    }
    if(phoneMQ.matches){ if(vert){ if(dy > 0 && at === 0) closeWork(); else step(dy < 0 ? 1 : -1); } }
    else { if(hor) step(dx < 0 ? 1 : -1); else if(vert && dy > 0) closeWork(); }
  }, { passive: true });

  /* Chrome resets the snapped carousel to 0 while it sits scaled under the section; hold it in place */
  track.addEventListener('scroll', function(){ if(open && track.scrollLeft !== keepLeft) track.scrollLeft = keepLeft; }, { passive: true });
  addEventListener('resize', function(){ if(open) lay(true); });
  phoneMQ.addEventListener && phoneMQ.addEventListener('change', function(){ prevO = cs.map(function(){ return null; }); if(open) lay(true); });

  gsap.set(sec, { autoAlpha: 0, yPercent: 100 });
  window.__work = { open: openWork, close: closeWork, step: step, isOpen: function(){ return open; }, atStart: function(){ return at === 0; } };

  /* the dock's next arrow was disabled on the last service before this loaded */
  var nx = document.getElementById('next'), cards = document.querySelectorAll('.track > .svc');
  if(nx && cards[cards.length - 1].classList.contains('on')){ nx.disabled = false; nx.setAttribute('aria-label', 'See my web designs'); }

  if(window.__startWork){
    var last = cards[cards.length - 1];
    requestAnimationFrame(function(){ track.scrollTo({ left: last.offsetLeft, behavior: 'auto' }); openWork(true); });
  }
})();
