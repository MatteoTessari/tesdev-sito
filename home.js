/* Home: one rAF pass per scroll reads each section's progress and writes styles. Nothing runs on a timer. */
(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
function $(s,r){return (r||document).querySelector(s)}
function $$(s,r){return Array.prototype.slice.call((r||document).querySelectorAll(s))}
function cl(x){return x<0?0:x>1?1:x}
function ease(x){x=cl(x);return x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2}
function prog(el){var r=el.getBoundingClientRect(),span=el.offsetHeight-innerHeight;return span>0?cl(-r.top/span):0}

/* Il paese si accende: the fountain lights first (its position as a fraction of each source image). */
var lu=$('.lightup'),cam=$('.lu-cam'),dark=$('.lu-dark'),glow=$('.lu-glow'),txt=$('.lu-text'),bar=$('.lu-bar'),hint=$('.lu-hint'),pct=$('.lu-pct'),F;
function fountain(){var img=$('.lu-lit'),w=cam.clientWidth,h=cam.clientHeight,iw=img.naturalWidth||1600,ih=img.naturalHeight||1106;
 var mob=innerWidth<=760,fx=mob?.495:.578,fy=mob?.513:.506,s=Math.max(w/iw,h/ih);
 var x=w/2+(fx-.5)*iw*s,y=h/2+(fy-.5)*ih*s;
 return {x:x,y:y,max:Math.hypot(w,h),far:Math.max(Math.hypot(x,y),Math.hypot(w-x,y),Math.hypot(x,h-y),Math.hypot(w-x,h-y))}}

/* La strada: the orange line is inked by scroll, the lamp rides its tip, each shop lights when reached. */
var road=$('.road'),svgs=$$('.road-svg'),stops=$$('.stops li');
function visibleSvg(){return svgs.filter(function(s){return s.getBoundingClientRect().width>0})[0]}
function placeStops(){
 svgs.forEach(function(s){var pa=$('.road-ink',s),l=pa.getTotalLength();pa.style.strokeDasharray=l;pa.dataset.l=l});
 var svg=visibleSvg();if(!svg)return;
 var path=$('.road-ink',svg),L=+path.dataset.l,sb=svg.getBoundingClientRect(),mb=$('.road-map').getBoundingClientRect(),k=sb.width/svg.viewBox.baseVal.width;
 stops.forEach(function(li){var p=path.getPointAtLength(L*parseFloat(li.dataset.at));li.style.left=(sb.left-mb.left+p.x*k)+'px';li.style.top=(sb.top-mb.top+p.y*k)+'px'})}

/* La bobina: the strip slides sideways; the frame nearest the middle is the one in focus. */
var reel=$('.reel'),track=$('.reel-track'),figs=$$('.reel figure');

function frame(){
 if(lu&&F){var p=prog(lu),q=ease((p-.08)/.75),edge=F.max*.25,r=q*(F.far+edge+40)-edge;
  var m=q<=0?'none':'radial-gradient(circle at '+F.x+'px '+F.y+'px, transparent '+Math.max(0,r)+'px, #000 '+(r+edge)+'px)';
  dark.style.webkitMaskImage=m;dark.style.maskImage=m;dark.style.opacity=p>.95?0:1;
  var g=cl(p/.3)*(1-cl((p-.75)/.25));
  glow.style.background='radial-gradient(circle at '+F.x+'px '+F.y+'px, rgba(255,170,70,'+(.35*g).toFixed(3)+') 0, rgba(255,110,20,'+(.1*g).toFixed(3)+') '+(80+Math.max(0,r)*.5)+'px, transparent '+(160+Math.max(0,r)*.8)+'px)';
  cam.style.transform='scale('+(1.14-.14*ease(p)).toFixed(4)+')';
  txt.style.transform='translateY('+(-p*90).toFixed(1)+'px)';
  bar.style.transform='translateY('+((1-ease((p-.55)/.35))*35).toFixed(2)+'%)';
  bar.classList.toggle('on',p>.85);
  hint.style.opacity=1-cl(p/.08);
  pct.textContent=Math.round(q*100)+'%'}
 if(road){var t=cl((prog(road)-.05)/.85);
  svgs.forEach(function(s){var pa=$('.road-ink',s),l=+pa.dataset.l||0;if(!l)return;pa.style.strokeDashoffset=l*(1-t);
   var pt=pa.getPointAtLength(l*t),c=$('.road-lamp',s);c.setAttribute('cx',pt.x);c.setAttribute('cy',pt.y)});
  stops.forEach(function(li){li.classList.toggle('on',t>=parseFloat(li.dataset.at)-.01)})}
 if(reel&&figs.length){var u=prog(reel),a=figs[0],b=figs[figs.length-1];
  var c0=a.offsetLeft+a.offsetWidth/2,c1=b.offsetLeft+b.offsetWidth/2,mid=innerWidth/2;
  track.style.transform='translate3d('+(mid-(c0+(c1-c0)*u)).toFixed(1)+'px,0,0)';
  figs.forEach(function(f){var bb=f.getBoundingClientRect(),d=Math.abs(bb.left+bb.width/2-mid)/innerWidth,k=cl(1-d*1.8);
   f.style.opacity=(.35+.65*k).toFixed(3);f.style.transform='scale('+(.86+.14*k).toFixed(3)+')';f.style.filter=k>.92?'none':'saturate(.6) brightness(.8)'})}
}
var ticking=false;
function req(){if(!ticking){ticking=true;requestAnimationFrame(function(){ticking=false;frame()})}}
function layout(){F=fountain();placeStops();frame()}

if(reduce){placeStops();svgs.forEach(function(s){$('.road-ink',s).style.strokeDashoffset=0});stops.forEach(function(li){li.classList.add('on')});addEventListener('resize',placeStops);return}
addEventListener('scroll',req,{passive:true});
addEventListener('resize',layout);
var im=$('.lu-lit');if(!im.complete)im.addEventListener('load',layout);
layout();
window.__homeFrame=layout;
})();
