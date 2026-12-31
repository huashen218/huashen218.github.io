{
 const buttons=[...document.querySelectorAll('[data-event]')];
 buttons.forEach(el=>el.onclick=()=>buttons.forEach(btn=>{
   btn.setAttribute('aria-pressed',btn===el);
   document.getElementById(btn.getAttribute('aria-controls')).hidden=btn!==el;
 }));
 document.querySelectorAll('[data-figure]').forEach(btn=>{
   const dlg=document.getElementById('fig-'+btn.dataset.figure);
   const zoom=dlg.querySelector('[data-zoom]');
   btn.onclick=()=>dlg.showModal();
   dlg.onclick=e=>{if(e.target===dlg)dlg.close()};
   zoom.onclick=()=>zoom.setAttribute('aria-pressed',zoom.getAttribute('aria-pressed')!=='true');
   dlg.onclose=()=>zoom.setAttribute('aria-pressed','false');
 });
}
