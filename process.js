(() => {
 const track = document.querySelector('.process-tabs');
 if (!track) return;
 const buttons = [...track.querySelectorAll('[role=tab]')];
 const panels = buttons.map(tab => document.getElementById(tab.getAttribute('aria-controls')));
 if (!panels.every(Boolean)) return;
 function select(index, focus=false) {
  buttons.forEach((tab,i) => {
   tab.setAttribute('aria-selected', String(index===i));
   tab.tabIndex = index===i ? 0 : -1;
   panels[i].hidden = index!==i;
  });
  if (focus) buttons[index].focus();
 }
 buttons.forEach((tab,i) => {
  tab.addEventListener('click', () => select(i));
  tab.addEventListener('keydown', e => {
   const n = buttons.length;
   const dest = {ArrowLeft:(i+n-1)%n, ArrowRight:(i+1)%n, Home:0, End:n-1}[e.key];
   if (dest===undefined) return;
   e.preventDefault(); select(dest,true);
  });
 });
 select(0);
 track.hidden = false;
})();
