'use strict';
(() => {
 const stage=document.getElementById('chair-stage'); if(!stage)return;
 const cards=[...stage.querySelectorAll('.orbit-card')], n=cards.length;
 const links=cards.map(c=>c.querySelector('a')), imgs=cards.map(c=>c.querySelector('img'));
 const play=document.getElementById('orbit-play'), live=document.getElementById('orbit-live');
 const count=document.getElementById('orbit-count'), reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const viewer=document.getElementById('viewer');
 let position=0, frame=0, visible=false, paused=reduce.matches, last=0, resumeAt=0, tween=null;
 let width=stage.clientWidth, cardWidth=cards[0].offsetWidth, press=null, draggedUntil=0;
 let selected=-1, hovered=null;
 const wrap=i=>((i%n)+n)%n;
 const quality=i=>{const im=imgs[wrap(i)];if(im.dataset.full){im.src=im.dataset.full;delete im.dataset.full;}};
 function draw(p){
  position=p;
  const tight=width<560;
  const radius=Math.max(0,Math.min(width*.425,width/2-cardWidth*.39));
  const rise=Math.min(tight?49:76,stage.clientHeight*.148);
  cards.forEach((c,i)=>{
   // One closed ellipse. The rear arc remains visible and never jumps across the stage.
   const theta=(i-p)*2*Math.PI/n;
   const side=Math.sin(theta), front=Math.cos(theta), depth=(front+1)/2;
   const x=radius*side, y=rise*(front-.61);
   const tilt=-side*(8+7*depth);
   const scale=.66+.34*depth;
   const rear=Math.max(0,(.72-depth)/.72);
   c.style.setProperty('--x',x.toFixed(1)+'px');
   c.style.setProperty('--y',y.toFixed(1)+'px');
   c.style.setProperty('--lean',tilt.toFixed(1)+'deg');
   c.style.setProperty('--scale',scale.toFixed(3));
   c.style.setProperty('--shade',(.025+.54*rear).toFixed(3));
   c.style.setProperty('--soft',((tight?2.6:4.5)*rear**1.16).toFixed(2)+'px');
   c.style.setProperty('--caption-align',side>.35?'right':'left');
   c.style.setProperty('--layer',String(30+Math.round(depth*800)));
   c.dataset.back=String(front<-.15);
  });
 }

 function mark(manual=false){
  const i=wrap(Math.round(position));
  if(i===selected)return;
  selected=i;
  live.setAttribute('aria-live',manual?'polite':'off');
  live.textContent=cards[i].querySelector('strong').textContent;
  count.textContent=String(i+1).padStart(2,'0')+' / '+String(n).padStart(2,'0');
  links.forEach((a,j)=>{a.tabIndex=j===i?0:-1;if(j===i)a.setAttribute('aria-current','true');else a.removeAttribute('aria-current');});
  quality(i);quality(i-1);quality(i+1);
 }
 const hasKeyboardFocus=()=>stage.contains(document.activeElement)&&document.activeElement.matches(':focus-visible');
 const canRun=()=>visible&&!document.hidden&&!viewer?.open;
 function trigger(){
  if(!frame&&canRun())frame=requestAnimationFrame(tick);
 }
 function tick(t){
  frame=0;
  if(!canRun()){last=0;return;}
  const dt=last?Math.min(t-last,45):0;
  last=t;
  if(tween){
   const u=Math.min(1,(t-tween.t)/tween.time);
   const ease=1-(1-u)**3;
   draw(tween.from+(tween.to-tween.from)*ease);mark(true);
   if(u===1){
    if(tween.focus)links[selected].focus({preventScroll:true});
    tween=null;
   }
  }else if(!paused&&!hovered&&!press&&!hasKeyboardFocus()&&t>=resumeAt){
   draw(wrap(position+dt/2250));mark();
  }
  trigger();
 }
 function move(to){
  const now=performance.now();
  const focus=hasKeyboardFocus();
  resumeAt=now+1050;
  if(reduce.matches){tween=null;draw(to);mark(true);if(focus)links[selected].focus({preventScroll:true});}
  else tween={from:position,to,t:now,time:460,focus};
  trigger();
 }
 function step(offset){move(Math.round(tween?.to??position)+offset);}
 function setHover(a){
  if(a===hovered)return;
  hovered?.removeAttribute('data-active-hover');
  hovered=a;
  hovered?.setAttribute('data-active-hover','true');
 }
 function setPlay(){play.textContent=paused?'播放':'暂停';}
 stage.classList.add('js-orbit');draw(0);setPlay();
 new ResizeObserver(()=>{width=stage.clientWidth;cardWidth=cards[0].offsetWidth;draw(position);}).observe(stage);
 new IntersectionObserver(([e])=>{
  visible=e.isIntersecting;
  if(visible){mark();trigger();}
  else{setHover(null);last=0;}
 },{threshold:.12}).observe(stage);
 reduce.addEventListener('change',e=>{if(e.matches){paused=true;if(tween){draw(tween.to);tween=null;mark();}setPlay();}trigger();});
 play.addEventListener('click',()=>{paused=!paused;setPlay();if(!paused){setHover(null);resumeAt=0;trigger();}});
 document.getElementById('orbit-prev').addEventListener('click',()=>step(-1));
 document.getElementById('orbit-next').addEventListener('click',()=>step(1));
 document.addEventListener('visibilitychange',()=>{last=0;trigger();});
 viewer?.addEventListener('close',()=>{resumeAt=performance.now()+400;trigger();});
 stage.addEventListener('pointerleave',()=>setHover(null));
 // Do not pause on pointerenter: scrolling the section under an idle cursor should start playback.
 stage.addEventListener('pointermove',e=>{
  if(e.pointerType==='mouse'&&!press&&!tween)setHover(e.target.closest('[data-orbit-card]'));
 },{passive:true});
 document.getElementById('orbit').addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();step(e.key==='ArrowRight'?1:-1);
 });
 stage.addEventListener('dragstart',e=>e.preventDefault());
 stage.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0)return;
  tween=null;
  setHover(null);
  press={id:e.pointerId,x:e.clientX,y:e.clientY,origin:position,drag:false};
 });
 window.addEventListener('pointermove',e=>{
  if(!press||e.pointerId!==press.id)return;
  const dx=e.clientX-press.x,dy=e.clientY-press.y;
  if(!press.drag&&Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)){
   press.drag=true;
   stage.classList.add('is-dragging');
  }
  if(press.drag){draw(press.origin-dx/Math.max(90,cardWidth*.8));mark();}
 },{passive:true});
 function release(e){
  if(!press||e.pointerId!==press.id)return;
  if(press.drag){draggedUntil=performance.now()+300;move(Math.round(position));}
  press=null;
  stage.classList.remove('is-dragging');
  trigger();
 }
 window.addEventListener('pointerup',release);
 window.addEventListener('pointercancel',release);
 stage.addEventListener('click',e=>{
  const a=e.target.closest('[data-orbit-card]');if(!a)return;
  if(performance.now()<draggedUntil){e.preventDefault();e.stopImmediatePropagation();return;}
  if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
  const i=links.indexOf(a), current=wrap(Math.round(position));
  if(i===current)return;
  e.preventDefault();e.stopImmediatePropagation();
  let d=wrap(i-current);if(d>n/2)d-=n;
  move(Math.round(position)+d);
 },true);
})();
