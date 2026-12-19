'use strict';
(() => {
 const deck=document.getElementById('work');
 if(!deck)return;
 const triggers=[...deck.querySelectorAll('.project-trigger')];
 const show=(b,open)=>{
  b.setAttribute('aria-expanded',String(open));
  document.getElementById(b.getAttribute('aria-controls')).hidden=!open;
  b.closest('.project-tile').classList.toggle('is-open',open);
 };
 triggers.forEach(b=>b.addEventListener('click',()=>{
  const open=b.getAttribute('aria-expanded')!=='true';
  triggers.forEach(t=>show(t,t===b&&open));
 }));
 deck.addEventListener('keydown',e=>{
  if(e.key!=='Escape')return;
  const b=e.target.closest('.project-tile')?.querySelector('.project-trigger[aria-expanded=true]');
  if(b){show(b,false);b.focus();}
 });
 function jump(){
  const b=triggers.find(t=>'#'+t.closest('.project-tile').id===location.hash);
  if(b)triggers.forEach(t=>show(t,t===b));
 }
 window.addEventListener('hashchange',jump);jump();
})();
