/* Case page: card data from references (2026-12-08). Runs before e4 (pager) and the switcher dot script.
Years <- Which job? dates, Accent <- Color (Semantic colors; hue fallback) */
(function(){
var Q=function(s,c){return[].slice.call((c||document).querySelectorAll(s))},
E=function(x){return!x||x.classList.contains('w-dyn-bind-empty')||!x.textContent.trim()},
T=function(x){return E(x)?'':x.textContent.trim()},
YR=function(x){var m=T(x).match(/\b(19|20)\d{2}\b/);return m?+m[0]:0},
COLOR=/^(#[0-9a-f]{3,8}|rgba?\(|hsla?\(|oklch\()/i;
function tones(box){var tn=box.querySelector('[data-tones]'),h=parseFloat(T(box.querySelector('[data-hue]'))),
a=tn&&(tn.getAttribute('data-accent')||'').trim(),b=tn&&(tn.getAttribute('data-accent-hi')||'').trim();
if(!COLOR.test(a||''))a=isNaN(h)?'':'oklch(0.57 0.195 '+h+')';if(!COLOR.test(b||''))b=isNaN(h)?'':'oklch(0.85 0.16 '+h+')';return[a,b]}
Q('[data-hc]').forEach(function(h){
var s=0,e=0,open=false;
Q('[data-card-jobs] .w-dyn-item',h).forEach(function(j){var a=YR(j.querySelector('[data-job="start"]')),b=YR(j.querySelector('[data-job="end"]'));if(a&&(!s||a<s))s=a;if(b&&b>e)e=b;if(a&&!b)open=true});
var y=h.querySelector('[data-hc-years]');if(y)y.textContent=s?(open?s+'–present':(e&&e!==s?s+'–'+e:String(s))):'';
var t=tones(h),ac=h.querySelector('[data-hc-accent]'),hi=h.querySelector('[data-hc-accent-hi]');if(ac)ac.textContent=t[0];if(hi)hi.textContent=t[1]});
Q('.case-switch_link').forEach(function(a){var t=tones(a);if(t[0])a.setAttribute('data-accent',t[0]);if(t[1])a.setAttribute('data-accent-hi',t[1])});
})();