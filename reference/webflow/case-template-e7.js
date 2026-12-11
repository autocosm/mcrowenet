
(function(){
  var DWELL=5200, DESK='59300b565ad28b2a0c029eff8e5c31b3';
  var ICON={prev:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M10.4 2.6 5 8l5.4 5.4 1.1-1.1L7.2 8l4.3-4.3z"/></svg>',next:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M5.6 2.6 11 8l-5.4 5.4-1.1-1.1L8.8 8 4.5 3.7z"/></svg>',pause:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4 3h3v10H4zM9 3h3v10H9z"/></svg>',play:'<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M4.5 2.5v11l9-5.5z"/></svg>'};
  function el(tag,cls,html){var n=document.createElement(tag);if(cls)n.className=cls;if(html)n.innerHTML=html;return n}
  function init(){
    var sec=document.querySelector('[data-hero="band"]');if(!sec)return;
    var stage=sec.querySelector('[data-hero-carousel]');if(!stage)return;
    var vp=stage.querySelector('.case-stage_viewport');
    var slides=[].slice.call(stage.querySelectorAll('.case-slide')).filter(function(s){
      var im=s.querySelector('img');var ok=im&&im.getAttribute('src')&&!im.classList.contains('w-dyn-bind-empty');
      if(!ok)s.parentNode.removeChild(s);return ok});
    if(!slides.length){sec.removeAttribute('data-hero');return}
    var n=slides.length,i=0,paused=false,hover=false,seen=true,busy=false,prog=null,raf=0;
    var still=window.matchMedia('(prefers-reduced-motion: reduce)');
    var canAnim=!!(document.body.animate);
    slides.forEach(function(s,k){
      var im=s.querySelector('img'),o=((im.getAttribute('data-orient'))||s.getAttribute('data-orient')||'').toLowerCase();
      s.setAttribute('data-frame',(o.indexOf('desk')>-1||o===DESK)?'desktop':'mobile');
      s.setAttribute('role','group');s.setAttribute('aria-roledescription','slide');s.setAttribute('aria-label',(k+1)+' of '+n);
      var c=s.querySelector('.case-slide_caption');if(c&&(!c.textContent.trim()||c.classList.contains('w-dyn-bind-empty')))c.parentNode.removeChild(c);
      im.setAttribute('draggable','false');im.loading='eager';
      s.classList.toggle('is-active',k===0);if(k){s.setAttribute('aria-hidden','true');s.inert=true}
    });
    var live=el('div','case-stage_sr');live.setAttribute('aria-live','polite');stage.appendChild(live);
    var segs=[],ctr,pp;
    if(n>1){
      ctr=el('div','case-stage_controls');var sg=el('div','case-stage_segs');
      slides.forEach(function(s,k){var b=el('button','case-stage_seg','<i><b></b></i>');b.type='button';b.setAttribute('aria-label','Show screen '+(k+1)+' of '+n);b.onclick=function(){go(k,k>i?1:-1,true)};segs.push(b);sg.appendChild(b)});
      ctr.appendChild(sg);
      var cnt=el('span','case-stage_count');cnt.setAttribute('aria-hidden','true');ctr.appendChild(cnt);
      pp=el('button','case-stage_btn');pp.type='button';
      var pv=el('button','case-stage_btn',ICON.prev),nx=el('button','case-stage_btn',ICON.next);
      pv.type=nx.type='button';pv.setAttribute('aria-label','Previous screen');nx.setAttribute('aria-label','Next screen');
      pv.onclick=function(){go(i-1,-1,true)};nx.onclick=function(){go(i+1,1,true)};
      pp.onclick=function(){paused=!paused;sync();hold()};
      ctr.appendChild(pp);ctr.appendChild(pv);ctr.appendChild(nx);stage.appendChild(ctr);
    }
    function stopped(){return paused||hover||!seen||document.hidden}
    function sync(){
      stage.classList.toggle('is-paused',stopped());stage.classList.toggle('is-still',still.matches);
      if(pp){pp.innerHTML=paused?ICON.play:ICON.pause;pp.setAttribute('aria-label',paused?'Play slideshow':'Pause slideshow');pp.hidden=still.matches}
      segs.forEach(function(b,k){b.classList.toggle('is-done',k<i||(still.matches&&k===i));b.setAttribute('aria-current',k===i?'true':'false')});
      if(ctr)ctr.querySelector('.case-stage_count').textContent=(i+1)+' / '+n;
    }
    /* the progress bar is the timer; the phone screen's scroll position is read from it every frame */
    function hold(){if(!prog||prog.playState==='finished')return;if(stopped())prog.pause();else prog.play()}
    function travel(s){var sc=s.querySelector('.case-device_screen'),im=s.querySelector('img');return Math.max(0,Math.round(im.offsetHeight-sc.clientHeight))}
    function run(){
      cancelAnimationFrame(raf);
      if(prog){prog.onfinish=null;prog.cancel();prog=null}
      var s=slides[i],sc=s.querySelector('.case-device_screen');if(sc)sc.scrollTop=0;
      if(still.matches||!canAnim)return;
      var dwell=DWELL,d=0;
      if(s.getAttribute('data-frame')==='mobile'){
        var im=s.querySelector('img');
        if(!(im.complete&&im.naturalWidth)){im.addEventListener('load',function once(){im.removeEventListener('load',once);if(slides[i]===s)run()})}
        d=travel(s);if(d>8)dwell=Math.min(12000,Math.max(6500,1800+d*9));else d=0;
      }
      prog=(segs[i]?segs[i].querySelector('b'):live).animate([{transform:'scaleX(0)'},{transform:'scaleX(1)'}],{duration:dwell,easing:'linear',fill:'forwards'});
      prog.onfinish=function(){if(n>1)go(i+1,1,false);else run()};
      if(d){var p=prog,span=dwell-1900;
        (function f(){if(prog!==p)return;var t=(p.currentTime||0)-1100,k=Math.min(1,Math.max(0,t/span)),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;sc.scrollTop=d*e;if(p.playState!=='finished')raf=requestAnimationFrame(f)})()}
      hold();
    }
    function go(k,dir,user){
      if(busy||n<2)return;k=(k+n)%n;if(k===i)return;
      var cur=slides[i],nxt=slides[k],quick=still.matches;busy=!quick;
      cancelAnimationFrame(raf);if(prog){prog.onfinish=null;prog.cancel();prog=null}
      nxt.style.transition='none';nxt.style.transform='translate3d('+(dir*106)+'%,0,0)';nxt.style.visibility='visible';
      nxt.classList.add('is-moving');cur.classList.add('is-moving');void nxt.offsetWidth;
      nxt.style.transition='';nxt.style.transform='translate3d(0,0,0)';cur.style.transform='translate3d('+(-dir*106)+'%,0,0)';
      nxt.classList.add('is-active');nxt.removeAttribute('aria-hidden');nxt.inert=false;
      cur.setAttribute('aria-hidden','true');cur.inert=true;
      setTimeout(function(){nxt.classList.remove('is-moving')},quick?0:380);
      var done=function(){cur.classList.remove('is-active','is-moving');cur.style.visibility='';cur.style.transform='';var sc=cur.querySelector('.case-device_screen');if(sc)sc.scrollTop=0;busy=false};
      if(quick)done();else setTimeout(done,820);
      i=k;stage.classList.remove('is-intro');sync();run();
      if(user){var c=nxt.querySelector('.case-slide_caption');live.textContent='Screen '+(k+1)+' of '+n+(c?': '+c.textContent:'')}
    }
    stage.addEventListener('mouseenter',function(){hover=true;sync();hold()});
    stage.addEventListener('mouseleave',function(){hover=false;sync();hold()});
    stage.addEventListener('focusin',function(){hover=true;sync();hold()});
    stage.addEventListener('focusout',function(e){if(!stage.contains(e.relatedTarget)){hover=false;sync();hold()}});
    stage.addEventListener('keydown',function(e){if(e.key==='ArrowRight'){go(i+1,1,true);e.preventDefault()}else if(e.key==='ArrowLeft'){go(i-1,-1,true);e.preventDefault()}});
    var x0=null;vp.addEventListener('pointerdown',function(e){x0=e.clientX});
    vp.addEventListener('pointerup',function(e){if(x0===null)return;var dx=e.clientX-x0;x0=null;if(Math.abs(dx)>40)go(i+(dx<0?1:-1),dx<0?1:-1,true)});
    document.addEventListener('visibilitychange',function(){sync();hold()});
    if(still.addEventListener)still.addEventListener('change',function(){sync();run()});
    if('IntersectionObserver' in window)new IntersectionObserver(function(es){seen=es[0].isIntersecting;sync();hold()},{threshold:.35}).observe(stage);
    var art=sec.querySelector('.case-hero_art');
    function band(){if(art)art.style.setProperty('--band-h',Math.round(stage.offsetHeight+12)+'px')}
    var lastW=0;
    if('ResizeObserver' in window)new ResizeObserver(function(){band();var w=vp.offsetWidth;if(lastW&&Math.abs(w-lastW)>2&&!busy)run();lastW=w}).observe(vp);band();
    stage.setAttribute('role','region');stage.setAttribute('aria-roledescription','carousel');
    stage.classList.add('is-ready','is-intro');sync();
    if(document.readyState==='complete')run();else window.addEventListener('load',run);
  }
  /* tapping the dimmed backdrop behind the bottom-sheet switcher closes it */
  document.addEventListener('click',function(e){var t=e.target;if(!t.classList||!t.classList.contains('case-switch'))return;var m=t.querySelector('.case-switch_menu.is-open'),b=t.querySelector('.case-switch_toggle');if(m&&b){e.preventDefault();b.click()}});
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
