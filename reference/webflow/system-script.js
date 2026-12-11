(function(){
var doc=document.documentElement,RESUME=window.MC_RESUME_URL||'';
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
$$('a[type="button"]').forEach(function(a){var b=document.createElement('button');[].slice.call(a.attributes).forEach(function(t){if(t.name!=='href')b.setAttribute(t.name,t.value)});while(a.firstChild)b.appendChild(a.firstChild);a.parentNode.replaceChild(b,a)});
var ICONS={"sun": "<svg class='icon' viewBox='0 0 16 16' aria-hidden='true'><circle cx='8' cy='8' r='3' fill='none' stroke='currentColor' stroke-width='1.6'/><path d='M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.9 11.9 13 13M3 13l1.1-1.1M11.9 4.1 13 3' stroke='currentColor' stroke-width='1.5' stroke-linecap='round'/></svg>", "moon": "<svg class='icon' viewBox='0 0 16 16' aria-hidden='true'><path d='M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1z' fill='none' stroke='currentColor' stroke-width='1.5' stroke-linejoin='round'/></svg>", "download": "<svg class='icon' viewBox='0 0 20 20' aria-hidden='true'><path d='M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 15.5h12' fill='none' stroke='currentColor' stroke-width='1.7' stroke-linecap='round' stroke-linejoin='round'/></svg>"};
$$('[data-icon]').forEach(function(el){var k=el.getAttribute('data-icon');if(ICONS[k]&&!el.querySelector('svg'))el.insertAdjacentHTML('afterbegin',ICONS[k])});
var toast=$('[data-toast]'),tt;function say(m){if(!toast)return;toast.textContent=m;toast.classList.add('is-visible');clearTimeout(tt);tt=setTimeout(function(){toast.classList.remove('is-visible')},2400)}
$$('[data-resume-link]').forEach(function(a){if(RESUME)a.href=RESUME;a.removeAttribute('download');a.target='_blank';a.rel='noopener'});
var LENS={systems:'Design systems',research:'User experience',service:'Service design',frontend:'Front-end',strategy:'Product strategy',content:'Content design'};
var LENS_LOWER={systems:'design systems',research:'user experience',service:'service design',frontend:'front-end',strategy:'product strategy',content:'content design'};
var brolls=$('#mc-broll-library'),insets=$('#mc-inset-library');
function fromLib(lib,scene){if(!lib)return null;var n=lib.content.querySelector('[data-scene="'+scene+'"]');return n?n.cloneNode(true):null}
var cards=$$('[data-card]');
cards.sort(function(a,b){return(+a.getAttribute('data-order')||0)-(+b.getAttribute('data-order')||0)});
var list=cards[0]&&cards[0].closest('.work_list');
cards.forEach(function(card){
var item=card.closest('.work_item'),art=$('.case-card_art',card),scene=card.getAttribute('data-scene');
if(list&&item)list.appendChild(item);
var acc=art&&art.getAttribute('data-accent'),hi=art&&art.getAttribute('data-accent-hi');
if(acc)card.style.setProperty('--card-accent',acc);if(hi)card.style.setProperty('--card-accent-hi',hi);
var lay=(card.getAttribute('data-layout')||'').toLowerCase();
if(lay.indexOf('wide')>-1){card.classList.add('is-wide');if(item)item.classList.add('is-wide')}
if(lay.indexOf('revers')>-1)card.classList.add('is-reverse');
if(art&&!$('.case-card_broll',art)){var b=fromLib(brolls,scene);if(b)art.insertBefore(b,art.firstChild)}if(art&&!$('.case-card_inset',art)){var i=fromLib(insets,scene);if(i)art.appendChild(i)}
var main=$('.case-card_title a',card)||$('a.button',card);
if(art&&main&&!$('.case-card_art-link',art)){var al=document.createElement('a');al.className='case-card_art-link';al.href=main.getAttribute('href');al.tabIndex=-1;al.setAttribute('aria-hidden','true');art.appendChild(al)}
var tags=$('[data-tags]',card);if(tags){tags.innerHTML='';(card.getAttribute('data-lenses')||'').split(/[\s,]+/).forEach(function(k){if(!LENS[k])return;var s=document.createElement('span');s.className='tag';s.setAttribute('data-lens',k);s.textContent=LENS[k];tags.appendChild(s)})}
var badge=(card.getAttribute('data-badge')||'').trim(),meta=$('.case-card_meta',card);
if(meta&&badge&&badge!=='None'&&!$('.badge',meta)){var bd=document.createElement('span');bd.className='badge'+(badge==='Draft'?' is-draft':'');bd.textContent=badge;meta.insertBefore(bd,meta.firstChild)}
if(badge==='Draft'){var mb=$('a.button',card);if(mb)mb.textContent='Read the draft'}
$$('[data-secondary]',card).forEach(function(a){var h=a.getAttribute('href');if(!h||h==='#'||!a.textContent.trim())a.style.display='none'});
});
var bridge=$('[data-work-bridge]'),lastCard=cards[cards.length-1];
$$('[data-ramp]').forEach(function(r){if(r.children.length)return;var h=r.getAttribute('data-ramp');[.96,.9,.82,.74,.66,.58,.5,.42,.34].forEach(function(l){var s=document.createElement('span');s.style.background='oklch('+l+' '+(l>.9?.03:.12)+' '+h+')';r.appendChild(s)})});
var chips=$$('[data-lens]').filter(function(c){return c.classList.contains('chip')}),result=$('[data-lens-result]');
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
chips.forEach(function(chip){chip.addEventListener('click',function(){var lens=chip.getAttribute('data-lens'),n=0;
chips.forEach(function(c){var on=c===chip;c.setAttribute('aria-pressed',on?'true':'false');c.classList.toggle('is-active',on)});
function run(){cards.forEach(function(card){var m=lens==='all'||(card.getAttribute('data-lenses')||'').split(/[\s,]+/).indexOf(lens)>-1,item=card.closest('.work_item')||card;if(m)n++;item.classList.toggle('is-hidden',!m);$$('.tag',card).forEach(function(t){t.classList.toggle('is-match',t.getAttribute('data-lens')===lens)})});
if(bridge&&lastCard)bridge.style.display=(lastCard.closest('.work_item')||lastCard).classList.contains('is-hidden')?'none':'';
if(result)result.textContent=lens==='all'?'':'Showing '+n+' of '+cards.length+' case studies with '+LENS_LOWER[lens]+' work.'}
if(document.startViewTransition&&!calm)document.startViewTransition(run);else run()})});
if('IntersectionObserver' in window){var links=$$('.nav_link');var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;links.forEach(function(a){a.setAttribute('aria-current',a.getAttribute('href')==='#'+e.target.id?'true':'false')})})},{rootMargin:'-45% 0px -50% 0px'});['work','approach','about','contact'].forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el)})}
var sw=$('[data-theme-switch]'),mq=window.matchMedia?matchMedia('(prefers-color-scheme: dark)'):null;
function stored(){var t;try{t=localStorage.getItem('mc-theme')}catch(e){}return t==='light'||t==='dark'?t:null}
function sys(){return mq&&mq.matches?'dark':'light'}
function eff(){return stored()||sys()}
function apply(){var e=eff();doc.classList.toggle('u-theme-dark',e==='dark');if(sw){sw.style.setProperty('--pos',e==='dark'?1:0);$$('[data-theme-set]',sw).forEach(function(b){var on=b.getAttribute('data-theme-set')===e;b.setAttribute('aria-pressed',on?'true':'false');b.classList.toggle('is-active',on)})}}
if(sw)$$('[data-theme-set]',sw).forEach(function(b){b.addEventListener('click',function(){var p=b.getAttribute('data-theme-set');if(p===eff())return;try{if(p===sys())localStorage.removeItem('mc-theme');else localStorage.setItem('mc-theme',p)}catch(e){}apply();say((p==='dark'?'Dark theme':'Light theme')+(p===sys()?', matching your system':''))})});
if(mq&&mq.addEventListener)mq.addEventListener('change',apply);
apply();
})();
/* Data table (rt-table) helper, 2026-12-08. Lives in System / Script. Labels the scroll region by its caption,
   copies column headers into data-label for the phone "stack" layout, and adds sorting where data-sortable is set. */
(function(){
var n=0;
function txt(el){return (el.getAttribute('data-sort')||el.textContent||'').trim()}
function num(v){var s=v.replace(/[,\s$%×x]/g,'').replace(/[–—−]/g,'-');return s!==''&&!isNaN(s)?parseFloat(s):null}
function setup(fig){
  if(fig.__rt)return;fig.__rt=1;
  var t=fig.querySelector('table'),sc=fig.querySelector('.rt-table_scroll');if(!t)return;
  var cap=t.querySelector('caption');n++;
  if(cap&&sc){if(!cap.id)cap.id='rt-table-'+n;sc.setAttribute('aria-labelledby',cap.id)}
  if(cap&&!cap.querySelector('.rt-table_caption')){var cs=document.createElement('span');cs.className='rt-table_caption';while(cap.firstChild)cs.appendChild(cap.firstChild);cap.appendChild(cs)}
  var hr=t.tHead&&t.tHead.rows[t.tHead.rows.length-1],heads=hr?[].slice.call(hr.cells):[];
  [].forEach.call(t.tBodies,function(b){[].forEach.call(b.rows,function(r){[].forEach.call(r.cells,function(c,i){if(c.tagName==='TD'&&heads[i]&&!c.hasAttribute('data-label'))c.setAttribute('data-label',heads[i].textContent.trim())})})});
  if(sc){var fit=function(){fig.style.setProperty('--rt-w',sc.clientWidth+'px');var w=sc.scrollWidth>sc.clientWidth+1;sc.tabIndex=w?0:-1;if(!w)sc.removeAttribute('tabindex')};fit();if('ResizeObserver' in window)new ResizeObserver(fit).observe(sc)}
  if(!fig.hasAttribute('data-sortable')||!heads.length||!t.tBodies[0])return;
  var body=t.tBodies[0],orig=[].slice.call(body.rows);
  heads.forEach(function(h,i){
    if(h.hasAttribute('data-nosort'))return;
    var b=document.createElement('button');b.type='button';b.className='rt-table_sort';
    while(h.firstChild)b.appendChild(h.firstChild);h.appendChild(b);
    b.addEventListener('click',function(){
      var cur=h.getAttribute('aria-sort'),dir=cur==='ascending'?'descending':cur==='descending'?'none':'ascending';
      heads.forEach(function(o){o.removeAttribute('aria-sort')});
      var rows=orig.slice();
      if(dir!=='none'){h.setAttribute('aria-sort',dir);
        rows.sort(function(a,c){var x=txt(a.cells[i]||a),y=txt(c.cells[i]||c),nx=num(x),ny=num(y),r=(nx!==null&&ny!==null)?nx-ny:x.localeCompare(y,undefined,{numeric:true,sensitivity:'base'});return dir==='ascending'?r:-r})}
      rows.forEach(function(r){body.appendChild(r)});
    });
  });
}
function init(){[].forEach.call(document.querySelectorAll('[data-rt-table]'),setup)}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
/* Before/after slider (ba-compare) helper, v2 2026-12-08. Lives in System / Script; styles in System / Styles.
   Only the handle moves the divider (drag, or arrow keys when focused). A click on the image opens the side under the pointer
   in the case study image viewer. Two hidden proxy figures after the embed make Before and After one image group, so the
   viewer's Previous/Next and dots move between them. Enter on the handle opens Before. Pages without the viewer open the
   image in a new tab. Rests at 65% Before unless data-ba-start is set. */
(function(){
var n=0;
function label(t,d){return t&&t.textContent.trim()||d}
function group(root,frame,imgs){
  var rt=root.closest('.w-richtext'),host=root;if(!rt)return null;
  while(host.parentElement&&host.parentElement!==rt)host=host.parentElement;
  if(host.parentElement!==rt)return null;
  var cap=root.querySelector('.ba-compare_caption'),ct=cap?cap.textContent.trim():'',out={},last=host;
  ['before','after'].forEach(function(k,i){
    var f=document.createElement('figure'),d=document.createElement('div'),im=document.createElement('img');
    f.className='w-richtext-figure-type-image ba-compare_zoom';f.setAttribute('aria-hidden','true');
    im.src=imgs[k].getAttribute('src');im.alt=imgs[k].alt||'';im.loading='lazy';
    im.setAttribute('data-ba-label',label(frame.querySelector('.ba-compare_tag.is-'+k),k==='before'?'Before':'After'));im.setAttribute('data-ba-caption',ct);
    d.appendChild(im);f.appendChild(d);
    if(i===1&&ct){var c=document.createElement('figcaption');c.textContent=ct;f.appendChild(c)}
    last.parentNode.insertBefore(f,last.nextSibling);last=f;out[k]=im;
  });
  var end=document.createElement('span');end.className='ba-compare_zoom-end';end.hidden=true;last.parentNode.insertBefore(end,last.nextSibling);
  return out;
}
function setup(root){
  if(root.__ba2)return;
  if(root.hasAttribute('data-ba-ready')){var c=root.cloneNode(true);c.removeAttribute('data-ba-ready');root.parentNode.replaceChild(c,root);root=c}
  root.__ba2=1;
  var frame=root.querySelector('.ba-compare_frame'),h=root.querySelector('.ba-compare_handle');if(!frame||!h)return;
  var imgs={after:frame.querySelector(':scope>.ba-compare_img'),before:frame.querySelector('.ba-compare_before .ba-compare_img')};if(!imgs.after||!imgs.before)return;
  var start=parseFloat(root.getAttribute('data-ba-start'));if(isNaN(start))start=65;
  var pos=start,drag=false,off=0,touched=false;
  var r0=root.getAttribute('data-ba-ratio');if(r0)root.style.setProperty('--ba-ratio',r0);
  function loaded(){root.classList.add('is-loaded')}
  if(imgs.after.complete&&imgs.after.naturalWidth)loaded();else imgs.after.addEventListener('load',loaded);
  /* the slider's own images stay out of the page viewer's per-image zoom; the frame handles zoom instead */
  var own=[imgs.after,imgs.before];
  function unzoom(){own.forEach(function(im){['data-rte-zoomable','tabindex','role','aria-label','data-group','data-group-index'].forEach(function(a){if(im.hasAttribute(a))im.removeAttribute(a)})})}
  unzoom();if('MutationObserver' in window)own.forEach(function(im){new MutationObserver(function(){if(im.hasAttribute('data-rte-zoomable')||im.hasAttribute('tabindex'))unzoom()}).observe(im,{attributes:true})});
  var cap=root.querySelector('figcaption');if(cap&&/^CAPTION/.test(cap.textContent.trim())){cap.parentNode.removeChild(cap);cap=null}
  if(cap){if(!cap.id)cap.id='ba-cap-'+(++n);h.setAttribute('aria-describedby',cap.id)}
  h.setAttribute('aria-keyshortcuts','Enter');
  var proxy=group(root,frame,imgs);
  function set(p){
    pos=Math.max(0,Math.min(100,p));root.style.setProperty('--pos',pos+'%');
    var r=Math.round(pos);h.setAttribute('aria-valuenow',r);h.setAttribute('aria-valuetext',r+'% before, '+(100-r)+'% after');
    root.classList.toggle('is-near-start',pos<14);root.classList.toggle('is-near-end',pos>86);
  }
  function touch(){if(!touched){touched=true;root.classList.add('is-touched')}}
  function fromX(x){var b=frame.getBoundingClientRect();return (x-b.left)/b.width*100}
  function zoom(side){
    var p=proxy&&proxy[side];
    if(p&&document.querySelector('.rte-image-viewer')){p.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));return}
    window.open(imgs[side].currentSrc||imgs[side].src,'_blank','noopener');
  }
  h.addEventListener('pointerdown',function(e){if(e.button>0)return;e.preventDefault();e.stopPropagation();try{h.focus({preventScroll:true})}catch(_){}touch();drag=true;off=fromX(e.clientX)-pos;root.classList.add('is-dragging');try{h.setPointerCapture(e.pointerId)}catch(_){}});
  h.addEventListener('pointermove',function(e){if(drag)set(fromX(e.clientX)-off)});
  function end(){drag=false;root.classList.remove('is-dragging')}
  h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);h.addEventListener('lostpointercapture',end);
  frame.addEventListener('click',function(e){e.stopPropagation();if(e.target.closest('.ba-compare_handle'))return;zoom(fromX(e.clientX)<pos?'before':'after')});
  h.addEventListener('keydown',function(e){
    var step=e.shiftKey?10:2,k=e.key,v=null;
    if(k==='Enter'||k===' '){e.preventDefault();zoom('before');return}
    if(k==='ArrowLeft'||k==='ArrowDown')v=pos-step;else if(k==='ArrowRight'||k==='ArrowUp')v=pos+step;
    else if(k==='PageDown')v=pos-10;else if(k==='PageUp')v=pos+10;else if(k==='Home')v=0;else if(k==='End')v=100;
    if(v!==null){e.preventDefault();touch();set(v)}
  });
  set(start);
}
/* label the viewer caption by side (eyebrow-style "BEFORE" label + caption); runs after the viewer's group script fills in the group caption */
window.addEventListener('click',function(e){
  var im=e.target&&e.target.closest&&e.target.closest('.ba-compare_zoom img');if(!im)return;
  var t=im.getAttribute('data-ba-label'),c=im.getAttribute('data-ba-caption');
  requestAnimationFrame(function(){requestAnimationFrame(function(){var el=document.querySelector('.rte-image-viewer.is-open .rte-image-viewer__caption');if(el){el.textContent='';var b=document.createElement('span');b.className='ba-compare_zoom-label';b.textContent=t;el.appendChild(b);if(c)el.appendChild(document.createTextNode(c))}})});
});
function init(){[].forEach.call(document.querySelectorAll('[data-ba]'),setup)}
init();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);
})();
