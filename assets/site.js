/* Main page script, moved out of index.html so browsers cache it.
   Loaded with defer, after GSAP, so window.gsap is ready when it runs. */
(function(){
  'use strict';
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function(s){ return document.querySelector(s); };

  /* ── theme toggle ── */
  var root = document.documentElement, tt = $('#themeToggle');
  var mq = window.matchMedia ? matchMedia('(prefers-color-scheme: dark)') : null;
  function label(){
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    tt.setAttribute('aria-label', 'Switch to ' + next + ' mode');
    tt.setAttribute('title', 'Switch to ' + next + ' mode');
  }
  label();
  tt.addEventListener('click', function(){
    var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try{ localStorage.setItem('er-theme', next); }catch(e){}
    label();
  });
  /* follow the OS while the visitor has not chosen for themselves */
  if(mq && mq.addEventListener){
    mq.addEventListener('change', function(ev){
      var saved = null;
      try{ saved = localStorage.getItem('er-theme'); }catch(e){}
      if(saved !== 'light' && saved !== 'dark'){
        root.setAttribute('data-theme', ev.matches ? 'dark' : 'light');
        label();
      }
    });
  }

  /* ══ Ad Library wall ══
     Decorative backdrop in the Meta Ad Library card layout. Every business,
     ad and Library ID is invented; nothing here depicts a real advertiser.
     Each column holds its cards twice so the drift loops without a seam. */
  (function adWall(){
    var host = $('#adLib');
    /* service pages have the ad gallery + calculator but no hero wall:
       run the gallery against a detached host and skip the tunnel */
    var noWall = !host;
    if(noWall){ if(!$('#reelStage')) return; host = document.createElement('div'); }
    var IC = {
      cut:'<circle cx="6" cy="6" r="3"/><path d="M8.12 8.12 12 12M20 4 8.12 15.88M14.8 14.8 20 20"/><circle cx="6" cy="18" r="3"/>',
      pulse:'<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
      tool:'<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
      cup:'<path d="M10 2v2M14 2v2M6 2v2"/><path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1"/>',
      home:'<path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 22V12h6v10"/>',
      sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
      car:'<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
      heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
      fb:'<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
      globe:'<circle cx="12" cy="12" r="10"/><path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
      dots:'<circle cx="5" cy="12" r="1.2"/><circle cx="12" cy="12" r="1.2"/><circle cx="19" cy="12" r="1.2"/>',
      x:'<path d="M18 6 6 18M6 6l12 12"/>',
      play:'<path d="M7 4v16l13-8z" fill="currentColor"/>',
      next:'<path d="m9 6 6 6-6 6"/>',
      like:'<path d="M7 10v12M15 5.88 14 10h5.83a2 2 0 0 1 1.92 2.56l-2.33 8A2 2 0 0 1 17.5 22H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2h2.76a2 2 0 0 0 1.79-1.11L12 2a3.13 3.13 0 0 1 3 3.88Z"/>',
      chat:'<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/>',
      share:'<path d="m15 14 5-5-5-5"/><path d="M4 20v-7a4 4 0 0 1 4-4h12"/>',
      ig:'<rect width="20" height="20" x="2" y="2" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>'
    };
    var svg = function(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">' + IC[k] + '</svg>'; };
    var ADS = [
      ['Northside Barber Co.', 'Walk-ins welcome until 8pm. Fresh fade, hot towel, no wait on weekdays.', 'Look sharp by Friday', 'northsidebarber.co', 'Book now', 'cut', '#E0A458', '#3A2412', 'Image'],
      ['Lumen Yoga Studio', 'First class free. Small groups, real teachers, and a studio that actually stays warm.', 'Your first class is on us', 'lumenyoga.studio', 'Sign up', 'sun', '#9CC8B4', '#14332A', 'Video'],
      ['Brightwell Plumbing', 'Leak at 2am? We pick up. Flat-rate pricing before we start any job.', 'Same-day repairs', 'brightwellplumbing.com', 'Call now', 'tool', '#6FA8FF', '#122347', 'Image'],
      ['Copper Kettle Bakery', 'Sourdough out of the oven at 7. Pre-order and skip the Saturday line.', 'Warm bread, no line', 'copperkettle.bakery', 'Order now', 'cup', '#F2B880', '#3B2414', 'Carousel'],
      ['Tidewater Homes', 'Thinking of selling this spring? Get a free valuation in 48 hours.', 'What is your home worth?', 'tidewaterhomes.com', 'Learn more', 'home', '#7FD1E3', '#11303A', 'Video'],
      ['Fernbrook Auto Care', 'Brakes, oil, inspection. Book online and watch the work on video.', 'Honest repairs, on camera', 'fernbrookauto.com', 'Get quote', 'car', '#B7C4D6', '#1B2433', 'Image'],
      ['Moxie Strength Club', '6 weeks, 3 sessions a week, one coach who knows your name.', '6 weeks to stronger', 'moxiestrength.club', 'Sign up', 'pulse', '#FF8A6B', '#3A1710', 'Video'],
      ['Willow Lane Flowers', 'Same-day delivery across the city. Order by noon, delivered by six.', 'Flowers by six tonight', 'willowlaneflowers.com', 'Shop now', 'heart', '#F4A6C0', '#3A1626', 'Carousel'],
      ['Summit Roofing', 'Storm damage? Free inspection and we handle the insurance paperwork.', 'Free roof inspection', 'summitroofing.co', 'Learn more', 'home', '#FFC86B', '#3A2A0E', 'Image'],
      ['Saltline Coffee', 'New winter blend is in. Buy two bags, the third ships free.', 'Meet the winter blend', 'saltline.coffee', 'Shop now', 'cup', '#D9A47A', '#2E1C12', 'Video'],
      ['Harbor Smile Dental', 'New patients: exam, cleaning and X-rays for one price. Evenings available.', 'New patient special', 'harborsmile.dental', 'Book now', 'heart', '#8FD3FF', '#10304A', 'Image'],
      ['Ironleaf Landscaping', 'Spring cleanups are booking fast. Get on the calendar before March.', 'Spring slots are filling', 'ironleaf.land', 'Get quote', 'sun', '#A5D97F', '#1E3314', 'Carousel'],
      ['Velvet Room Salon', 'Colour correction specialists. Book a free 15-minute consult.', 'Fix the colour, keep the hair', 'velvetroom.salon', 'Book now', 'cut', '#C9A5FF', '#261A3F', 'Video'],
      ['Bluecrest Mortgage', 'Self-employed? We read your accounts the way lenders do.', 'Approved, even self-employed', 'bluecrestmortgage.com', 'Learn more', 'home', '#7FA8FF', '#121F42', 'Image'],
      ['Little Orbit Daycare', 'Two spots open for January. Tour this week and meet the team.', 'Two spots left for January', 'littleorbit.care', 'Learn more', 'heart', '#FFD27F', '#3A2C10', 'Image'],
      ['Pinecrest Physio', 'Back pain that won\'t quit? Assessment and plan in your first visit.', 'Move without the ache', 'pinecrestphysio.com', 'Book now', 'pulse', '#7FE3C1', '#10332A', 'Video']
    ];
    /* Ad creative photos for these invented businesses (Higgsfield and Canva
       AI). A card whose slug is listed shows images/ads/<slug>.webp; any
       other keeps the colour-field placeholder. */
    var PHOTOS = ['bluecrest-mortgage', 'northside-barber-co', 'lumen-yoga-studio', 'little-orbit-daycare', 'saltline-coffee',
      'brightwell-plumbing', 'copper-kettle-bakery', 'tidewater-homes', 'fernbrook-auto-care', 'moxie-strength-club', 'willow-lane-flowers',
      'summit-roofing', 'harbor-smile-dental', 'ironleaf-landscaping', 'velvet-room-salon', 'pinecrest-physio'];
    var esc = function(v){ return String(v).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); };
    var seed = 7;
    var rnd = function(){ seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

    function card(a, mini){
      var ar = a[8] === 'Video' ? '4/5' : a[8] === 'Carousel' ? '1' : '1.91/1';
      var slug = a[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      var ph = PHOTOS.indexOf(slug) > -1;
      var likes = 40 + Math.floor(rnd() * 900), comments = 2 + Math.floor(rnd() * 60), shares = Math.floor(rnd() * 30);
      var media = svg(a[5]);
      if(a[8] === 'Video') media += '<span class="lc__play">' + svg('play') + '</span><span class="lc__dur">0:' + String(12 + Math.floor(rnd() * 40)) + '</span>';
      if(a[8] === 'Carousel') media += '<span class="lc__next">' + svg('next') + '</span><span class="lc__dots"><i></i><i></i><i></i><i></i></span>';
      return '<div class="lc' + (ph ? ' lc--ph' : '') + '" style="--a:' + a[6] + ';--b:' + a[7] + ';--ar:' + ar + (ph ? ";--ph:url('/images/ads/" + slug + ".webp')" : '') + '">' +
        '<div class="lc__h"><span class="lc__av">' + esc(a[0].charAt(0)) + '</span>' +
          '<span class="lc__id"><b>' + esc(a[0]) + '</b><small>Sponsored &middot; ' + svg('globe') + '</small></span>' +
          '<span class="lc__more">' + svg('dots') + svg('x') + '</span></div>' +
        '<p class="lc__body">' + (function(t, cap){ return t.length > cap + 4 ? esc(t.slice(0, t.lastIndexOf(' ', cap))) + '&hellip; <i>See more</i>' : esc(t); })(a[1], mini ? 40 : 86) + '</p>' +
        '<div class="lc__cr">' + media + '</div>' +
        '<div class="lc__cta"><span><small>' + esc(a[3]) + '</small><b>' + esc(a[2]) + '</b></span><em>' + esc(a[4]) + '</em></div>' +
        '<div class="lc__rx"><span><span class="lc__ic"><i class="lk">' + svg('like') + '</i><i class="lv">' + svg('heart') + '</i></span>' + likes + '</span>' +
          '<span>' + comments + ' comments &middot; ' + shares + ' shares</span></div>' +
        '<div class="lc__act"><span>' + svg('like') + 'Like</span><span>' + svg('chat') + 'Comment</span><span>' + svg('share') + 'Share</span></div>' +
      '</div>';
    }

    /* ── Hero tunnel: still cards around the hero copy, Ozon style ──
       Cards sit on an ellipse round the centre, each turned to face inward.
       Every card is pushed outward until its on-screen box clears the hero
       copy (eyebrow, headline, audit tool, buttons) with a margin, so nothing
       ever sits on or in front of the copy. Cards that end up off screen are
       hidden. They only move on scroll: each flies outward toward the viewer
       at its own depth, which moves it away from the centre, never into it. */
    var cards = [], wallVis = true, reduceWall = matchMedia('(prefers-reduced-motion: reduce)').matches;
    var tun = document.createElement('div');
    tun.className = 'tun';
    host.innerHTML = '';
    host.appendChild(tun);
    host.classList.add('lib--ring');
    if(host.parentNode) host.parentNode.classList.add('holo--ring');

    function heroBox(){
      var sel = ['.plate__meta', '#audHead', '#aud', '#plateCta'], box = null;
      sel.forEach(function(q){
        var el = document.querySelector(q);
        if(!el || el.hidden) return;
        var r = el.getBoundingClientRect();
        if(!r.width) return;
        box = box ? { l:Math.min(box.l, r.left), t:Math.min(box.t, r.top), r:Math.max(box.r, r.right), b:Math.max(box.b, r.bottom) } : { l:r.left, t:r.top, r:r.right, b:r.bottom };
      });
      return box;
    }
    function hit1(r, b, pad){ return r.left < b.r + pad && r.right > b.l - pad && r.top < b.b + pad && r.bottom > b.t - pad; }
    /* the copy block, plus the scroll cue as its own small zone */
    function hits(r, b, pad){
      if(hit1(r, b, pad)) return true;
      var cue = document.querySelector('.plate > .cue'), q = cue && cue.getBoundingClientRect();
      return !!(q && q.width && hit1(r, { l:q.left, t:q.top, r:q.right, b:q.bottom }, 12));
    }
    function setT(c, k, p){
      var z = c.z + p * c.depth * 420, lift = p * c.depth * 60;
      c.el.style.transform = 'translate3d(' + (c.x * k).toFixed(1) + 'px,' + (c.y * k - lift).toFixed(1) + 'px,' + z.toFixed(1) + 'px) rotateY(' + c.ry.toFixed(1) + 'deg) rotateX(' + c.rx.toFixed(1) + 'deg) rotateZ(' + c.rz.toFixed(1) + 'deg) translate(-50%,-50%)';
    }
    /* Ozon-style tunnel of plain ad photos. Two rings at different depths
       around the copy, each photo angled toward the centre. A photo is pushed
       outward until it clears the copy and the photos already placed, and is
       kept only if at least 60% of it shows below the header. */
    var PH = ['northside-barber-co','lumen-yoga-studio','brightwell-plumbing','copper-kettle-bakery','tidewater-homes','fernbrook-auto-care','moxie-strength-club','willow-lane-flowers','summit-roofing','saltline-coffee','harbor-smile-dental','ironleaf-landscaping','velvet-room-salon','bluecrest-mortgage','little-orbit-daycare','pinecrest-physio'];
    var SHAPES = ['4/5', '1', '3/4', '5/4', '4/5', '1'];
    function layTunnel(){
      if(noWall) return;
      /* the copy is hidden while an audit runs; lay out again when it returns */
      var pl = host.closest ? host.closest('.plate') : null;
      if(pl && pl.classList.contains('is-audit')) return;
      var vw = innerWidth, vh = host.clientHeight || innerHeight, phone = vw < 700;
      var b = heroBox(), hr = host.getBoundingClientRect();
      var cx = b ? (b.l + b.r) / 2 - hr.left : hr.width / 2, cy = b ? (b.t + b.b) / 2 - hr.top : hr.height / 2;
      host.style.setProperty('--ox', cx + 'px');
      host.style.setProperty('--oy', cy + 'px');
      tun.innerHTML = '';
      cards = [];
      var hd = document.querySelector('header'), top = Math.max(hr.top, hd ? hd.getBoundingClientRect().bottom : 0);
      var frame = { l:hr.left, t:top, r:hr.right, b:Math.min(hr.bottom, innerHeight) };
      var placed = [];
      function visFrac(r){
        var w = Math.max(0, Math.min(r.right, frame.r) - Math.max(r.left, frame.l)), h = Math.max(0, Math.min(r.bottom, frame.b) - Math.max(r.top, frame.t));
        return (w * h) / Math.max(1, (r.right - r.left) * (r.bottom - r.top));
      }
      function clear(r){
        if(b && hits(r, b, 30)) return false;
        for(var j = 0; j < placed.length; j++) if(hit1(r, placed[j], phone ? 2 : 12)) return false;
        return true;
      }
      /* Phones: the copy spans the full width and nearly the full screen, so
         no ring position can clear it. The hero grows a band under the
         buttons (CSS) and the photos fill it as a small tunnel: big angled
         photos at both edges, smaller ones further back in the middle, all
         turned toward the band's centre. */
      if(phone && b){
        /* Phones: a flat two-row marquee of ad photos in the band under the
           buttons. Same size, no perspective, so nothing warps or crops. */
        var bandT = b.b - hr.top + 28;
        var mq = document.createElement('div');
        mq.className = 'mq';
        mq.style.top = bandT + 'px';
        var half = Math.ceil(PH.length / 2);
        [PH.slice(0, half), PH.slice(half)].forEach(function(list, ri){
          var row = document.createElement('div');
          row.className = 'mq__row' + (ri ? ' mq__row--rev' : '');
          var html = '';
          for(var rep = 0; rep < 2; rep++) list.forEach(function(name, j){
            var i = ri * half + j;
            html += '<div class="tim" data-i="' + i + '"' + (rep ? ' aria-hidden="true"' : '') + '><img src="/images/ads/' + name + '.webp" alt="" loading="' + (j < 3 ? 'eager' : 'lazy') + '" decoding="async"></div>';
          });
          row.innerHTML = html;
          mq.appendChild(row);
        });
        tun.appendChild(mq);
        tun.style.transform = '';
        return;
      }
      var base = Math.round(Math.max(170, Math.min(270, vw * .16)));
      /* near ring first (big, at the screen edges), then a farther ring offset by half a step */
      var rings = phone
        ? [{ n:8, z:0, s:1, off:0 }, { n:8, z:-500, s:.85, off:.5 }]
        : [{ n:10, z:0, s:1, off:0 }, { n:10, z:-650, s:.85, off:.5 }];
      var ix = 0;
      rings.forEach(function(ring){
        for(var k = 0; k < ring.n && ix < PH.length * 2; k++){
          var th = (k + ring.off) / ring.n * Math.PI * 2 + Math.PI / ring.n, sx = Math.cos(th), sy = Math.sin(th);
          var adI = ix % PH.length, shape = SHAPES[ix % SHAPES.length];
          var el = document.createElement('div');
          el.className = 'tim';
          el.setAttribute('data-i', String(adI));
          el.style.setProperty('--w', Math.round(base * ring.s) + 'px');
          el.style.setProperty('--ar', shape);
          el.innerHTML = '<img src="/images/ads/' + PH[adI] + '.webp" alt="" loading="eager" decoding="async">';
          tun.appendChild(el);
          var c = { el:el, x:sx * vw * .2, y:sy * vh * .18, z:ring.z, ry:-sx * 48, rx:sy * 40, rz:sx * sy * 14 + Math.sin(k * 1.7) * 5, depth:1 };
          var kk = 1, guard = 0, r;
          setT(c, kk, 0); r = el.getBoundingClientRect();
          while(!clear(r) && guard++ < 140){ kk += .04; setT(c, kk, 0); r = el.getBoundingClientRect(); }
          c.k = kk;
          if(!clear(r) || visFrac(r) < .6 || r.top < frame.t){ el.remove(); continue; }
          placed.push({ l:r.left, t:r.top, r:r.right, b:r.bottom });
          cards.push(c);
          ix++;
        }
      });
      paint();
    }
    function paint(){
      if(innerWidth < 700){ tun.style.transform = ''; return; }
      var h = host.parentNode ? host.parentNode.getBoundingClientRect().height : innerHeight;
      var p = reduceWall ? 0 : Math.max(0, Math.min(1, scrollY / Math.max(1, h)));
      /* scroll scales the whole tunnel evenly about the copy's centre, so
         photos move straight outward and gaps between them only grow */
      tun.style.transform = 'scale3d(' + (1 + p * .9).toFixed(4) + ',' + (1 + p * .9).toFixed(4) + ',1)';
    }
    document.addEventListener('audit:reset', function(){ setTimeout(layTunnel, 80); });
    /* fonts and the hero intro change the copy's size, so lay out once they settle */
    layTunnel();
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ setTimeout(layTunnel, 50); });
    addEventListener('load', function(){ setTimeout(layTunnel, 1700); });
    var rt = 0, lastW = innerWidth;
    addEventListener('resize', function(){ clearTimeout(rt); rt = setTimeout(function(){ if(Math.abs(innerWidth - lastW) > 8 || scrollY < 40){ lastW = innerWidth; if(scrollY < 40) layTunnel(); } }, 200); }, { passive:true });
    var ticking = false;
    addEventListener('scroll', function(){
      if(ticking || !wallVis) return; ticking = true;
      requestAnimationFrame(function(){ ticking = false; paint(); });
    }, { passive:true });
    var tweens = [];

    /* ── shared ad viewer: the full preview over a dark backdrop. It lives
       in <body> because the stacked section cards are transformed, which
       would trap a fixed element inside them. ── */
    var vBox = $('#reelBox'), vIn = $('#reelBoxIn'), vLast = null;
    if(vBox){
      document.body.appendChild(vBox);
      vBox.addEventListener('click', function(e){ if(e.target === vBox || e.target.closest('.reel__x')) closeAd(); });
      document.addEventListener('keydown', function(e){ if(e.key === 'Escape' && !vBox.hidden) closeAd(); });
    }
    function showAd(i){
      if(!vBox) return;
      vLast = document.activeElement;
      vIn.innerHTML = card(ADS[i]);
      vBox.hidden = false;
      vBox.querySelector('.reel__x').focus();
      if(typeof track === 'function') track('Ad opened', { ad: ADS[i][0] });
    }
    function closeAd(){ vBox.hidden = true; if(vLast && vLast.focus) vLast.focus({ preventScroll:true }); }
    host.addEventListener('click', function(e){ var el = e.target.closest('.lc, .tim'); if(el && el.hasAttribute('data-i')) showAd(+el.getAttribute('data-i')); });
    /* ── Ads we make: the same previews on a slow, tilted 3D ring ── */
    (function reel(){
      var stage = $('#reelStage'), ring = $('#reelRing'), box = $('#reelBox'), boxIn = $('#reelBoxIn');
      if(!stage || !ring) return;
      var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
      /* Fixed slots around the calculator, Ozon style: a column or two of
         cards on each side, tilted toward the centre, floating gently. Slots
         are sized from the measured card and calculator so nothing overlaps;
         every few seconds one slot fades to another ad so all of them show. */
      var items = [], next = 0, mini = function(i){ return card(ADS[i], true).replace('class="lc', 'class="lc lc--mini'); };
      function lay(){
        var w = stage.clientWidth, h = stage.clientHeight, phone = innerWidth <= 900;
        var calc = $('#calc'), half = calc && !phone ? calc.getBoundingClientRect().width / 2 : 0;
        var cw = phone ? Math.min(150, Math.round((w - 40) / 2)) : Math.round(Math.max(140, Math.min(176, w / 8)));
        var gap = phone ? 20 : 26;
        if(!phone) stage.style.minHeight = '';
        seed = 11;
        /* measure one card at this width */
        ring.innerHTML = mini(0);
        ring.firstChild.style.setProperty('--w', cw + 'px');
        var H = ring.firstChild.offsetHeight;
        var slots = [];
        if(phone){
          /* two rows of two: grow the stage to fit them */
          stage.style.minHeight = Math.ceil(2 * H + gap + 36) + 'px';
          h = stage.clientHeight;
          var px = cw / 2 + gap / 2 + 4, py = H / 2 + gap / 2 + 4;
          slots = [[-px,-py,8,-2],[px,-py,-8,2],[-px,py,8,1.5],[px,py,-8,-1.5]];
        } else {
          var ix = half + gap + cw / 2 + 10, ox = ix + cw + gap;
          var iy = Math.max(0, Math.min(H / 2 + gap / 2, h / 2 - H / 2 - 8));
          var st = Math.max(0, Math.min(H * .14, h / 2 - iy - H / 2 - 14));
          slots = [[-ix,-iy-st,18,-3],[-ix,iy-st,18,2],[ix,-iy+st,-18,3],[ix,iy+st,-18,-2]];
          if(ox + cw * .2 < w / 2) slots.push([-ox,-iy+st,28,2],[-ox,iy+st,28,-3],[ox,-iy-st,-28,-2],[ox,iy-st,-28,3]);
        }
        ring.innerHTML = slots.map(function(sl, k){ return mini(k % ADS.length); }).join('');
        next = slots.length % ADS.length;
        items = [].map.call(ring.children, function(el, k){
          el.style.setProperty('--w', cw + 'px');
          el.setAttribute('data-i', k % ADS.length);
          var sl = slots[k];
          return { el:el, x:sl[0], y:sl[1], ry:sl[2], rz:sl[3], z:Math.abs(sl[2]) > 20 ? 40 : 0, ph:k * 1.7 };
        });
        place(0);
      }
      function place(t){
        for(var i = 0; i < items.length; i++){
          var c = items[i], bob = Math.sin(t / 2600 + c.ph) * 6;
          c.el.style.transform = 'translate3d(' + c.x.toFixed(1) + 'px,' + (c.y + bob).toFixed(1) + 'px,' + c.z + 'px) rotateY(' + c.ry + 'deg) rotateZ(' + c.rz + 'deg) translate(-50%,-50%)';
        }
      }
      /* fade one slot to the next ad in the deck */
      function swap(){
        if(!items.length) return;
        var c = items[Math.floor(Math.random() * items.length)];
        if(c.el.matches(':hover')) return;
        c.el.style.opacity = '0';
        setTimeout(function(){
          /* never show an ad that is already on screen */
          var shown = items.map(function(x){ return +x.el.getAttribute('data-i'); });
          var i = next, guard = 0;
          while(shown.indexOf(i) > -1 && guard++ < ADS.length) i = (i + 1) % ADS.length;
          next = (i + 1) % ADS.length;
          var tmp = document.createElement('div'); tmp.innerHTML = mini(i);
          var el = tmp.firstChild;
          el.style.setProperty('--w', c.el.style.getPropertyValue('--w'));
          el.setAttribute('data-i', i);
          el.style.transform = c.el.style.transform;
          el.style.opacity = '0';
          ring.replaceChild(el, c.el); c.el = el;
          requestAnimationFrame(function(){ el.style.opacity = '1'; });
        }, 460);
      }
      lay();
      var lw = innerWidth;
      addEventListener('resize', function(){ if(Math.abs(innerWidth - lw) > 40){ lw = innerWidth; lay(); } }, { passive:true });

      /* tap an ad: open the full preview in the shared viewer */
      ring.addEventListener('click', function(e){ var el = e.target.closest('.lc'); if(el) showAd(+el.getAttribute('data-i')); });

      if(reduce) return;
      var raf = 0, t0 = performance.now(), held = 0, pausedAt = 0, on = false, hover = false;
      var lastSwap = 0;
      function tick(now){ var t = now - t0 - held; place(t); if(t - lastSwap > 3200){ lastSwap = t; swap(); } raf = requestAnimationFrame(tick); }
      function run(go){
        if(go === on) return; on = go;
        if(go){ held += pausedAt ? performance.now() - pausedAt : 0; raf = requestAnimationFrame(tick); }
        else { pausedAt = performance.now(); cancelAnimationFrame(raf); }
      }
      var vis = false;
      function sync(){ run(vis && !hover && !document.hidden && box.hidden); }
      if('IntersectionObserver' in window) new IntersectionObserver(function(es){ vis = es[0].isIntersecting; sync(); }).observe(stage);
      else { vis = true; sync(); }
      ring.addEventListener('pointerenter', function(){ hover = true; sync(); });
      ring.addEventListener('pointerleave', function(){ hover = false; sync(); });
      document.addEventListener('visibilitychange', sync);
      new MutationObserver(sync).observe(box, { attributes:true, attributeFilter:['hidden'] });
    })();


    /* pause the drift while the hero is off screen */
    if('IntersectionObserver' in window){
      new IntersectionObserver(function(es){
        host.style.setProperty('--play', es[0].isIntersecting ? 'running' : 'paused');
        wallVis = es[0].isIntersecting;
        tweens.forEach(function(t){ if(wallVis) t.resume(); else t.pause(); });
      }).observe(host);
    }
  })();

  /* ── nav ── */
  var nav = $('#nav'), burger = $('#burger'), sheet = $('#sheet');
  /* The nav only takes on a surface once it has left the hero — over the
     hero it reads as light ink straight on the black. */
  var plateEl = $('#plate');
  function scrolled(){
    var past = plateEl ? plateEl.offsetHeight - 72 : 20;
    nav.classList.toggle('stuck', scrollY > past);
  }
  scrolled(); addEventListener('scroll', scrolled, {passive:true});

  function shut(){
    nav.classList.remove('open'); sheet.classList.remove('open');
    document.body.classList.remove('lock');
    burger.setAttribute('aria-expanded','false');
  }
  burger.addEventListener('click', function(){
    var o = sheet.classList.toggle('open');
    nav.classList.toggle('open', o);
    document.body.classList.toggle('lock', o);
    burger.setAttribute('aria-expanded', String(o));
  });
  sheet.addEventListener('click', function(e){ if(e.target.closest('a')) shut(); });
  addEventListener('keydown', function(e){ if(e.key === 'Escape') shut(); });

  /* ── clock ── */
  var clock = $('#clock');
  if(clock){
    (function(){
      function tick(){
        var d = new Date(), h = d.getHours(), m = String(d.getMinutes()).padStart(2,'0');
        var ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12;
        clock.textContent = h + ':' + m + ' ' + ap;
      }
      tick(); setInterval(tick, 20000);
    })();
  }

  /* ── reveal fallback ──
     Only used when GSAP never arrives. With GSAP present, initReveals()
     owns the reveals instead (see below) and this never runs. */
  function revealFallback(){
    /* The fallback's CSS `rise` animation also starts at opacity 0, so it can
       strand content the same way a stalled tween can. The watchdog belongs on
       this path too, not only the GSAP one. */
    revealWatchdog();
    var rvs = document.querySelectorAll('.rv');
    if('IntersectionObserver' in window && !RM){
      var io = new IntersectionObserver(function(es){
        es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); io.unobserve(e.target); } });
      }, {threshold:.1, rootMargin:'0px 0px -6% 0px'});
      rvs.forEach(function(el){ io.observe(el); });
    }
  }

  /* Everything the reveal system may hide. Shared by the tweens and by the
     watchdog below, so the two can never drift apart. */
  var REVEAL_SEL = '.sec__ttl, .sec__num, .sec__note, .cap, .rail__s, .prin__c, .subhead, ' +
                   '.eng__scroll, .give__c, .dl, .cta__lede, .form, .eng__note, .rv, .clip > span';

  /* ── reveal watchdog ──────────────────────────────────────────────
     A .from() tween holds its target hidden until it completes, which makes
     page content depend on GSAP's ticker actually running. If that ticker is
     throttled (background tab, heavily loaded device) the body would never
     appear. This net runs on plain IntersectionObserver + setTimeout — no
     GSAP involvement — and force-clears the hidden state if an element has
     been on screen and is still invisible. When animation runs normally the
     element is already visible by the time this fires and it does nothing. */
  var watchdogStarted = false;
  function revealWatchdog(){
    if(watchdogStarted) return;
    watchdogStarted = true;
    function sweep(){
      document.querySelectorAll(REVEAL_SEL).forEach(function(el){
        if(el.closest('.mast__menu')) return;   /* that menu is hidden on purpose */
        var r = el.getBoundingClientRect();
        if(r.bottom < 0 || r.top > innerHeight) return;   /* off screen, leave it */
        var cs = getComputedStyle(el);
        /* 0.5 not 0.05: a stalled CSS animation can park an element at a
           partial opacity that still reads as invisible on the page. */
        if(cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.5){
          /* Cancel the animation first. A filling CSS animation outranks
             inline styles in the cascade, so setting opacity alone is
             silently ignored on the no-GSAP fallback path. */
          el.style.animation = 'none';
          el.style.visibility = 'visible';
          el.style.opacity = '1';
          el.style.transform = 'none';
        }
      });
    }
    /* Runs on a fixed interval rather than a scroll-debounce: the ticker can
       die *after* the liveness probe passed, and a debounce can be starved by
       a stream of scroll events, which is exactly when content gets stranded.
       A plain interval can't be starved. It costs one cheap pass per 1.5s and
       retires after 90s, by which point anything real has long since shown. */
    sweep();
    var ticks = 0;
    var iv = setInterval(function(){
      sweep();
      if(++ticks > 60) clearInterval(iv);
    }, 1500);
  }

  /* Wrap each <br>-delimited line of a heading in its own mask, so the
     heading can rise line by line instead of fading as one block.
     Child nodes are moved, not re-serialised, so <em> survives intact. */
  function splitLines(el){
    if(!el || el.getAttribute('data-split')) return [];
    var groups = [[]];
    Array.prototype.slice.call(el.childNodes).forEach(function(n){
      if(n.nodeType === 1 && n.tagName === 'BR'){ groups.push([]); return; }
      groups[groups.length - 1].push(n);
    });
    if(groups.length === 1 && !groups[0].length) return [];
    el.textContent = '';
    var inners = [];
    groups.forEach(function(group){
      var clip = document.createElement('span');
      clip.className = 'clip';
      var inner = document.createElement('span');
      group.forEach(function(n){ inner.appendChild(n); });
      clip.appendChild(inner);
      el.appendChild(clip);
      inners.push(inner);
    });
    el.setAttribute('data-split', '1');
    return inners;
  }

  /* ══ GSAP — hero choreography ══
     Runs only once the deferred CDN scripts land. Every element it touches
     is already visible in CSS, so if GSAP never loads the hero just renders
     static instead of staying blank. */
  /* ══ GSAP — section transitions ══
     Each section arrives as a sequence rather than a fade: an instrument
     line draws across it, the marker slides in, the heading rises line by
     line behind its mask, then the body and rows stagger up. */
  function initReveals(g){
    if(!window.ScrollTrigger){ revealFallback(); return; }
    var STACKED = document.documentElement.classList.contains('stack');
    revealWatchdog();

    document.querySelectorAll('.sec, .cta').forEach(function(sec){
      var head  = sec.querySelector('.sec__head') || sec.querySelector('.wrap') || sec;
      var num   = sec.querySelector('.sec__num, .tag');
      var ttl   = sec.querySelector('.sec__ttl, .h2');
      var note  = sec.querySelector('.sec__note');
      var lines = splitLines(ttl);

      var scan = document.createElement('span');
      scan.className = 'sec__scan';
      scan.setAttribute('aria-hidden', 'true');
      sec.insertBefore(scan, sec.firstChild);

      /* Same contract as the hero: these tweens hold their targets hidden
         until they finish, so once a section starts revealing it must land
         within a few seconds or we snap it to the end state. A stalled
         ticker can't be allowed to leave a whole section invisible. */
      var tl = g.timeline({
        defaults:{ ease:'expo.out' },
        /* not once:true: a once-trigger already past its start when created
           kills itself mid-refresh, and ScrollTrigger then throws on a
           reload partway down the page, taking every later tween with it */
        /* cards slide up from below, so start the entrance as the card's
           top edge enters; a later start shows an empty card first */
        scrollTrigger:{ trigger:sec, start:'top bottom-=40', toggleActions:'play none none none' },
        onStart:function(){
          var self = this;
          setTimeout(function(){ if(self.progress() < 1) self.progress(1); }, 3000);
        }
      });

      /* card entrance: quick and front-loaded, ~.8s for the head */
      tl.fromTo(scan, { scaleX:0, opacity:1 }, { scaleX:1, duration:.7, ease:'power3.inOut' })
        .to(scan, { opacity:.35, duration:.4 }, '-=.15');

      /* Stacked cards slide up over the last one; that slide is the
         entrance. Hiding the content and animating it back in on top of it
         read as a glitch (half-drawn cards mid-slide), so with the stack on
         only the hairline scan plays. */
      if(STACKED) return;
      if(num)   tl.from(num,   { autoAlpha:0, x:-14, duration:.5 }, '-=.6');
      if(lines.length) tl.from(lines, { yPercent:112, duration:.75, stagger:.06 }, '-=.45');
      else if(ttl)     tl.from(ttl,   { autoAlpha:0, y:24, duration:.65 }, '-=.45');
      if(note)  tl.from(note,  { autoAlpha:0, y:20, duration:.6 }, '-=.55');

      /* rows/cards inside this section, minus anything the head already owns */
      var items = Array.prototype.slice.call(
        sec.querySelectorAll('.work__card, .cap, .rail__s, .prin__c, .subhead, .eng__scroll, .give__c, .dl, .cta__lede, .form, .eng__note')
      ).filter(function(el){ return !head.contains(el); });

      if(items.length){
        tl.from(items, { autoAlpha:0, y:30, duration:.6, stagger:.045 }, '-=.45');
      }

      /* No per-element scroll drift here any more: the card stack is the
         depth now, and drift would keep moving content inside a pinned card. */
    });

    /* Anything still tagged .rv that no section timeline picked up. Split
       headings are excluded: their lines are already animated, and hiding
       the heading as well would double-hide it. */
    var left = Array.prototype.slice.call(document.querySelectorAll('.rv')).filter(function(el){
      if(el.getAttribute('data-split') || el.querySelector('.clip')) return false;
      if(STACKED && el.closest('.card:not(.plate)')) return false;
      return !g.getTweensOf(el).length;
    });
    left.forEach(function(el){
      var t = g.from(el, {
        autoAlpha:0, y:22, duration:.7, ease:'expo.out',
        scrollTrigger:{ trigger:el, start:'top 88%', toggleActions:'play none none none' },
        onStart:function(){ setTimeout(function(){ if(t.progress() < 1) t.progress(1); }, 3000); }
      });
    });
  }

  /* Gate every reveal behind proof that GSAP's ticker actually advances.
     These animations work by hiding content first and revealing it as they
     play, so if the ticker is throttled or stalled they would hide the page
     and never bring it back. Confirming liveness first removes that whole
     failure class instead of trying to recover from it afterwards. */
  function heroMotion(){
    if(!window.gsap || RM){ if(RM) return; revealFallback(); return; }
    var g = window.gsap;
    if(window.ScrollTrigger) g.registerPlugin(window.ScrollTrigger);

    var ticked = false;
    function probe(){ ticked = true; }
    g.ticker.add(probe);
    setTimeout(function(){
      g.ticker.remove(probe);
      if(ticked) buildMotion(g);
      else revealFallback();   /* no ticker: nothing was hidden, leave it be */
    }, 260);
  }

  /* ── scrolling ──
     Native scroll, no smoothing layer: the page tracks the wheel 1:1. (Lenis
     used to sit here with lerp .085, which is what made scrolling trail the
     input.) In-page jumps use the browser's own smooth scroll, measured in
     plain flow so sticky cards can't skew the target. */
  function flowTop(el){
    var root = document.documentElement, on = root.classList.contains('stack');
    if(on) root.classList.add('stack-measure');
    var y = el.getBoundingClientRect().top + scrollY;
    if(on) root.classList.remove('stack-measure');
    return y;
  }
  /* Cards carry their own top padding, so they land flush at the top.
     Anything else clears the fixed nav. */
  function goTo(el, instant){
    var isCard = el.id === 'top' || el.classList.contains('card') || el.parentNode === document.querySelector('main');
    var navEl = document.getElementById('nav');
    var off = isCard ? 0 : (navEl ? navEl.offsetHeight : 80) + 16;
    window.scrollTo({ top:Math.max(0, flowTop(el) - off), behavior:(RM || instant) ? 'auto' : 'smooth' });
  }
  document.querySelectorAll('a[href^="#"]').forEach(function(a){
    a.addEventListener('click', function(e){
      var id = a.getAttribute('href');
      if(!id || id === '#') return;
      var t;
      try{ t = document.querySelector(id); }catch(x){ return; }
      if(!t) return;
      e.preventDefault();
      goTo(t);
    });
  });

  /* ── card stack ──
     Every top-level section becomes a sticky card (see CARD STACK in the CSS).
     As the next card rises from the viewport bottom to the top, the one under
     it scales back and darkens, scrubbed 1:1 with scroll. */
  function cardStack(g){
    var ST = window.ScrollTrigger, root = document.documentElement;
    if(!ST || RM) return;
    var cards = Array.prototype.slice.call(document.querySelectorAll('main > .plate, main > .sec, main > .cta'));
    if(cards.length < 2) return;

    cards.forEach(function(c, i){
      c.classList.add('card');
      if(i === cards.length - 1) c.classList.add('card--last');
      var dim = document.createElement('i');
      dim.className = 'card__dim';
      dim.setAttribute('aria-hidden', 'true');
      c.appendChild(dim);
    });

    function measure(){
      cards.forEach(function(c){ c.style.setProperty('--card-h', c.offsetHeight + 'px'); });
    }
    measure();
    root.classList.add('stack');

    /* Triggers are measured with sticky and scale switched off, so every
       start/end is a flow position no matter where the page is scrolled. */
    ST.addEventListener('refreshInit', function(){
      root.classList.add('stack-measure');
      requestAnimationFrame(function(){ root.classList.remove('stack-measure'); });
    });
    ST.addEventListener('refresh', function(){ root.classList.remove('stack-measure'); });

    /* Height changes (audit panel, interactive demo, fonts) move the stick
       point, then the triggers. */
    var rt;
    if('ResizeObserver' in window){
      /* only a real height change re-measures: a refresh briefly drops
         every card out of sticky, which shows as a jump if it runs often */
      var ro = new ResizeObserver(function(){
        var moved = cards.some(function(c){ return c.offsetHeight + 'px' !== c.style.getPropertyValue('--card-h'); });
        if(!moved) return;
        measure();
        clearTimeout(rt);
        rt = setTimeout(function(){ ST.refresh(); }, 180);
      });
      cards.forEach(function(c){ ro.observe(c); });
    }
    addEventListener('resize', measure);

    cards.forEach(function(c, i){
      var next = cards[i + 1];
      if(!next) return;
      g.timeline({
        scrollTrigger:{
          trigger:next, start:'top bottom', end:'top top', scrub:true,
          /* while it scales, let the browser scale the drawn card instead
             of repainting it every frame; dropped once it settles */
          onToggle:function(self){ c.style.willChange = self.isActive ? 'transform' : ''; },
          onLeave:function(){ c.classList.add('card--gone'); },
          onEnterBack:function(){ c.classList.remove('card--gone'); }
        }
      })
      .fromTo(c, { scale:1 }, { scale:.94, ease:'none' }, 0)
      .fromTo(c.querySelector('.card__dim'), { opacity:0 }, { opacity:.55, ease:'none' }, 0);
    });
  }

  function buildMotion(g){
    cardStack(g);

    var intro = g.timeline({ defaults:{ ease:'expo.out' } })
      .from('#h1 .clip > span', { yPercent:115, duration:1.15 })
      .from('.nav__side > *',   { y:-14, autoAlpha:0, duration:.7, stagger:.06 }, '-=.95')
      .from('#adLib',           { autoAlpha:0, scale:1.04, duration:1.6 }, '-=.9')
      .from('.holo__bloom',     { autoAlpha:0, scale:.82, duration:1.6 }, '<')
      .from('.plate__role',     { y:26, autoAlpha:0, duration:1 }, '-=1.2')
      .from('.plate__status',   { y:18, autoAlpha:0, duration:.9 }, '-=.82')
      .from('#audHead > *, #aud > *', { y:18, autoAlpha:0, duration:.8, stagger:.07 }, '-=.7')
      .from('#plateCta > *',    { autoAlpha:0, y:16, duration:.75, stagger:.08 }, '<-.4')
      .from('.cue',             { autoAlpha:0, duration:.7 }, '-=.55');

    /* loaded partway down (reload, back button, anchor): the hero intro
       would play off-screen while the nav stutters in; land it finished */
    if(scrollY > innerHeight * .5) intro.progress(1);

    initReveals(g);

    /* Failsafe. A .from() tween holds its target hidden until it finishes, so
       a stalled timeline (backgrounded tab, throttled rAF, interrupted load)
       would strand the hero copy invisible. Snap to the end state if the
       intro hasn't landed on its own — content must never depend on motion. */
    setTimeout(function(){ if(intro.progress() < 1) intro.progress(1); }, 4000);
    document.addEventListener('visibilitychange', function(){
      if(!document.hidden && intro.progress() < 1) intro.progress(1);
    });

    if(!window.ScrollTrigger) return;

    /* The hero copy no longer fades out on scroll: the hero is a card that
       recedes under the next one, and the audit report lives in it. */

    /* Hero depth. Each layer leaves at its own rate: the grid and bloom lag
       like a far wall, the rings sit mid-distance, the workflow cards come
       forward. Only yPercent is scrubbed here, because the intro owns scale,
       rotate and opacity on these same elements and a scrubbed tween would
       capture their mid-intro values. */
    /* scrub:true, not a number: a numeric scrub eases toward the scroll
       position and reads as lag */
    var HERO = { trigger:'#plate', start:'top top', end:'bottom top', scrub:true };
    g.to('.holo__bloom', { yPercent:34, ease:'none', scrollTrigger:HERO });

    /* Pointer depth on the hero, desktop only. quickTo keeps one tween per
       axis alive and retargets it, so fast mouse movement glides instead of
       stacking new tweens. x/y only: scroll owns yPercent on these. */
    var plate = $('#plate');
    if(plate && matchMedia('(pointer: fine)').matches){
      var layers = [
        ['#adLib', -10]
      ].map(function(l){
        var el = document.querySelector(l[0]);
        return el && { d:l[1],
          x:g.quickTo(el, 'x', { duration:1.1, ease:'power3.out' }),
          y:g.quickTo(el, 'y', { duration:1.1, ease:'power3.out' }) };
      }).filter(Boolean);
      plate.addEventListener('pointermove', function(e){
        var r = plate.getBoundingClientRect();
        var nx = (e.clientX - r.left) / r.width - .5, ny = (e.clientY - r.top) / r.height - .5;
        layers.forEach(function(l){ l.x(nx * l.d); l.y(ny * l.d); });
      });
      plate.addEventListener('pointerleave', function(){
        layers.forEach(function(l){ l.x(0); l.y(0); });
      });
    }

    /* Images drift inside their frames, the frame itself stays put */
    document.querySelectorAll('.work__media > img').forEach(function(img){
      img.classList.add('px');
      /* data-py overrides the travel when the top of an image must stay in frame */
      var r = (img.getAttribute('data-py') || '-6%,6%').split(',');
      g.fromTo(img, { '--py':r[0] }, {
        '--py':r[1], ease:'none',
        scrollTrigger:{ trigger:img.parentNode, start:'top bottom', end:'bottom top', scrub:true }
      });
    });

    /* footer wordmark rises out of the footer's own clip */
    g.fromTo('.foot__w', { yPercent:55 }, {
      yPercent:0, ease:'none',
      scrollTrigger:{ trigger:'.foot', start:'top bottom', end:'bottom bottom', scrub:true }
    });

    /* Loaded with a #hash: re-land once fonts and images have settled the
       layout (not on reload, where the browser restores the old position). */
    var nav0 = performance.getEntriesByType && performance.getEntriesByType('navigation')[0];
    if(location.hash && !(nav0 && nav0.type === 'reload')){
      var hashEl = null;
      try{ hashEl = document.querySelector(location.hash); }catch(x){}
      var moved = false;
      ['wheel','touchstart','keydown'].forEach(function(t){
        addEventListener(t, function(){ moved = true; }, { once:true, passive:true });
      });
      if(hashEl) window.ScrollTrigger.addEventListener('refresh', function land(){
        window.ScrollTrigger.removeEventListener('refresh', land);
        if(!moved) goTo(hashEl, true);
      });
    }

    /* Web fonts and the pipeline canvas both shift layout after load, which
       would leave every trigger measured against stale positions. */
    if(document.fonts && document.fonts.ready){
      document.fonts.ready.then(function(){ window.ScrollTrigger.refresh(); });
    }
    addEventListener('load', function(){ window.ScrollTrigger.refresh(); });
  }
  if(window.gsap) heroMotion();
  else addEventListener('load', heroMotion);

  /* ── floating call to action ──
     Plain IntersectionObserver, no GSAP, so it works even if the CDN
     scripts never load. Shown once the hero is gone, hidden while the
     contact section is on screen. */
  /* ══ Before you book: a real chat ══
     The FAQ <details> list stays in the HTML for search engines and no-JS
     visitors. With JS it becomes a conversation: questions wait as
     quick-reply pills at the bottom; tapping one sends it as your message,
     shows a typing indicator, then Elijah's answer, and the pill leaves. */
  (function faqChat(){
    var box = document.querySelector('.faq--chat');
    if(!box) return;
    var items = [].map.call(box.querySelectorAll('details'), function(d){
      var q = d.querySelector('summary'), a = d.querySelector('.faq__a');
      return { q:(q.textContent || '').trim(), a:a ? a.innerHTML : '' };
    });
    if(!items.length) return;
    [].forEach.call(box.querySelectorAll('details'), function(d){ d.remove(); });
    box.classList.add('is-live');
    var log = document.createElement('div'); log.className = 'chat__log'; log.setAttribute('aria-live', 'polite');
    var chips = document.createElement('div'); chips.className = 'chat__chips'; chips.setAttribute('aria-label', 'Questions you can ask');
    box.appendChild(log); box.appendChild(chips);
    var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function bubble(cls, html){
      var m = document.createElement('div'); m.className = 'msg ' + cls; m.innerHTML = html;
      log.appendChild(m);
      log.scrollTo({ top:log.scrollHeight, behavior: reduce ? 'auto' : 'smooth' });
      return m;
    }
    bubble('msg--el', '<span class="msg__who">Elijah</span>Hi, I&#x27;m Elijah. Tap a question below and I&#x27;ll answer it.');
    items.forEach(function(it, i){
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'chat__chip'; b.textContent = it.q;
      b.addEventListener('click', function(){
        if(box.classList.contains('is-typing')) return;
        b.remove();
        bubble('msg--me', it.q.replace(/[&<>]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;' }[c]; }));
        box.classList.add('is-typing');
        var t = bubble('msg--el msg--typing', '<i></i><i></i><i></i>');
        setTimeout(function(){
          t.remove(); box.classList.remove('is-typing');
          bubble('msg--el', '<span class="msg__who">Elijah</span>' + it.a);
          if(!chips.children.length) chips.innerHTML = '<a class="chat__chip chat__chip--go" href="#contact" data-need="Paid social ads">Grow my revenue</a>';
          if(typeof track === 'function') track('FAQ asked', { q:it.q });
        }, reduce ? 0 : 750);
      });
      chips.appendChild(b);
    });
  })();

  (function dock(){
    var d = $('#dock'), hero = $('#plate'), contact = $('#contact');
    if(!d || !hero || !contact || !('IntersectionObserver' in window)) return;

    /* Copy follows the visitor: before an audit it leads with the free call
       and offers the score second; after one it pitches fixing what the
       score found. Every booking goes to the contact form. */
    var CAL = '#contact';
    var sEl = $('#dockS > span'), alt = $('#dockAlt'), goA = $('#dockGo'), goT = $('#dockGoT');
    var base = { s:sEl.innerHTML, alt:alt.textContent, go:goT.textContent };
    function asLink(a, href, ext){
      a.setAttribute('href', href);
      if(ext){ a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); a.removeAttribute('rel'); }
    }
    /* while an audit runs, the dock carries its progress, so visitors can
       browse the rest of the page and still see it working */
    document.addEventListener('audit:start', function(e){
      var nm = (e.detail && e.detail.name) || 'your page';
      d.classList.add('is-run'); d.style.setProperty('--p', '0');
      sEl.textContent = '';
      var b = document.createElement('b'); b.textContent = 'Auditing ' + nm;
      var sm = document.createElement('small'); sm.id = 'dockNote'; sm.textContent = 'Starting \u00b7 0%';
      sEl.appendChild(b); sEl.appendChild(sm);
      alt.textContent = 'Grow my revenue'; asLink(alt, CAL, false); alt.removeAttribute('data-audit');
      goT.textContent = 'View progress'; asLink(goA, '#audR', false); goA.removeAttribute('data-need');
    });
    document.addEventListener('audit:progress', function(e){
      var x = e.detail || {}, sm = $('#dockNote');
      if(!d.classList.contains('is-run') || !sm) return;
      sm.textContent = (x.note || 'Working') + ' \u00b7 ' + x.pct + '%';
      d.style.setProperty('--p', String(Math.min(1, (x.pct || 0) / 100)));
    });
    document.addEventListener('audit:done', function(e){
      d.classList.remove('is-run');
      var x = e.detail || {};
      sEl.innerHTML = '<b>Your ads scored ' + x.score + '/100</b><small>' + (x.score >= 80 ? 'Ready to scale' : 'Room to fix') + '</small>';
      alt.textContent = x.lead ? 'Email me the report' : 'See how it works';
      asLink(alt, x.lead ? '#audLead' : '#how', false); alt.removeAttribute('data-audit');
      goT.textContent = x.score >= 80 ? 'Scale it with me' : 'Fix it with me';
      asLink(goA, CAL, false); goA.setAttribute('data-need', 'Paid social ads');
    });
    document.addEventListener('audit:reset', function(){
      d.classList.remove('is-run');
      sEl.innerHTML = base.s; alt.textContent = base.alt; asLink(alt, '#plate', false); alt.setAttribute('data-audit', '');
      goT.textContent = base.go; asLink(goA, CAL, false); goA.removeAttribute('data-need');
    });
    /* "Free ads score" scrolls to the hero; put the cursor in the input on arrival */
    d.addEventListener('click', function(e){
      if(!e.target.closest || !e.target.closest('a[data-audit]')) return;
      track('Dock audit click');
      setTimeout(function(){ var i = $('#audIn'); if(i) i.focus({ preventScroll:true }); }, 900);
    });
    var pastHero = false, atContact = false;
    function sync(){
      var on = pastHero && !atContact;
      document.dispatchEvent(new CustomEvent('hero:past', { detail:pastHero }));
      d.classList.toggle('is-on', on);
      d.setAttribute('aria-hidden', String(!on));
      d.querySelectorAll('a').forEach(function(a){ a.tabIndex = on ? 0 : -1; });
    }
    /* Watch a 1px marker at the hero's flow bottom, not the hero itself: as
       a sticky card the hero stays in the viewport (covered) all the way
       down. Past the hero = that marker has risen above the 70% line. */
    var mark = document.createElement('div');
    mark.setAttribute('aria-hidden', 'true');
    mark.style.cssText = 'position:absolute;width:1px;height:1px;pointer-events:none';
    hero.parentNode.insertBefore(mark, hero.nextSibling);
    /* A position check on scroll, not an IntersectionObserver: the marker
       is 1px, so a jump that skips straight over the 70% line (reload,
       anchor, restored scroll) never fired the observer and the dock
       stayed hidden. */
    var queued = false;
    function checkHero(){
      queued = false;
      var past = mark.getBoundingClientRect().top < innerHeight * .7;
      if(past !== pastHero){ pastHero = past; sync(); }
    }
    function queue(){ if(!queued){ queued = true; requestAnimationFrame(checkHero); } }
    addEventListener('scroll', queue, { passive:true });
    addEventListener('resize', queue);
    checkHero();
    new IntersectionObserver(function(es){
      atContact = es[0].isIntersecting; sync();
    }, { threshold:0.08 }).observe(contact);
  })();

  /* ── scroll spy ── */
  var links = {};
  document.querySelectorAll('.nav__l').forEach(function(a){
    var h = a.getAttribute('href');
    if(h && h[0] === '#') links[h.slice(1)] = a;
  });
  if('IntersectionObserver' in window){
    var SPY = ['projects','capabilities','how','faq','contact'];
    /* cards split out of a nav section light up their parent link */
    var PARENT = { faq:'how' };
    function setCurrent(id){
      id = PARENT[id] || id;
      Object.keys(links).forEach(function(k){ links[k].removeAttribute('aria-current'); });
      if(id && links[id]) links[id].setAttribute('aria-current','true');
    }
    var sio = new IntersectionObserver(function(es){
      es.forEach(function(e){
        var a = links[PARENT[e.target.id] || e.target.id];
        if(!a) return;
        if(e.isIntersecting) setCurrent(e.target.id);
        /* Scrolling back up, a section drops out below the band. A sticky
           card above it never left the band, so it never re-enters: hand
           the highlight back to the previous section explicitly. */
        else if(a.hasAttribute('aria-current') && e.boundingClientRect.top > 0){
          setCurrent(SPY[SPY.indexOf(e.target.id) - 1]);
        }
      });
    }, {rootMargin:'-45% 0px -50% 0px'});
    SPY.forEach(function(id){
      var s = document.getElementById(id); if(s) sio.observe(s);
    });
  }

  /* ══ USE CASES — pipeline walkthroughs ══
     A scripted walkthrough, not a live model call. Stages reveal in sequence
     with the structured output each one would return, which is the thing
     worth showing: the shape of the contract between stages. Deliberately
     no fabricated latency or token counts - inventing performance numbers
     would be claiming something that was never measured. */
  (function pipelines(){
    var casesEl = $('#demoCases'), ta = $('#demoInput'), runBtn = $('#demoRun');
    var stepsEl = $('#demoSteps'), noteEl = $('#demoNote');
    var tabsEl = $('#demoTabs'), emptyEl = $('#demoEmpty');
    var flowEl = $('#demoFlow'), labEl = $('#demoLab');
    if(!casesEl || !ta || !runBtn || !stepsEl) return;

    var CASES = [
      {
        id:'cold-outreach',
        name:'Cold outreach',
        blurb:'Finds one real reason to write, drafts it, checks it.',
        inputLabel:'Prospect notes',
        placeholder:'Paste notes on a prospect…',
        sample:"Owner of a family bakery in Lancaster. Opened a second location on King Street in September and has posted twice about hiring counter staff. Website still lists one address and has no online ordering.",
        stages:[
          {id:'signal', label:'Find the signal', out:{
            signal_type:'company_news', evidence:'Opened a second location in September.',
            why_it_matters:'The site still shows one address, so people near the new shop cannot find it.',
            confidence:0.86}},
          {id:'write', label:'Write three variants', out:{
            variants:3, structures:['direct','curious','pattern break'],
            longest:'61 words', one_cta_each:true}},
          {id:'gate', label:'Quality gate', out:{
            selected:'curious', sounds_human:true, confidence:0.81,
            reason:'Reads like someone local noticed, not a template.'}},
          {id:'send', label:'Ready to send', out:{
            reply:"Hi Maria, congrats on the King Street shop. I noticed your site still only lists the first address, so anyone searching near the new one won't see you. I mocked up how the site could show both locations. Want me to send it over?"}}
        ]
      },
      {
        id:'ad-brief',
        name:'Ad creative',
        blurb:'Turns an offer into an ad, then checks it before launch.',
        inputLabel:'Business brief',
        placeholder:'Describe the business and the offer…',
        sample:"Mobile dog grooming in Lancaster County. We come to your driveway, one dog at a time, no cages. Booked out on weekends, want more weekday clients. Budget around $20 a day.",
        stages:[
          {id:'offer', label:'Read the offer', out:{
            offer:'Mobile dog grooming at your door',
            audience:'Dog owners within 20 miles who work weekdays',
            goal:'More weekday bookings', daily_budget:'$20'}},
          {id:'angle', label:'Pick the angle', out:{
            angle:'calm_dog', hook:'No cages, no car ride, no stressed dog.', format:'short_video',
            why:'Weekday owners are at work, so the van coming to them is the whole point.'}},
          {id:'adcopy', label:'Write the ad', out:{
            headline:'Grooming that comes to your driveway',
            primary_text:'One dog at a time, in our van, right outside your door. Weekday spots open this month.',
            call_to_action:'book_now'}},
          {id:'check', label:'Pre-flight check', out:{
            policy_flags:[], claims_need_proof:false, owner_approval:true,
            note:'Held for the owner to approve before it runs.'}}
        ]
      },
      {
        id:'lead-qualify',
        name:'Lead qualification',
        blurb:'Reads an enquiry, scores the fit, picks the next move.',
        inputLabel:'Inbound enquiry',
        placeholder:'Paste an inbound enquiry…',
        sample:"Hi, I own two hair salons in Lancaster. We spend about $800 a month boosting posts and can't tell if it brings anyone in. I'd like proper ads running before the holidays. I make the decisions here.",
        stages:[
          {id:'read', label:'Read the enquiry', out:{
            business:'Two hair salons in Lancaster',
            need:'Ads that bring bookings, not boosted posts.',
            timeline:'Before the holidays', budget_signal:'Already spends $800 a month'}},
          {id:'score', label:'Score the fit', out:{
            score:86, tier:'hot',
            missing:'How bookings come in today, online or by phone.',
            rationale:'Already spending, has a deadline, and is the decision maker.'}},
          {id:'next', label:'Pick next action', out:{
            action:'book_call',
            question_to_ask:'How many new clients a month would make the ads worth it to you?',
            priority:'now'}}
        ]
      },
      {
        id:'site-audit',
        name:'Website audit',
        blurb:'Reads a homepage, ranks the fixes, rewrites the hero.',
        inputLabel:'Homepage copy',
        placeholder:'Paste homepage copy…',
        sample:"WELCOME TO KEYSTONE ROOFING\nFamily owned since 1998\nWe provide quality roofing solutions for residential and commercial clients.\nServices | About | Gallery | Contact\nCall us today!",
        stages:[
          {id:'audit', label:'Audit the page', out:{
            headline_says:'Welcome', offer_is_clear:false, phone_in_hero:false,
            trust_signals:['Family owned since 1998'], main_action:null}},
          {id:'rank', label:'Rank the fixes', out:{
            first:'Say what you do and where, in the headline.',
            second:'Put the phone number and a booking button in the hero.',
            third:'Show reviews before the services list.'}},
          {id:'hero', label:'Draft the new hero', out:{
            reply:"Roof repairs and replacements across Lancaster County.\nFamily owned since 1998. Free inspections, booked within the week.\nCall (717) 555-0134 or book online."}}
        ]
      }
    ];

    var nodesEl = $('#demoNodes'), wiresEl = $('#demoWires'), cursorEl = $('#demoCursor');
    var frameEl = $('#demoFrame'), countEl = $('#demoCount');

    /* lucide glyphs, one per kind of stage */
    var ICONS = {
      phone:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"/>',
      inbox:'<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
      mail:'<rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/>',
      file:'<path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z"/><path d="M14 2v4a2 2 0 0 0 2 2h4"/><path d="M16 13H8M16 17H8M10 9H8"/>',
      spark:'<path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z"/>',
      clock:'<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
      shield:'<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
      voice:'<path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 18.298z"/><path d="M16 9a5 5 0 0 1 0 6"/><path d="M19.364 18.364a9 9 0 0 0 0-12.728"/>',
      tag:'<path d="M12.586 2.586A2 2 0 0 0 11.172 2H4a2 2 0 0 0-2 2v7.172a2 2 0 0 0 .586 1.414l8.704 8.704a2.426 2.426 0 0 0 3.42 0l6.58-6.58a2.426 2.426 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5" fill="currentColor"/>',
      braces:'<path d="M8 3H7a2 2 0 0 0-2 2v5a2 2 0 0 1-2 2 2 2 0 0 1 2 2v5c0 1.1.9 2 2 2h1"/><path d="M16 21h1a2 2 0 0 0 2-2v-5c0-1.1.9-2 2-2a2 2 0 0 1-2-2V5a2 2 0 0 0-2-2h-1"/>',
      branch:'<path d="M6 3v12"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
      reply:'<path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/>',
      gauge:'<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
      user:'<path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
      send:'<path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/>',
      globe:'<circle cx="12" cy="12" r="10"/><path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20"/><path d="M2 12h20"/>',
      megaphone:'<path d="m3 11 18-5v12L3 14v-3z"/><path d="M11.6 16.8a3 3 0 1 1-5.8-1.6"/>'
    };
    var TRIGGER_ICON = {'cold-outreach':'user','ad-brief':'megaphone','lead-qualify':'mail','site-audit':'globe'};
    var STAGE_ICON = {
      signal:'spark', write:'reply', gate:'shield', send:'send',
      offer:'tag', angle:'spark', adcopy:'reply', check:'shield',
      read:'spark', score:'gauge', next:'branch',
      audit:'braces', rank:'gauge', hero:'reply'
    };
    function svg(name){
      return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + (ICONS[name] || ICONS.spark) + '</svg>';
    }

    var active = CASES[0], running = false, runId = 0;

    function esc(v){
      return String(v).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
    }

    /* Samples run from two lines to eight, so grow the field to its content. */
    function fit(){
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight + 2, 300) + 'px';
    }
    ta.addEventListener('input', fit);

    CASES.forEach(function(c){
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'demo__case';
      b.setAttribute('aria-pressed', String(c === active));
      b.innerHTML = '<i class="demo__case-ico" aria-hidden="true">' + svg(TRIGGER_ICON[c.id]) + '</i><b></b><span></span>';
      b.querySelector('b').textContent = c.name;
      b.querySelector('span').textContent = c.blurb;
      b.addEventListener('click', function(){ takeOver(); select(c); run(); });
      c.el = b;
      casesEl.appendChild(b);
    });

    function select(c, typed){
      if(running){
        /* a pick mid-run cancels it rather than being ignored */
        runId++; running = false; runBtn.disabled = false;
        cursorEl.classList.remove('is-on');
      }
      active = c;
      CASES.forEach(function(x){ x.el.setAttribute('aria-pressed', String(x === c)); });
      labEl.textContent = c.inputLabel;
      ta.placeholder = c.placeholder;
      ta.value = c.sample;
      fit();
      /* on autoplay the next input types itself in, like someone pasting it */
      if(typed && !RM){
        var t0 = performance.now(), ms = 700;
        (function tick(now){
          var n = Math.min(c.sample.length, Math.ceil(c.sample.length * (now - t0) / ms));
          if(active !== c) return;
          ta.value = c.sample.slice(0, n);
          if(n < c.sample.length) requestAnimationFrame(tick);
        })(t0);
      }
      buildCanvas(c);
      reset();
    }

    function nodeHtml(kind, name, out, icon, cls){
      return '<div class="demo__node' + (cls ? ' ' + cls : '') + '" data-state="idle">' +
               '<i class="node__h"></i><i class="node__h"></i><i class="node__h"></i><i class="node__h"></i>' +
               (cls ? '' : '<span class="node__port node__port--in"></span>') +
               '<div class="node__top"><span class="node__ico">' + svg(icon) + '</span>' +
               '<span class="node__k">' + esc(kind) + '</span></div>' +
               '<span class="node__name">' + esc(name) + '</span>' +
               '<span class="node__out">' + esc(out) + '</span>' +
               '<span class="node__port node__port--out"></span>' +
             '</div>';
    }

    function buildCanvas(c){
      frameEl.textContent = c.name;
      countEl.textContent = (c.stages.length + 1) + ' nodes';
      nodesEl.innerHTML = nodeHtml('Trigger', c.inputLabel, 'raw text', TRIGGER_ICON[c.id], 'is-trigger') +
        c.stages.map(function(s, i){
          var n = Object.keys(s.out).length;
          return nodeHtml('Stage ' + String(i+1).padStart(2,'0'), s.label,
                          n + (n === 1 ? ' field' : ' fields'), STAGE_ICON[s.id]);
        }).join('');
      drawWires();
    }

    /* Wires are measured, not hard-coded: port centres relative to the
       canvas, joined with a bezier that leaves each port along its axis. */
    function drawWires(){
      var box = flowEl.getBoundingClientRect();
      var nodes = nodesEl.children;
      var down = getComputedStyle(nodesEl).flexDirection === 'column';
      function centre(el){
        var r = el.getBoundingClientRect();
        return { x: r.left + r.width/2 - box.left, y: r.top + r.height/2 - box.top };
      }
      var d = [];
      for(var i = 0; i < nodes.length - 1; i++){
        var a = centre(nodes[i].querySelector('.node__port--out'));
        var b = centre(nodes[i+1].querySelector('.node__port--in'));
        var k = down ? Math.max(14, (b.y - a.y) * .5) : Math.max(14, (b.x - a.x) * .5);
        d.push(down
          ? 'M' + a.x + ' ' + a.y + ' C' + a.x + ' ' + (a.y + k) + ' ' + b.x + ' ' + (b.y - k) + ' ' + b.x + ' ' + b.y
          : 'M' + a.x + ' ' + a.y + ' C' + (a.x + k) + ' ' + a.y + ' ' + (b.x - k) + ' ' + b.y + ' ' + b.x + ' ' + b.y);
      }
      var prev = Array.prototype.map.call(wiresEl.querySelectorAll('path'), function(p){ return p.getAttribute('class') || ''; });
      var keep = prev.length === d.length;
      /* each wire carries two packets: a quick one while its stage runs and
         a slow one once it is done, so a finished pipeline still reads as live */
      wiresEl.innerHTML = d.map(function(p, i){
        return '<path d="' + p + '"' + (keep && prev[i] ? ' class="' + prev[i] + '"' : '') + '/>';
      }).join('') + '<g class="demo__pkts">' + d.map(function(p, i){
        var st = keep && prev[i] ? prev[i] : '';
        return '<g class="demo__pkt' + (st ? ' ' + st : '') + '">' +
          '<circle class="pkt pkt--live" r="4"><animateMotion dur=".85s" repeatCount="indefinite" path="' + p + '"/></circle>' +
          '<circle class="pkt pkt--live pkt--tail" r="2.5"><animateMotion dur=".85s" begin=".12s" repeatCount="indefinite" path="' + p + '"/></circle>' +
          '<circle class="pkt pkt--idle" r="3"><animateMotion dur="2.6s" begin="' + (i * .35).toFixed(2) + 's" repeatCount="indefinite" path="' + p + '"/></circle>' +
        '</g>';
      }).join('') + '</g>';
    }
    if('ResizeObserver' in window) new ResizeObserver(drawWires).observe(flowEl);
    if(document.fonts && document.fonts.ready) document.fonts.ready.then(drawWires);

    function setNode(i, state){ if(nodesEl.children[i]) nodesEl.children[i].setAttribute('data-state', state); }
    function setWire(i, cls){
      var p = wiresEl.querySelectorAll('path')[i], k = wiresEl.querySelectorAll('.demo__pkt')[i];
      if(p) p.setAttribute('class', cls);
      if(k) k.setAttribute('class', 'demo__pkt ' + cls);
    }
    function moveCursor(i){
      var n = nodesEl.children[i];
      if(!n) return;
      var box = flowEl.getBoundingClientRect(), r = n.getBoundingClientRect();
      cursorEl.style.transform = 'translate(' + (r.right - box.left - 22) + 'px,' + (r.bottom - box.top - 14) + 'px)';
      cursorEl.classList.add('is-on');
    }

    function reset(){
      Array.prototype.forEach.call(nodesEl.children, function(n){ n.setAttribute('data-state','idle'); });
      Array.prototype.forEach.call(wiresEl.querySelectorAll('path'), function(p){ p.removeAttribute('class'); });
      Array.prototype.forEach.call(wiresEl.querySelectorAll('.demo__pkt'), function(k){ k.setAttribute('class', 'demo__pkt'); });
      cursorEl.classList.remove('is-on');
      stepsEl.innerHTML = '';
      if(tabsEl) tabsEl.innerHTML = '';
      if(emptyEl) emptyEl.hidden = false;
      active.stages.forEach(function(s, i){
        if(tabsEl){
          var t = document.createElement('button');
          t.type = 'button'; t.className = 'demo__tab'; t.disabled = true;
          t.setAttribute('role', 'tab'); t.setAttribute('aria-selected', 'false');
          t.setAttribute('aria-label', 'Stage ' + String(i+1).padStart(2,'0') + ': ' + s.label);
          t.title = s.label;
          t.textContent = String(i+1).padStart(2,'0');
          t.addEventListener('click', function(){ show(i); });
          tabsEl.appendChild(t);
        }
        var li = document.createElement('li');
        li.className = 'demo__step';
        li.setAttribute('data-state','idle');
        li.innerHTML =
          '<div class="demo__head">' +
            '<span class="demo__dot"></span>' +
            '<span class="demo__n">' + String(i+1).padStart(2,'0') + '</span>' +
            '<span class="demo__name"></span>' +
          '</div>';
        li.querySelector('.demo__name').textContent = s.label;
        stepsEl.appendChild(li);
      });
    }

    function valueHtml(key, v){
      if(v === null || v === undefined || v === '') return '<dd class="is-null">not stated</dd>';
      if(typeof v === 'boolean'){
        return '<dd><span class="demo__pill ' + (v ? 'is-on' : 'is-off') + '">' +
               (v ? 'yes' : 'no') + '</span></dd>';
      }
      if(typeof v === 'number' && /conf|score/.test(key)){
        var pct = v <= 1 ? Math.round(v * 100) : Math.round(v);
        return '<dd><span class="demo__conf"><i style="--w:' + pct + '%"></i><b>' + pct + '%</b></span></dd>';
      }
      if(Array.isArray(v)){
        if(!v.length) return '<dd class="is-null">none</dd>';
        return '<dd>' + v.map(function(x){
          return '<span class="demo__pill">' + esc(x) + '</span>';
        }).join(' ') + '</dd>';
      }
      if(typeof v === 'string' && /^[a-z][a-z0-9_]{0,28}$/.test(v)){
        return '<dd><span class="demo__pill">' + esc(v.replace(/_/g,' ')) + '</span></dd>';
      }
      return '<dd>' + esc(v) + '</dd>';
    }

    function render(li, out){
      var prose = out.reply || out.say;
      var body = document.createElement('div');
      body.className = 'demo__body';
      var skel = li.querySelector('.demo__skel');
      if(skel) skel.remove();
      if(prose){
        body.innerHTML = '<span class="demo__reply"></span>';
        typeInto(body.firstChild, prose, 1400);
      } else {
        body.innerHTML = '<dl class="demo__fields">' + Object.keys(out).map(function(k, n){
          return '<div class="demo__f" style="--i:' + n + '"><dt>' + esc(k.replace(/_/g,' ')) + '</dt>' +
                 valueHtml(k, out[k]) + '</div>';
        }).join('') + '</dl>';
      }
      li.appendChild(body);
    }

    /* drafted messages write themselves out instead of appearing whole */
    function typeInto(el, text, ms){
      if(RM){ el.textContent = text; return; }
      var t0 = performance.now();
      el.classList.add('is-typing');
      (function tick(now){
        var n = Math.min(text.length, Math.ceil(text.length * (now - t0) / ms));
        el.textContent = text.slice(0, n);
        if(n < text.length) requestAnimationFrame(tick); else el.classList.remove('is-typing');
      })(t0);
    }

    /* One output panel: the stage being viewed fills it, the others wait.
       Picked from the stage buttons or by clicking a finished node. */
    function show(i){
      Array.prototype.forEach.call(stepsEl.children, function(li, k){ li.classList.toggle('is-shown', k === i); });
      if(tabsEl) Array.prototype.forEach.call(tabsEl.children, function(t, k){ t.setAttribute('aria-selected', String(k === i)); });
      Array.prototype.forEach.call(nodesEl.children, function(n, k){ n.classList.toggle('is-view', k === i + 1); });
      if(emptyEl) emptyEl.hidden = true;
      stepsEl.scrollTop = 0;
    }
    nodesEl.addEventListener('click', function(e){
      var n = e.target.closest && e.target.closest('.demo__node');
      if(!n || running) return;
      var k = Array.prototype.indexOf.call(nodesEl.children, n);
      if(k > 0 && n.getAttribute('data-state') === 'done'){ takeOver(); show(k - 1); }
    });
    if(tabsEl) tabsEl.addEventListener('click', takeOver);

    var wait = function(ms){ return new Promise(function(r){ setTimeout(r, ms); }); };

    runBtn.addEventListener('click', function(){ takeOver(); run(); });

    async function run(){
      if(running) return;
      running = true;
      runBtn.disabled = true;
      var my = ++runId;
      reset();
      setNode(0, 'done');
      moveCursor(0);
      await wait(RM ? 0 : 320);
      if(my !== runId) return;

      for(var i = 0; i < active.stages.length; i++){
        var stage = active.stages[i];
        var li = stepsEl.children[i];
        li.setAttribute('data-state','running');
        li.insertAdjacentHTML('beforeend', '<div class="demo__skel" aria-hidden="true"><i></i><i></i><i></i></div>');
        show(i);
        setWire(i, 'is-live');
        setNode(i + 1, 'running');
        moveCursor(i + 1);
        await wait(RM ? 0 : 420 + Math.random() * 360);
        if(my !== runId) return;
        li.setAttribute('data-state','done');
        setWire(i, 'is-done');
        setNode(i + 1, 'done');
        render(li, stage.out);
        if(tabsEl && tabsEl.children[i]) tabsEl.children[i].disabled = false;
        await wait(RM ? 0 : 520);
        if(my !== runId) return;
      }

      await wait(RM ? 0 : 900);
      if(my !== runId) return;
      cursorEl.classList.remove('is-on');
      running = false;
      runBtn.disabled = false;
      if(auto.on) queueNext();
    }

    /* Autoplay: once the section is on screen, run the selected job, hold
       the result, then move to the next job. The case tab fills while it
       holds, so the switch is expected. Any click hands control back for
       good. Off for reduced motion, where the button still runs it. */
    var auto = { on: !RM, seen: false, timer: 0 };
    function takeOver(){
      if(!auto.on) return;
      auto.on = false;
      clearTimeout(auto.timer);
      CASES.forEach(function(x){ x.el.classList.remove('is-auto'); });
    }
    /* only the one-screen layout has a fixed height; elsewhere a new job
       changes the card height and the whole stack re-measures, so smaller
       screens play the first job once and wait for a click */
    var FIT = matchMedia('(min-width:1001px) and (min-height:600px)');
    function queueNext(){
      if(!FIT.matches){ auto.on = false; return; }
      var hold = 4200;
      active.el.style.setProperty('--hold', hold + 'ms');
      active.el.classList.add('is-auto');
      auto.timer = setTimeout(function(){
        active.el.classList.remove('is-auto');
        if(!auto.on) return;
        if(!auto.seen){ auto.pending = true; return; }
        var next = CASES[(CASES.indexOf(active) + 1) % CASES.length];
        select(next, true);
        wait(900).then(function(){ if(auto.on && auto.seen) run(); });
      }, hold);
    }
    var demoSec = flowEl.closest('section');
    if(demoSec && (!auto.on || !('IntersectionObserver' in window))) demoSec.classList.add('is-vis');
    if(auto.on && demoSec && 'IntersectionObserver' in window){
      new IntersectionObserver(function(es){
        var e = es[0];
        /* "on screen" means it fills half the viewport, so a section taller
           than the window still counts */
        auto.seen = e.isIntersecting && e.intersectionRect.height >= Math.min(e.boundingClientRect.height, innerHeight) * .5;
        demoSec.classList.toggle('is-vis', auto.seen);
        if(wiresEl.pauseAnimations) auto.seen ? wiresEl.unpauseAnimations() : wiresEl.pauseAnimations();
        if(!auto.seen || !auto.on || running) return;
        if(auto.pending){ auto.pending = false; queueNext(); return; }
        if(!stepsEl.querySelector('.demo__body')) run();
      }, { threshold: [0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1] }).observe(demoSec);
    }

    select(active);
  })();

  /* ══ STAGED INTAKE FLOW ══ (service pages have no intake form) */
  if(!$('#form')) return;
  var form = $('#form'), msg = $('#formMsg'), submit = $('#submit');
  var steps = Array.prototype.slice.call(form.querySelectorAll('.pane-step'));
  var flowN = $('#flowN'), flowBar = $('#flowBar'), flowTtl = $('#flowTtl');
  var flowLive = $('#flowLive'), recap = $('#recap');
  var TITLES = ['What you need','Scope and timing','Your details','Check and send'];
  var cur = 0;

  function show(i, announce){
    cur = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach(function(s, n){
      if(n === cur) s.setAttribute('data-on',''); else s.removeAttribute('data-on');
    });
    flowN.textContent = String(cur + 1).padStart(2,'0');
    flowBar.style.transform = 'scaleX(' + ((cur + 1) / steps.length) + ')';
    flowTtl.textContent = TITLES[cur];
    if(cur === steps.length - 1) buildRecap();
    if(announce){
      flowLive.textContent = 'Step ' + (cur + 1) + ' of ' + steps.length + ': ' + TITLES[cur];
      var f = steps[cur].querySelector('input:not([type=radio]), textarea, input[type=radio]');
      if(f) try{ f.focus({preventScroll:true}); }catch(e){}
    }
  }

  function stepValid(i){
    var s = steps[i];
    var ok = true;
    /* radio groups */
    var names = {};
    s.querySelectorAll('input[type=radio][required]').forEach(function(r){ names[r.name] = true; });
    Object.keys(names).forEach(function(n){
      if(!form.querySelector('input[name="' + n + '"]:checked')) ok = false;
    });
    /* text fields */
    s.querySelectorAll('input:not([type=radio]), textarea').forEach(function(f){
      if(!f.checkValidity()){ ok = false; f.reportValidity(); }
    });
    if(!ok && Object.keys(names).length){
      var first = s.querySelector('input[type=radio]');
      if(first && !form.querySelector('input[name="' + first.name + '"]:checked')) first.focus();
    }
    return ok;
  }

  function val(n){
    var el = form.querySelector('[name="' + n + '"]:checked') || form.querySelector('[name="' + n + '"]');
    return el ? el.value.trim() : '';
  }

  function buildRecap(){
    var rows = [
      ['Need', val('need')],
      ['Working together', val('model')],
      ['Timeline', val('timing')],
      ['Name', (val('firstName') + ' ' + val('lastName')).trim()],
      ['Email', val('email')]
    ];
    if(val('company')) rows.push(['Company', val('company')]);
    recap.innerHTML = rows.filter(function(r){ return r[1]; }).map(function(r){
      return '<div><dt>' + r[0] + '</dt><dd>' + r[1].replace(/</g,'&lt;') + '</dd></div>';
    }).join('');
  }

  form.addEventListener('click', function(e){
    var next = e.target.closest('[data-next]');
    var back = e.target.closest('[data-back]');
    if(next){ if(stepValid(cur)) show(cur + 1, true); }
    if(back){ show(cur - 1, true); }
  });

  /* advance on radio pick in step 1 */
  form.querySelectorAll('input[name="need"]').forEach(function(r){
    r.addEventListener('change', function(){
      setTimeout(function(){ if(cur === 0) show(1, true); }, 260);
    });
  });


  /* deep link from the pricing table */
  document.querySelectorAll('[data-plan]').forEach(function(a){
    a.addEventListener('click', function(){
      var map = {Starter:'Not sure yet', Growth:'Paid social ads', 'Full Funnel':'Paid social ads'};
      var modelMap = {Starter:'Monthly', Growth:'Monthly', 'Full Funnel':'Monthly'};
      var plan = a.getAttribute('data-plan');
      var need = form.querySelector('input[name="need"][value="' + map[plan] + '"]');
      var model = form.querySelector('input[name="model"][value="' + modelMap[plan] + '"]');
      if(need) need.checked = true;
      if(model) model.checked = true;
      var ms = $('#ms');
      if(ms && !ms.value) ms.value = 'Interested in the ' + plan + ' plan. ';
      show(1, false);
    });
  });

  /* deep link from a service card or the header menu: the service is
     already picked, so the visitor lands on the step that asks about them */
  document.addEventListener('click', function(e){
    var a = e.target.closest && e.target.closest('[data-need]');
    if(!a) return;
    var need = form.querySelector('input[name="need"][value="' + a.getAttribute('data-need') + '"]');
    if(!need) return;
    need.checked = true;
    show(1, false);
  });

  show(0, false);

  form.addEventListener('submit', function(e){
    e.preventDefault();
    if(!stepValid(2)){ show(2, true); return; }
    var label = submit.innerHTML;
    submit.disabled = true; submit.style.opacity = '.6'; submit.textContent = 'Sending…';
    msg.textContent = ''; msg.removeAttribute('data-t');

    var fd = new FormData(form);
    fetch('https://formspree.io/f/xqaqodgw', {
      method:'POST',
      headers:{'Content-Type':'application/json','Accept':'application/json'},
      body: JSON.stringify({
        name: (fd.get('firstName')||'') + ' ' + (fd.get('lastName')||''),
        email: fd.get('email'),
        company: fd.get('company') || '',
        building: fd.get('need') || '',
        engagement: fd.get('model') || '',
        timeline: fd.get('timing') || '',
        message: fd.get('message')
      })
    }).then(function(r){
      if(!r.ok) throw 0;
      form.innerHTML =
        '<div class="form__done">' +
          '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/></svg>' +
          '<h3>Request received</h3><p>I will reply within 24 hours with times for your free call.</p>' +
        '</div>';
    }).catch(function(){
      submit.disabled = false; submit.style.opacity = ''; submit.innerHTML = label;
      msg.setAttribute('data-t','err');
      msg.textContent = 'Something went wrong. Email info@elijahrose.us directly.';
    });
  });
})();

/* ── service card intro clips ──
   Muted, looping, and only playing while at least a third of the card is on
   screen, so three videos never run at once off screen. Reduced motion or
   data saver keeps the poster frame. The outreach clip lights up the chip of
   whichever agent is on screen. */
(function(){
  'use strict';
  var vids = [].slice.call(document.querySelectorAll('.work__vid, .cap__v'));
  if(!vids.length) return;
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches ||
              (navigator.connection && navigator.connection.saveData);
  if(still) return;

  vids.forEach(function(v){
    v.muted = true;
    var cuts = v.getAttribute('data-chips');
    if(!cuts) return;
    cuts = cuts.split(',').map(Number);
    /* which chip each stretch lights; defaults to one chip per stretch */
    var order = (v.getAttribute('data-chip-order') || '').split(',').filter(Boolean).map(Number);
    var chips = [].slice.call(v.parentNode.querySelectorAll('.work__chips span'));
    var on = -1;
    function sync(){
      var t = v.currentTime, i = 0;
      while(i < cuts.length && t >= cuts[i]) i++;
      if(order.length) i = order[i];
      if(i === on) return;
      on = i;
      chips.forEach(function(c, k){ c.classList.toggle('is-on', k === i); });
    }
    v.addEventListener('timeupdate', sync);
    v.addEventListener('playing', sync);
  });

  /* Autoplay can be refused even for muted video (iOS Low Power Mode).
     Then the frame shows a play button, the first tap anywhere retries
     every clip on screen, and a tap on a clip plays it instead of
     following its link. */
  var blocked = false;
  function box(v){ return v.parentNode; }
  function play(v){
    var p = v.play();
    if(p && p.then) p.then(function(){ box(v).classList.remove('is-tap'); }, function(err){
      if(err && err.name === 'NotAllowedError'){ blocked = true; box(v).classList.add('is-tap'); }
    });
  }
  function retry(){
    if(!blocked) return;
    vids.forEach(function(v){ if(v._inView && v.paused) play(v); });
  }
  document.addEventListener('touchend', retry, { passive: true });
  document.addEventListener('click', retry, true);
  vids.forEach(function(v){
    box(v).addEventListener('click', function(e){
      if(!box(v).classList.contains('is-tap')) return;
      e.preventDefault();
      play(v);
    });
  });
  if(!('IntersectionObserver' in window)){ vids.forEach(function(v){ v._inView = true; play(v); }); return; }
  var io = new IntersectionObserver(function(es){
    es.forEach(function(e){
      e.target._inView = e.isIntersecting;
      if(e.isIntersecting && !document.hidden) play(e.target); else e.target.pause();
    });
  }, { threshold: .35 });
  vids.forEach(function(v){ io.observe(v); });
  document.addEventListener('visibilitychange', function(){
    vids.forEach(function(v){
      if(document.hidden) v.pause(); else if(v._inView) play(v);
    });
  });
})();
