/* Homepage motion (GSAP). Each service card gets its own entrance when it
   becomes the active slide, and steps out when it leaves:
     plaith    : precision reveal, the promo opens out of a small rounded frame
     agents    : 3D swing-in from the side, then follows the pointer slightly
     bell      : the promo rises into place and settles, like a call connecting
     build     : the original look, the promo just plays
     resources : the agent deck deals out from a stack into the coverflow
   Copy, layout and the carousel logic stay in index.html; without GSAP or
   with reduced motion the CSS transitions there still run. */
(function(){
  if(!window.gsap || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var root = document.documentElement;
  root.classList.add('gs');
  if(window.SplitText) gsap.registerPlugin(SplitText);

  var slides = [].slice.call(document.querySelectorAll('.track > .svc'));
  var tls = new Map(), splits = new Map();
  var phone = function(){ return innerWidth <= 860; };

  function parts(s){
    return {
      v: s.querySelector('video'),
      amb: s.querySelector('.amb'),
      tag: s.querySelector('.svc__tag'),
      q: s.querySelector('.svc__q'),
      rest: [].slice.call(s.querySelectorAll('.svc__in > *:not(.svc__q)'))
    };
  }

  /* headline words rise out of a mask */
  function words(s){
    if(splits.has(s)) return splits.get(s);
    var q = s.querySelector('.svc__q'), w = null;
    /* touch screens get the plain rise: on iPhone the word masks could leave
       the headline hidden (and the letters only answer a mouse anyway) */
    if(q && window.SplitText && matchMedia('(hover: hover) and (pointer: fine)').matches){
      /* chars too, so the letters can answer the pointer (assets/smooth.js) */
      w = SplitText.create(q, { type: 'words,chars', mask: 'words', wordsClass: 'w', charsClass: 'ht-c', aria: 'auto' }).words;
    }
    splits.set(s, w);
    return w;
  }

  /* copy entrance shared by every card, so the media move is the difference */
  function copyIn(tl, s, at){
    var p = parts(s), w = words(s);
    if(w){ tl.fromTo(w, { yPercent: 115, rotation: 4 }, { yPercent: 0, rotation: 0, duration: 1.1, ease: 'expo.out', stagger: .045 }, at); tl.set(p.q, { autoAlpha: 1 }, at); }
    else if(p.q) tl.fromTo(p.q, { autoAlpha: 0, y: 24 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'expo.out' }, at);
    tl.fromTo(p.rest, { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: .9, ease: 'expo.out', stagger: .07 }, at + .12);
    if(p.tag) tl.fromTo(p.tag, { autoAlpha: 0, y: -12 }, { autoAlpha: 1, y: 0, duration: .8, ease: 'expo.out' }, at + .2);
  }

  function ambIn(tl, s){
    var a = s.querySelector('.amb'); if(!a) return;
    tl.fromTo(a, { opacity: 0, scale: 1.45 }, { opacity: phone() ? .5 : .38, scale: 1.2, duration: 1.8, ease: 'power2.out', clearProps: 'opacity,transform' }, 0);
  }

  /* 1. Plaith: the promo opens out of a small rounded frame, like a product reveal */
  function plaith(s){
    var p = parts(s), tl = gsap.timeline();
    ambIn(tl, s);
    if(p.v){
      tl.fromTo(p.v,
        { autoAlpha: 1, clipPath: 'inset(36% 31% 36% 31% round 28px)', scale: 1.18, transformOrigin: '50% 50%' },
        { clipPath: 'inset(0% 0% 0% 0% round 0px)', scale: 1, duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath,transform,opacity,visibility' }, 0);
    }
    copyIn(tl, s, .55);
    return tl;
  }

  /* 2. Agents: 3D swing-in, then a slight follow of the pointer */
  var tiltX, tiltY, tiltOn = false;
  function agents(s){
    var p = parts(s), tl = gsap.timeline();
    ambIn(tl, s);
    if(p.v){
      tl.fromTo(p.v,
        { autoAlpha: 0, rotationY: phone() ? 0 : -48, rotationX: phone() ? 22 : 6, x: phone() ? 0 : 140, y: phone() ? 40 : 0, scale: .86, transformPerspective: 1300, transformOrigin: phone() ? '50% 100%' : '100% 50%' },
        { autoAlpha: 1, rotationY: 0, rotationX: 0, x: 0, y: 0, scale: 1, duration: 1.6, ease: 'expo.out', clearProps: 'opacity,visibility' }, .05);
      tl.add(function(){ tiltOn = true; });
    }
    copyIn(tl, s, .4);
    return tl;
  }
  if(matchMedia('(pointer: fine)').matches){
    var av = document.querySelector('.svc[data-svc="agents"] video');
    if(av){
      tiltX = gsap.quickTo(av, 'rotationY', { duration: 1.2, ease: 'power3.out' });
      tiltY = gsap.quickTo(av, 'rotationX', { duration: 1.2, ease: 'power3.out' });
      addEventListener('pointermove', function(e){
        if(!tiltOn || document.body.classList.contains('watching') || phone()) return;
        tiltX((e.clientX / innerWidth - .5) * 9);
        tiltY(-(e.clientY / innerHeight - .5) * 6);
      }, { passive: true });
    }
  }

  /* 3. Bell: the promo rises into place and settles, like a call connecting */
  function bell(s){
    var p = parts(s), tl = gsap.timeline();
    ambIn(tl, s);
    if(p.v){
      tl.fromTo(p.v,
        { autoAlpha: 0, y: phone() ? 40 : 90, scale: .9, transformOrigin: '50% 100%' },
        { autoAlpha: 1, y: 0, scale: 1, duration: 1.4, ease: 'expo.out', clearProps: 'transform,opacity,visibility' }, .05);
    }
    copyIn(tl, s, .4);
    return tl;
  }

  /* 4. Build: the original look, the promo just plays; only the copy rises */
  function build(s){
    var p = parts(s), tl = gsap.timeline();
    ambIn(tl, s);
    if(p.v) tl.set(p.v, { autoAlpha: 1, scale: 1, clearProps: 'transform,opacity,visibility' }, 0);
    copyIn(tl, s, .1);
    return tl;
  }

  /* 5. Resources: the agent deck deals out from one stack into the coverflow */
  function resources(s){
    var tl = gsap.timeline(), cs = gsap.utils.toArray(s.querySelectorAll('.cf__c')), nav = s.querySelector('.cf__nav');
    if(window.__cfLay) window.__cfLay(true);
    if(cs.length){
      gsap.set(cs, { rotation: 0 }); /* a deal cut short must not leave the cards tilted */
      tl.from(cs, { xPercent: -50, rotationY: 0, rotation: function(i){ return (i - cs.length / 2) * 3; }, y: 120, scale: .62, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: { each: .08, from: 'center' }, immediateRender: true }, .05);
    }
    if(nav) tl.fromTo(nav, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: .8, ease: 'expo.out' }, .7);
    copyIn(tl, s, .3);
    return tl;
  }

  var FX = { plaith: plaith, agents: agents, bell: bell, build: build, resources: resources };

  function enter(s){
    var old = tls.get(s); if(old) old.kill();
    var fx = FX[s.getAttribute('data-svc')];
    if(fx) tls.set(s, fx(s));
    /* safety net: whatever happens to the timeline, the headline is visible
       once the entrance should have finished */
    clearTimeout(s.__net);
    s.__net = setTimeout(function(){
      if(!s.classList.contains('on')) return;
      var q = s.querySelector('.svc__q'); if(!q) return;
      var w = splits.get(s);
      if(parseFloat(getComputedStyle(q).opacity) < .9 || getComputedStyle(q).visibility === 'hidden'){ gsap.set(q, { autoAlpha: 1, y: 0 }); }
      if(w) gsap.set(w, { yPercent: 0, rotation: 0 });
    }, 2600);
  }
  function leave(s){
    var old = tls.get(s); if(old) old.kill();
    if(s.getAttribute('data-svc') === 'agents') tiltOn = false;
    var p = parts(s), out = [p.tag, p.q].concat(p.rest).filter(Boolean);
    var tl = gsap.timeline();
    tl.to(out, { autoAlpha: 0, y: -14, duration: .35, ease: 'power2.in', stagger: .02, overwrite: 'auto' }, 0);
    if(p.v) tl.to(p.v, { autoAlpha: 0, scale: .96, duration: .45, ease: 'power2.in', overwrite: 'auto' }, 0);
    tls.set(s, tl);
  }

  function hide(s){
    var p = parts(s);
    gsap.set([p.tag, p.q].concat(p.rest).filter(Boolean), { autoAlpha: 0 });
    if(p.v) gsap.set(p.v, { autoAlpha: 0 });
  }

  function init(){
    slides.forEach(function(s){
      var was = s.classList.contains('on');
      if(was) enter(s); else hide(s);
      new MutationObserver(function(){
        var on = s.classList.contains('on');
        if(on === was) return;
        was = on;
        on ? enter(s) : leave(s);
      }).observe(s, { attributes: true, attributeFilter: ['class'] });
    });
  }
  /* split the headlines once the serif is in, so word boxes measure right */
  slides.forEach(function(s){ var q = s.querySelector('.svc__q'); if(q) gsap.set(q, { autoAlpha: 0 }); });
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(init, init);
})();
