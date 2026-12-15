(function(){var SC={'saas-design-system':'cathlab','daysheet-app':'nightroad','martial-arts-digital-strategy':'dojang','ux-wireframe-relaunch':'hospital','small-biz-site':'cabin','onboarding-training':'faxdesk'};function run(){var slug=location.pathname.split('/').filter(Boolean).pop(),art=document.querySelector('.case-hero_art'),lib=document.getElementById('mc-inset-library');if(art&&lib&&SC[slug]&&!art.querySelector('.case-card_inset')){var n=lib.content.querySelector('[data-scene="'+SC[slug]+'"]');if(n)art.appendChild(n.cloneNode(true))}}if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',run);else run()})();(function(){[].forEach.call(document.querySelectorAll('.case-prose figure.w-richtext-figure-type-video'),function(f){var p=parseFloat(f.style.paddingBottom);if(!(p>0))return;f.style.setProperty('--ratio','100 / '+p);f.style.setProperty('--ratio-n',(100/p).toFixed(4));f.classList.toggle('is-portrait',p>100)})})();(function(){
var groups=[];
function cap(f){var c=f.querySelector('figcaption');return c&&c.textContent.trim()?c:null}
function isImg(el){return el&&el.tagName==='FIGURE'&&el.classList.contains('w-richtext-figure-type-image')&&el.querySelector('img')}
function find(){
[].forEach.call(document.querySelectorAll('.case-prose'),function(rt){
var run=[];
var flush=function(){if(run.length>1)groups.push(run);run=[]};
[].forEach.call(rt.children,function(el){
if(!isImg(el)){flush();return}
run.push(el);
if(cap(el))flush();
});
flush();
});
groups.forEach(function(g,gi){
var c=cap(g[g.length-1]);
g.forEach(function(f,i){
f.classList.add('is-grouped');
if(i===0)f.classList.add('is-group-first');
if(i===g.length-1)f.classList.add('is-group-last');
var img=f.querySelector('img');
img.setAttribute('data-group',gi);img.setAttribute('data-group-index',i);
var lbl=img.alt?'Enlarge image: '+img.alt:'Enlarge image';
img.setAttribute('aria-label',lbl+' ('+(i+1)+' of '+g.length+')');
});
g.caption=c?c.textContent.trim():'';
});
}
var V,stage,vimg,capEl,prev,next,dots,cur=null,refocus=null,busy=false,swallow=0;
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
var EASE='cubic-bezier(.22,1,.36,1)',DUR=340;
function chev(d){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+(d<0?'M14.5 5.5 8 12l6.5 6.5':'M9.5 5.5 16 12l-6.5 6.5')+'" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>'}
function has(d){return cur&&cur.i+d>=0&&cur.i+d<groups[cur.g].length}
function build(){
V=document.querySelector('.rte-image-viewer');if(!V)return false;
if(V.querySelector('.rte-image-viewer__nav'))return true;
stage=V.querySelector('.rte-image-viewer__stage');vimg=V.querySelector('.rte-image-viewer__image');capEl=V.querySelector('.rte-image-viewer__caption');
var mk=function(d){var b=document.createElement('button');b.type='button';b.className='rte-image-viewer__nav '+(d<0?'is-prev':'is-next');b.setAttribute('aria-label',d<0?'Previous image':'Next image');b.innerHTML=chev(d);
b.addEventListener('pointerdown',function(e){e.stopPropagation()});
b.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();go(d,true)});V.appendChild(b);return b};
prev=mk(-1);next=mk(1);
dots=document.createElement('div');dots.className='rte-image-viewer__dots';dots.setAttribute('role','group');
capEl.parentNode.insertBefore(dots,capEl);
V.addEventListener('click',function(e){if(Date.now()<swallow){e.preventDefault();e.stopPropagation()}},true);
var trk=false,sx=0,sy=0,st=0,multi=false,edgeL=false,edgeR=false,zoomed=false,down=0,drag=false,dx=0;
V.addEventListener('pointerdown',function(e){
if(!cur||busy)return;if(e.target.closest&&e.target.closest('button,input'))return;
trk=true;down++;if(down>1){multi=true;release(0);return}
multi=false;drag=false;dx=0;sx=e.clientX;sy=e.clientY;st=Date.now();
var r=vimg.getBoundingClientRect(),vw=window.innerWidth;
zoomed=vimg.classList.contains('is-zoomed')||r.width>vw+2;
edgeR=r.right<=vw+2;edgeL=r.left>=-2;
},true);
V.addEventListener('pointermove',function(e){
if(!trk||!cur||busy||down!==1||multi||zoomed)return;
var mx=e.clientX-sx,my=e.clientY-sy;
if(!drag){if(Math.abs(mx)>8&&Math.abs(mx)>Math.abs(my)*1.2)drag=true;else return}
dx=mx;var d=dx<0?1:-1;
vimg.style.transition='none';vimg.style.translate=(has(d)?dx:dx*.3)+'px 0';
},true);
var up=function(e){
if(!trk||!cur){down=0;trk=false;return}down=Math.max(0,down-1);if(down>0)return;trk=false;
if(multi){release(0);return}
var mx=e.clientX-sx,my=e.clientY-sy,fast=Date.now()-st<300;
var swipe=Math.abs(mx)>=(fast?40:72)&&Math.abs(mx)>Math.abs(my)*1.2;
if(swipe||drag)swallow=Date.now()+400;
if(!swipe){if(drag)release(0);return}
var d=mx<0?1:-1;
if(zoomed&&!(d>0?edgeR:edgeL))return;
if(!has(d)){release(0);return}
go(d,false);
};
V.addEventListener('pointerup',up,true);
V.addEventListener('pointercancel',function(){down=0;trk=false;multi=true;release(0)},true);
return true;
}
function release(){if(!vimg||!vimg.style.translate)return;vimg.style.transition=calm?'none':'translate 240ms '+EASE;vimg.style.translate='0px 0px';setTimeout(function(){vimg.style.transition='';vimg.style.translate=''},calm?0:260)}
function imgAt(g,i){return groups[g][i].querySelector('img')}
function show(img){
if(!build())return;
var g=img.getAttribute('data-group');
if(g===null||!groups[+g]){cur=null;V.classList.remove('is-group');return}
g=+g;var i=+img.getAttribute('data-group-index'),G=groups[g],n=G.length;
cur={g:g,i:i};V.classList.add('is-group');
if(!(capEl.textContent||'').trim()&&G.caption)capEl.textContent=G.caption;
dots.setAttribute('aria-label','Image '+(i+1)+' of '+n);
var h='';for(var k=0;k<n;k++)h+='<button type="button" class="rte-image-viewer__dot'+(k===i?' is-current':'')+'" data-k="'+k+'" aria-label="Image '+(k+1)+' of '+n+'"'+(k===i?' aria-current="true"':'')+'></button>';
dots.innerHTML=h;
[].forEach.call(dots.children,function(b){b.addEventListener('pointerdown',function(e){e.stopPropagation()});b.addEventListener('click',function(e){e.stopPropagation();jump(+b.getAttribute('data-k'),true)})});
prev.disabled=i===0;next.disabled=i===n-1;
var r=refocus;refocus=null;
if(r==='prev')(prev.disabled?next:prev).focus();else if(r==='next')(next.disabled?prev:next).focus();else if(r==='dot'){var c=dots.querySelector('.is-current');if(c)c.focus()}
}
function slideOut(dir){
var r=vimg.getBoundingClientRect();if(!r.width)return;
var gh=vimg.cloneNode(false);gh.removeAttribute('id');gh.className='rte-image-viewer__ghost';gh.setAttribute('aria-hidden','true');gh.alt='';
gh.style.cssText='position:fixed;left:'+r.left+'px;top:'+r.top+'px;width:'+r.width+'px;height:'+r.height+'px;margin:0;transform:none;translate:0 0;transition:translate '+DUR+'ms '+EASE+',opacity '+DUR+'ms ease';
V.appendChild(gh);void gh.offsetWidth;
gh.style.translate=(dir>0?-1:1)*(window.innerWidth*.9)+'px 0';gh.style.opacity='.4';
setTimeout(function(){gh.remove()},DUR+60);
}
function slideIn(dir){
var from=(dir>0?1:-1)*window.innerWidth*.9,done=false;
vimg.classList.add('is-paging-in');vimg.style.transition='none';vimg.style.translate=from+'px 0';
var go=function(){if(done)return;done=true;void vimg.offsetWidth;
vimg.style.transition='';vimg.style.translate='0px 0px';
setTimeout(function(){vimg.classList.remove('is-paging-in');vimg.style.translate='';busy=false},DUR+40);
};
if(vimg.complete&&vimg.naturalWidth)go();else{vimg.addEventListener('load',go,{once:true});setTimeout(go,1200)}
}
function jump(k,keepFocus){
if(!cur||busy)return;var G=groups[cur.g],n=G.length;if(k<0||k>=n||k===cur.i)return;
var dir=k>cur.i?1:-1,t=imgAt(cur.g,k),fb=document.activeElement;
refocus=keepFocus&&fb?(fb===prev?'prev':fb===next?'next':fb.classList.contains('rte-image-viewer__dot')?'dot':null):null;
if(!calm){busy=true;slideOut(dir)}
try{t.focus({preventScroll:true})}catch(e){}
t.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,view:window}));
if(!calm)slideIn(dir);else{vimg.style.translate=''}
}
function go(d,keepFocus){if(cur)jump(cur.i+d,keepFocus)}
window.addEventListener('click',function(e){
var img=e.target&&e.target.closest&&e.target.closest('.w-richtext img');
if(!img||img.closest('a'))return;
if(V&&!V.classList.contains('is-open')){cur=null;return}
requestAnimationFrame(function(){if(document.querySelector('.rte-image-viewer.is-open'))show(img)});
});
document.addEventListener('keydown',function(e){
if(e.key!=='Enter'&&e.key!==' ')return;
var img=e.target;if(!img.matches||!img.matches('.w-richtext img'))return;
requestAnimationFrame(function(){if(document.querySelector('.rte-image-viewer.is-open'))show(img)});
});
document.addEventListener('keydown',function(e){
if(!cur||!V||!V.classList.contains('is-open'))return;
if(e.target&&e.target.matches&&e.target.matches('input'))return;
if(e.key==='ArrowRight'){e.preventDefault();go(1,false)}
else if(e.key==='ArrowLeft'){e.preventDefault();go(-1,false)}
});
function init(){find();build()}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
(function(){
function init(){
[].forEach.call(document.querySelectorAll('.case-prose .w-embed,.case-prose [data-rt-embed-type]'),function(w){
var f=w.querySelector('iframe');if(!f||w.classList.contains('case-embed'))return;
w.classList.add('case-embed');
var fr=f.parentElement;if(fr===w){fr=document.createElement('div');w.insertBefore(fr,f);fr.appendChild(f)}
fr.classList.add('case-embed_frame');
var h=document.createElement('div');h.className='case-embed_handle';h.tabIndex=0;h.title='Drag to resize';
h.setAttribute('role','separator');h.setAttribute('aria-orientation','horizontal');
h.setAttribute('aria-label','Resize the '+(f.title||'embedded prototype')+' frame');
h.innerHTML='<span class="case-embed_grip" aria-hidden="true"></span>';
fr.parentNode.insertBefore(h,fr.nextSibling);
var MIN=320,max=function(){return Math.max(MIN+200,Math.min(1600,Math.round(innerHeight*1.4)))},
cur=function(){return Math.round(fr.getBoundingClientRect().height)},
set=function(v){v=Math.max(MIN,Math.min(max(),Math.round(v)));fr.style.setProperty('--embed-h',v+'px');h.setAttribute('aria-valuenow',v);h.setAttribute('aria-valuetext',v+' pixels tall')};
h.setAttribute('aria-valuemin',MIN);h.setAttribute('aria-valuemax',max());h.setAttribute('aria-valuenow',cur());
var sy=0,sh=0,id=null;
h.addEventListener('pointerdown',function(e){if(e.button>0)return;e.preventDefault();id=e.pointerId;sy=e.clientY;sh=cur();try{h.setPointerCapture(id)}catch(x){}w.classList.add('is-resizing')});
h.addEventListener('pointermove',function(e){if(e.pointerId===id)set(sh+e.clientY-sy)});
var end=function(e){if(e.pointerId!==id)return;id=null;w.classList.remove('is-resizing')};
h.addEventListener('pointerup',end);h.addEventListener('pointercancel',end);
h.addEventListener('keydown',function(e){var k=e.key,s=e.shiftKey?160:40,v=cur(),n=k==='ArrowDown'?v+s:k==='ArrowUp'?v-s:k==='PageDown'?v+240:k==='PageUp'?v-240:k==='Home'?MIN:k==='End'?max():null;if(n===null)return;e.preventDefault();set(n)});
});
}
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();