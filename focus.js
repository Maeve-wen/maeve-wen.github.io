'use strict';
const $=id=>document.getElementById(id);
const viewAssets={"mesh-lumbar-pink.webp":"/assets/preview/mesh-lumbar-pink-1040.webp","mesh-lumbar-gray.webp":"/assets/preview/mesh-lumbar-gray-1040.webp","game-0.webp":"/assets/preview/game-0-1240.webp","ks-scene-rgb.webp":"/assets/ks-scene-rgb.webp","chair-3.webp":"/assets/preview/chair-3-1240.webp","ui-hi-10.webp":"/assets/ui-hi-10.webp","flow-lo-40.webp":"/assets/flow-lo-40.webp"};
function setPreview(a,im,file){im.removeAttribute('srcset');im.removeAttribute('sizes');im.src=viewAssets[file]??'/assets/'+file;a.href='/assets/'+file;}
const limited=matchMedia('(prefers-reduced-motion: reduce)');
const portrait=$('portrait');
if(portrait){
 const mode=$('portrait-mode');
 mode.addEventListener('click',()=>mode.setAttribute('aria-pressed',String(portrait.classList.toggle('spectrum'))));
 if(matchMedia('(hover:hover) and (pointer:fine)').matches){
   portrait.addEventListener('pointermove',e=>{
     if(limited.matches)return;
     const r=portrait.getBoundingClientRect(), x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;
     portrait.style.setProperty('--px',x*100+'%');portrait.style.setProperty('--py',y*100+'%');
     portrait.style.setProperty('--rx',(.5-y)*8+'deg');portrait.style.setProperty('--ry',(x-.5)*11+'deg');
   },{passive:true});
   portrait.addEventListener('pointerleave',()=>['--px','--py','--rx','--ry'].forEach(k=>portrait.style.removeProperty(k)));
 }
}
if($('frame-data')){
 const data=JSON.parse($('frame-data').textContent), tabs=[...document.querySelectorAll('[data-frame]')];
 const preview=$('frame-zoom'), image=preview.querySelector('img');
 let current=0;
 function show(index,focus){
   current=(index+data.length)%data.length;const [file,title,kicker,note,path]=data[current];
   setPreview(preview,image,file+'.webp');image.alt=title;
   $('frame-title').textContent=title;$('frame-kicker').textContent=kicker;$('frame-note').textContent=note;$('frame-case').href=path;
   $('frame-count').textContent=String(1+current).padStart(2,'0')+' / '+String(data.length).padStart(2,'0');
   tabs.forEach((tab,i)=>tab.setAttribute('aria-pressed',String(i===current)));
   if(focus)tabs[current].focus();
 }
 tabs.forEach((tab,i)=>tab.addEventListener('click',()=>show(i,false)));
 $('prev-frame').addEventListener('click',()=>show(current-1,false));
 $('next-frame').addEventListener('click',()=>show(current+1,false));
 $('frame-tabs').addEventListener('keydown',e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(current+(e.key==='ArrowLeft'?-1:1),true)}});
}
const colors=[...document.querySelectorAll('[data-color]')];
colors.forEach(b=>b.addEventListener('click',()=>{
 const k=b.dataset.color,n=k==='pink'?'粉款':'灰款',a=$('mesh-zoom'),im=a.querySelector('img');
 setPreview(a,im,'mesh-lumbar-'+k+'.webp');im.alt=n+'腰靠卖点图';$('mesh-label').textContent=n+' · 腰靠卖点';
 colors.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
}));
const ui=[...document.querySelectorAll('[data-ui-tab]')];
ui.forEach(b=>b.addEventListener('click',()=>{
 const k=b.dataset.uiTab;
 ui.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 document.querySelectorAll('[data-ui-panel]').forEach(x=>{x.hidden=x.dataset.uiPanel!==k});
}));
const viewer=$('viewer'), vimg=$('view-image'), vlab=$('view-label');
if(viewer&&typeof viewer.showModal==='function'){
 let zoomRevision=0;
 viewer.addEventListener('close',()=>{if(!viewer.open){zoomRevision++;vimg.removeAttribute('src');}});

 document.querySelectorAll('.zoom').forEach(a=>a.addEventListener('click',e=>{
  if(e.button||e.metaKey||e.ctrlKey||e.altKey||e.shiftKey)return;
  e.preventDefault();const alt=a.querySelector('img')?.alt??'作品大图';
  const previewImage=a.querySelector('img'), revision=++zoomRevision, full=a.href;
  const thumb=previewImage?.currentSrc||previewImage?.src;
  vimg.src=thumb||full;vimg.alt=alt;vlab.textContent=alt;viewer.showModal();viewer.scrollTop=0;
  if(thumb&&thumb!==full){
    const hd=new Image();hd.decoding='async';hd.src=full;
    hd.decode().then(()=>{if(viewer.open&&zoomRevision===revision)vimg.src=full;},()=>{});
  }
 }));
 $('view-close').addEventListener('click',()=>viewer.close());
 viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
}
let updateQueued=false;
function update(){updateQueued=false;const h=document.documentElement.scrollHeight-innerHeight;document.documentElement.style.setProperty('--progress',Math.max(0,Math.min(1,h>0?scrollY/h:0)))}
function tick(){if(!updateQueued){updateQueued=true;requestAnimationFrame(update)}}
window.addEventListener('scroll',tick,{passive:true});window.addEventListener('resize',tick,{passive:true});tick();
