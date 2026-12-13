/* Clipboard + toast for the free agents (homepage cards and /resources).
   Copies must start inside the visitor's tap, or Safari on iPhone refuses.
   erClip.now(text): copy text we already have (call it in the click handler).
   erClip.later(promise): copy text that is still loading (the unlock form);
   Safari takes a ClipboardItem built from a promise if it is created during
   the tap. Both resolve true when the copy worked.
   erClip.toast(msg): small note at the bottom of the screen. */
(function(){
  function legacy(t){
    var ta = document.createElement('textarea');
    ta.value = t; ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0;font-size:16px';
    document.body.appendChild(ta);
    ta.focus(); ta.select(); try{ ta.setSelectionRange(0, t.length); }catch(e){}
    var ok = false; try{ ok = document.execCommand('copy'); }catch(e){}
    ta.remove();
    return ok;
  }
  function now(t){
    var ok = legacy(t);
    if(navigator.clipboard && navigator.clipboard.writeText){
      return navigator.clipboard.writeText(t).then(function(){ return true; }, function(){ return ok; });
    }
    return Promise.resolve(ok);
  }
  function later(p){
    if(window.ClipboardItem && navigator.clipboard && navigator.clipboard.write){
      try{
        var item = new ClipboardItem({ 'text/plain': p.then(function(t){ if(!t) throw new Error('no text'); return new Blob([t], { type: 'text/plain' }); }) });
        return navigator.clipboard.write([item]).then(function(){ return true; }, function(){
          return p.then(function(t){ return t && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(function(){ return true; }, function(){ return false; }) : false; }, function(){ return false; });
        });
      }catch(e){}
    }
    return p.then(function(t){ return t && navigator.clipboard && navigator.clipboard.writeText ? navigator.clipboard.writeText(t).then(function(){ return true; }, function(){ return false; }) : false; }, function(){ return false; });
  }
  var el;
  function toast(msg){
    if(!el){
      el = document.createElement('div'); el.setAttribute('role', 'status'); el.setAttribute('aria-live', 'polite');
      el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translate(-50%,20px);opacity:0;max-width:calc(100vw - 32px);padding:12px 20px;border-radius:999px;background:#F4F3EF;color:#111;font:600 14px/1.3 "Instrument Sans",system-ui,sans-serif;text-align:center;transition:opacity .3s,transform .3s;pointer-events:none;z-index:9999';
      document.body.appendChild(el);
    }
    el.textContent = msg; el.style.opacity = '1'; el.style.transform = 'translate(-50%,0)';
    clearTimeout(toast.t); toast.t = setTimeout(function(){ el.style.opacity = '0'; el.style.transform = 'translate(-50%,20px)'; }, 3600);
  }
  window.erClip = { now: now, later: later, toast: toast };
})();
