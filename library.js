{
 const input=document.querySelector('.tools input'),output=document.querySelector('output');
 const sections=[...document.querySelectorAll('[data-collection]')],buttons=[...document.querySelectorAll('[data-category]')];
 const params=new URLSearchParams(location.search);
 let category=buttons.find(b=>b.dataset.category===params.get('group'))?.dataset.category||'0';
 const year=document.querySelector('#talk-year');
 if(year&&params.has('year')){
   year.value=params.get('year');
   if(year.value)category='3';else year.value='';
 }
 input.value=params.get('q')||'';
 function update(){
   const words=input.value.trim().toLowerCase().split(/\s+/);
   let total=0;
   buttons.forEach(b=>b.setAttribute('aria-pressed',b.dataset.category===category));
   sections.forEach(section=>{
     let hits=0;
     section.querySelectorAll('.entry').forEach(entry=>{
       const match=(!entry.hasAttribute("data-shared")||category==="3")&&(!year?.value||year.value===section.dataset.year)&&(category==='awards'?entry.hasAttribute('data-recognized'):category==='0'||category===section.dataset.collection)&&words.every(word=>entry.textContent.toLowerCase().includes(word));
       entry.hidden=!match;
       if(match)hits++;
     });
     section.hidden=!hits;
     section.querySelector('small').textContent=hits;
     total+=hits;
   });
   output.textContent=total+(document.documentElement.lang==='en'?(total===1?' result':' results'):' 条结果');
   document.querySelector('#empty').hidden=total!==0;
   const language=document.querySelector('#language'),url=new URL(language.href);
   url.search='';
   if(category!=='0')url.searchParams.set('group',category);
   if(year?.value)url.searchParams.set('year',year.value);
   if(input.value)url.searchParams.set('q',input.value);
   language.href=url.href;
 }
 buttons.forEach(b=>b.onclick=()=>{category=b.dataset.category;if(year)year.value='';update()});
 if(year)year.onchange=()=>{category='3';update()};
 input.oninput=update;
 update();
}

{
 const dialog=document.querySelector('.paper-view');
 if(dialog){
   const img=dialog.querySelector('img'), zoom=img.parentElement;
   const steps=dialog.querySelectorAll('[data-step]');
   let papers=[],index=0;
   function show(i){
     index=(i+papers.length)%papers.length;
     const thumb=papers[index], row=thumb.closest('.entry');
     dialog.querySelector('h3').textContent=row.querySelector('h3').textContent;
     dialog.querySelector('.venue').textContent=img.alt=thumb.dataset.label;
     img.src='/assets/papers/'+row.dataset.record+'.webp';
     const source=row.querySelector('.refs a')||row.querySelector('.venue a'),read=dialog.querySelector('a');
     read.hidden=!source;
     if(source)read.href=source.href;
     else read.removeAttribute('href');
     zoom.setAttribute('aria-pressed','false');
     zoom.parentElement.scrollTo(0,0);
     steps.forEach(b=>b.hidden=papers.length===1);
     if(!dialog.open)dialog.showModal();
     dialog.scrollTop=0;
   }
   document.querySelectorAll('.paper-thumb').forEach(thumb=>thumb.onclick=()=>{
     papers=[...document.querySelectorAll('.entry:not([hidden]) .paper-thumb')];
     show(papers.indexOf(thumb));
   });
   steps.forEach(b=>b.onclick=()=>show(index+Number(b.dataset.step)));
   dialog.onkeydown=e=>{
     if(zoom.getAttribute('aria-pressed')==='false' && ['ArrowLeft','ArrowRight'].includes(e.key)){
       e.preventDefault();show(index+(e.key==='ArrowLeft'?-1:1));
     }
   };
   zoom.onclick=()=>zoom.setAttribute('aria-pressed',zoom.getAttribute('aria-pressed')!=='true');
   dialog.onclick=e=>{
     const r=dialog.getBoundingClientRect();
     if(e.target===dialog && (e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom))dialog.close();
   };
 }
}
