/* Shared motion (GSAP): the same vocabulary as the Bell Live landing page.
     - Section headings rise line by line out of a mask as they scroll in.
     - Display type answers the pointer: the letters under it lift and take
       the accent colour, then settle.
     - Primary buttons pull toward the pointer.
   The last two are for mouse pointers only. Under reduced motion nothing here
   runs, and without GSAP or SplitText the page keeps its plain reveals. */
(function(){
  var g = window.gsap;
  if(!g || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  var ST = window.ScrollTrigger, SP = window.SplitText;
  if(ST) g.registerPlugin(ST);
  if(SP) g.registerPlugin(SP);

  /* a heading this script reveals no longer takes the page's own fade */
  var css = document.createElement('style');
  css.textContent = '.sm-h.rv{opacity:1!important;animation:none!important}.ht-c{display:inline-block}';
  document.head.appendChild(css);

  function rgb(v, fallback){
    var m = /^#?([0-9a-f]{6})$/i.exec((v || '').trim());
    return m ? [parseInt(m[1].slice(0, 2), 16), parseInt(m[1].slice(2, 4), 16), parseInt(m[1].slice(4, 6), 16)] : fallback;
  }
  var rootStyle = getComputedStyle(document.documentElement);
  var FROM = rgb(rootStyle.getPropertyValue('--accent'), [100, 122, 255]);
  var TO = rgb(rootStyle.getPropertyValue('--accent-plate'), [140, 156, 255]);

  /* letters answer the pointer; `el` holds chars with the class "ht-c".
     Delegated, so chars made again by a re-split keep working. */
  function hoverType(el){
    if(!fine || !el || el.__ht) return;
    el.__ht = true;
    var last = null;
    el.addEventListener('pointerover', function(e){
      var c = e.target.closest && e.target.closest('.ht-c');
      if(!c || c === last || !el.contains(c)) return;
      last = c;
      var chars = [].slice.call(el.querySelectorAll('.ht-c')), i = chars.indexOf(c);
      for(var d = -2; d <= 2; d++){
        var t = chars[i + d]; if(!t) continue;
        var k = [1, .55, .25][Math.abs(d)], m = chars.length > 1 ? (i + d) / (chars.length - 1) : 0;
        var tint = 'rgb(' + FROM.map(function(v, n){ return Math.round(v + (TO[n] - v) * m); }).join(',') + ')';
        g.timeline({ delay: Math.abs(d) * .03 })
          .to(t, { y: (-.07 * k) + 'em', rotation: d * 2.5 * k, color: tint, duration: .16, ease: 'power2.out', overwrite: 'auto' })
          .to(t, { y: 0, rotation: 0, duration: .6, ease: 'elastic.out(1, 0.45)', clearProps: 'color' });
      }
    });
    el.addEventListener('pointerleave', function(){ last = null; });
  }

  /* a primary pill leans toward the pointer and lets go on leave */
  function magnetic(el){
    if(!fine || !el || el.__mag) return;
    el.__mag = true;
    var xTo = g.quickTo(el, 'x', { duration: .6, ease: 'power3' }), yTo = g.quickTo(el, 'y', { duration: .6, ease: 'power3' });
    var clamp = g.utils.clamp(-10, 10), rect = null;
    el.addEventListener('pointerenter', function(){ rect = el.getBoundingClientRect(); });
    el.addEventListener('pointermove', function(e){
      if(!rect) return;
      xTo(clamp((e.clientX - (rect.left + rect.width / 2)) * .25));
      yTo(clamp((e.clientY - (rect.top + rect.height / 2)) * .35));
    });
    el.addEventListener('pointerleave', function(){ rect = null; xTo(0); yTo(0); });
  }

  /* headings: line by line out of a mask, once, when they scroll into view */
  function heading(el){
    if(el.__sm || !SP || el.offsetParent === null) return;
    el.__sm = true;
    el.classList.add('sm-h');
    SP.create(el, {
      type: fine ? 'lines,chars' : 'lines', linesClass: 'sm-l', charsClass: 'ht-c', mask: 'lines', autoSplit: true, aria: 'auto',
      onSplit: function(self){
        /* The mask is the exact line box, and serif tails (g, j, p, q, y) and
           italic edges hang outside it. A wider clip-path shows them without
           moving anything. Set on the mask itself: SplitText picks its class. */
        (self.masks || []).forEach(function(m){ m.style.overflow = 'visible'; m.style.clipPath = 'inset(-.14em -.2em -.3em)'; });
        return g.from(self.lines, { yPercent: 135, duration: .9, ease: 'expo.out', stagger: .08,
          scrollTrigger: ST ? { trigger: el, start: 'top 88%', once: true } : undefined });
      }
    });
    hoverType(el);
  }

  function start(){
    [].forEach.call(document.querySelectorAll('.h2, .giant'), heading);
    /* the homepage splits its own slide headlines (assets/motion.js); they only need the pointer */
    [].forEach.call(document.querySelectorAll('.svc__q'), hoverType);
    [].forEach.call(document.querySelectorAll('.btn--sig'), magnetic);
  }
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(start); else start();
})();
