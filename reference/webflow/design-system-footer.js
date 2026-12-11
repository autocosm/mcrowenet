/* Webflow /design-system page: closing embed, script.
 * Raw copy for reference; the live port is css/pages/design-system.css
 * and js/pages/design-system.js. */
(function(){
var $=function(s,c){return(c||document).querySelector(s)},$$=function(s,c){return[].slice.call((c||document).querySelectorAll(s))};
var toast=$('[data-toast]'),tm;function say(m){if(!toast)return;toast.textContent=m;toast.classList.add('is-visible');clearTimeout(tm);tm=setTimeout(function(){toast.classList.remove('is-visible')},2400)}
function copy(text,label){function done(){say(label||('Copied '+(text.length>40?'to clipboard':text)))}function fb(){var t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{document.execCommand('copy');done()}catch(e){}document.body.removeChild(t)}if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(text).then(done,fb);else fb()}
var lib=$('#mc-broll-library');
$$('[data-broll-slot]').forEach(function(s){var k=s.getAttribute('data-broll-slot'),n=lib&&lib.content.querySelector('[data-scene="'+k+'"]');if(n){var c=n.cloneNode(true);s.parentNode.replaceChild(c,s)}});
$$('script[data-json-for]').forEach(function(s){var p=document.getElementById(s.getAttribute('data-json-for'));try{p.textContent=JSON.stringify(JSON.parse(s.textContent),null,2)}catch(e){p.textContent=s.textContent}});
document.addEventListener('click',function(e){var c=e.target.closest('[data-copy]');if(c){copy(c.getAttribute('data-copy'));return}
var j=e.target.closest('[data-copy-from]');if(j){copy($('#'+j.getAttribute('data-copy-from')).textContent,'JSON copied');return}
var s=e.target.closest('[data-copy-svg]');if(s){var src=$('.ds-page [data-scene="'+s.getAttribute('data-copy-svg')+'"]')||(lib&&lib.content.querySelector('[data-scene="'+s.getAttribute('data-copy-svg')+'"]'));if(!src)return;var svg=src.cloneNode(true);svg.setAttribute('xmlns','http://www.w3.org/2000/svg');svg.setAttribute('width','600');svg.setAttribute('height','360');svg.removeAttribute('class');svg.removeAttribute('aria-hidden');svg.removeAttribute('focusable');var defs=$('.svg-defs defs');if(defs)svg.insertBefore(defs.cloneNode(true),svg.firstChild);copy('<?xml version="1.0" encoding="UTF-8"?>\n'+svg.outerHTML,'SVG copied. Save it as a .svg file.')}});
$$('[data-copy]').forEach(function(c){c.setAttribute('role','button');c.setAttribute('tabindex','0');c.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();c.click()}})});
var lens=$('[data-demo-lens]');if(lens){var counts={'All work':'','Design systems':'3 of 6 case studies show design systems work.','User experience':'4 of 6 case studies show user experience work.','Content design':'4 of 6 case studies show content design work.'};
$$('.chip',lens).forEach(function(ch){ch.addEventListener('click',function(){$$('.chip',lens).forEach(function(o){var on=o===ch;o.classList.toggle('is-active',on);o.setAttribute('aria-pressed',on)});var r=$('.lens_result',lens);if(r)r.textContent=counts[ch.textContent.trim()]||''})})}
var dt=$('[data-demo-toast]');if(dt)dt.addEventListener('click',function(){say('Dark theme, matching your system')});
var nav=$('.ds-nav'),calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;function centerInNav(a){if(!nav||window.innerWidth>1080||nav.scrollWidth<=nav.clientWidth)return;var l=a.offsetLeft-(nav.clientWidth-a.offsetWidth)/2;l=Math.max(0,Math.min(l,nav.scrollWidth-nav.clientWidth));if(Math.abs(nav.scrollLeft-l)<2)return;if(nav.scrollTo)nav.scrollTo({left:l,behavior:calm?'auto':'smooth'});else nav.scrollLeft=l}
var PARENT={principles:'conventions',accents:'color',radius:'spacing',elevation:'spacing','wf-classes':'wf-variables',data:'wf-code'};
if('IntersectionObserver' in window&&nav){var links=$$('a',nav),cur=null;var io=new IntersectionObserver(function(es){es.forEach(function(e){if(!e.isIntersecting)return;var id=PARENT[e.target.id]||e.target.id;if(id===cur)return;cur=id;links.forEach(function(a){var on=a.getAttribute('href')==='#'+cur;a.classList.toggle('is-current',on);if(on){a.setAttribute('aria-current','location');centerInNav(a)}else a.removeAttribute('aria-current')})})},{rootMargin:'-20% 0px -70% 0px'});links.map(function(a){return a.getAttribute('href').slice(1)}).concat(Object.keys(PARENT)).forEach(function(id){var el=document.getElementById(id);if(el)io.observe(el)})}
var wraps=$$('.ds-table-wrap');wraps.forEach(function(w){var tb=$('.ds-table',w);if(!tb)return;var h=$$('thead th',tb).map(function(th){return th.textContent.trim()});$$('tbody tr',tb).forEach(function(tr){[].forEach.call(tr.children,function(td,i){if(h[i]&&!td.hasAttribute('data-label'))td.setAttribute('data-label',h[i])})})});
function fitTables(){wraps.forEach(function(w){w.classList.remove('is-stacked')});wraps.forEach(function(w){if(window.innerWidth<768||w.scrollWidth>w.clientWidth+1)w.classList.add('is-stacked')})}var fitT;fitTables();window.addEventListener('resize',function(){clearTimeout(fitT);fitT=setTimeout(fitTables,120)});window.addEventListener('load',fitTables);if(document.fonts&&document.fonts.ready)document.fonts.ready.then(fitTables);
})();(function () {
var box = document.querySelector('[data-hue-demo]'); if (!box) return;
var range = box.querySelector('[data-hue-range]'), out = box.querySelector('[data-hue-out]'), rep = box.querySelector('[data-hue-contrast]');
function lin(L, C, H) { var h = H * Math.PI / 180, a = C * Math.cos(h), b = C * Math.sin(h);
var l = Math.pow(L + 0.3963377774 * a + 0.2158037573 * b, 3), m = Math.pow(L - 0.1055613458 * a - 0.0638541728 * b, 3), s = Math.pow(L - 0.0894841775 * a - 1.2914855480 * b, 3);
return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s, -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s].map(function (c) { return Math.min(1, Math.max(0, c)); }); }
function hexLin(hx) { return [1, 3, 5].map(function (i) { var c = parseInt(hx.substr(i, 2), 16) / 255; return c <= 0.04045 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4); }); }
function Y(c) { return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; }
function ratio(a, b) { var x = Y(a), y = Y(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); }
function dark() { return document.documentElement.classList.contains('u-theme-dark'); }
function set(h) {
h = Math.round(+h) % 360; box.style.setProperty('--hue', h); range.value = h; out.textContent = h + '°';
var d = dark(), ink = d ? lin(0.85, 0.11, h) : lin(0.47, 0.12, h), soft = d ? lin(0.25, 0.04, h) : lin(0.965, 0.022, h), surf = hexLin(d ? '#111820' : '#FCFEFF');
rep.innerHTML = 'At ' + h + '° in the ' + (d ? 'dark' : 'light') + ' theme: accent text on surface <b>' + ratio(ink, surf).toFixed(2) + ':1</b>, on soft <b>' + ratio(ink, soft).toFixed(2) + ':1</b>. Both need 4.5.';
[].forEach.call(box.querySelectorAll('[data-hue-set]'), function (b) { b.classList.toggle('is-active', Math.round(+b.getAttribute('data-hue-set')) === h); });
}
range.addEventListener('input', function () { set(range.value); });
[].forEach.call(box.querySelectorAll('[data-hue-set]'), function (b) { b.addEventListener('click', function () { set(b.getAttribute('data-hue-set')); }); });
var mo = new MutationObserver(function () { set(range.value); }); mo.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
set(range.value);
})();
