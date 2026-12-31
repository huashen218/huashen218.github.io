(() => {
  const root = document.querySelector('#open');
  const controls = root.querySelector('.catalog-controls');
  const buttons = [...controls.querySelectorAll('[data-kind]')];
  const outputs = [...root.querySelectorAll('.output')];
  const zh = document.documentElement.lang === 'zh-CN';
  const steps = [...document.querySelectorAll('[data-step]')];
  const nav = document.querySelector('.cycle-nav');
  let current = 0;
  const more = root.querySelector('.more-projects');
  const limit = 6;
  function render(kind, expanded=false, anchor='') {
    if (!buttons.some(b => b.dataset.kind === kind)) kind = 'all';
    const index = steps.findIndex(a=>a.dataset.step===kind);
    if(index>=0) current=index;
    steps.forEach((a,i)=>{
      a.setAttribute('aria-current',i===current?'step':'false');
      document.getElementById('stage-'+a.dataset.step).hidden=i!==current;
    });
    for (const b of buttons) b.setAttribute('aria-pressed',b.dataset.kind === kind && (kind!=='all'||expanded));
    const matches=outputs.filter(el=>kind==='all'||el.dataset.types.split(' ').includes(kind));
    const n=matches.length;
    const shown=expanded||kind!=='all'?n:Math.min(limit,n);
    outputs.forEach(el=>el.hidden=!matches.slice(0,shown).includes(el));
    more.hidden=kind!=='all'||n<=limit;
    more.setAttribute('aria-expanded',expanded);
    more.textContent=expanded?(zh?'收起项目 ↑':'Show fewer ↑'):(zh?'查看全部 '+n+' 个项目 ↓':'Show all '+n+' projects ↓');
    const title=kind==='all'?(expanded?(zh?'全部项目':'All projects'):(zh?'精选项目':'Featured projects')):controls.querySelector('[data-kind="'+kind+'"] strong').textContent;
    root.querySelector('.result-heading h3').textContent=title;
    root.querySelector('.catalog-status').textContent=zh?shown+' 个项目':shown+(shown===1?' project':' projects');
    const next = new URL(location.href);
    if(anchor) next.hash=anchor;
    const lang = new URL(document.querySelector('#language').href);
    for (const u of [next,lang]) {
      u.searchParams.delete('direction');
      if(expanded) u.searchParams.set('projects','all');
      else u.searchParams.delete('projects');
      if(kind==='all') u.searchParams.delete('type');
      else u.searchParams.set('type',kind);
    }
    document.querySelector('#language').href = lang.href;
    if(location.protocol.startsWith('http')) history.replaceState(null,'',next);
  }
  more.onclick=()=>{
    const expand=more.getAttribute('aria-expanded')!=='true';
    render('all',expand,'open');
    if(expand) outputs[limit].querySelector('a').focus({preventScroll:true});
    else root.scrollIntoView();
  };
  controls.hidden = nav.hidden = false;
  steps.forEach(a=>a.onclick=e=>{e.preventDefault();render(a.dataset.step,false,'lifecycle')});
  nav.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>render(steps[(current+(i?1:-1)+steps.length)%steps.length].dataset.step,false,'lifecycle'));
  buttons.forEach(b=>b.onclick=()=>render(b.dataset.kind,b.dataset.kind==='all','open'));
  document.querySelectorAll('.lab-site a[href="#open"],[data-example]').forEach(a=>a.onclick=()=>render(a.dataset.kindLink || 'all',a.hasAttribute('data-example')));
  const params=new URL(location.href).searchParams;
  render(params.get('type'),params.get('projects')==='all');
  function reveal(){
    const card=outputs.find(el=>'#'+el.id===location.hash);
    if(!card)return;
    if(card.hidden)render('all',true);
    const details=card.querySelector('details');
    if(details)details.open=true;
    card.scrollIntoView({block:'start'});
  }
  window.addEventListener('hashchange',reveal);
  if(location.hash)requestAnimationFrame(reveal);
})();

(() => {
  const zh = document.documentElement.lang === 'zh-CN';
  const viewer=document.querySelector('.resource-dialog');
  const zoom=viewer.querySelector('[data-zoom]');
  zoom.onclick=()=>zoom.setAttribute('aria-pressed',zoom.getAttribute('aria-pressed')!=='true');
  viewer.onclose=()=>zoom.setAttribute('aria-pressed','false');
  viewer.onclick=e=>{if(e.target===viewer)viewer.close()};
  document.querySelectorAll('.output-figure').forEach(a=>{
    a.setAttribute('aria-haspopup','dialog');
    a.onclick=e=>{
      if(e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return;
      e.preventDefault();
      viewer.querySelector('h3').textContent=a.dataset.caption;
      const img=viewer.querySelector('img');
      img.src=a.href;
      img.alt=(zh?'论文配图 · ':'Research figure · ')+a.dataset.caption;
      viewer.querySelector('a').href=a.closest('.output').querySelector('.output-actions a:last-child').href;
      viewer.showModal();
    };
  });

  const bar=document.querySelector('.lab-site .bar');
  const nav=bar.querySelector('nav');
  nav.id='lab-nav';
  const menu=document.createElement('button');
  menu.className='lab-menu';
  menu.setAttribute('aria-controls',nav.id);
  const toggle=open=>{
    menu.setAttribute('aria-expanded',open);
    menu.textContent=open?'×':'☰';
    menu.setAttribute('aria-label',open?(zh?'关闭菜单':'Close menu'):(zh?'打开菜单':'Open menu'));
    nav.classList.toggle('shown',open);
  };
  bar.append(menu);
  toggle(false);
  menu.onclick=()=>toggle(!nav.classList.contains('shown'));
  nav.addEventListener('click',()=>toggle(false));
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'&&nav.classList.contains('shown')){toggle(false);menu.focus()}
  });
  document.addEventListener('click',e=>{if(!bar.contains(e.target))toggle(false)});
  const targets=[...nav.querySelectorAll('a[href^="#"]')];
  const markSection=()=>{
    const current=targets.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<innerHeight*.32).pop();
    targets.forEach(a=>{
      if(a===current) a.setAttribute('aria-current','location');
      else a.removeAttribute('aria-current');
    });
  };
  addEventListener('scroll',markSection,{passive:true});
  markSection();
})();

(() => {
  const track=document.getElementById('framework-cards');
  const prev=track.parentElement.querySelector('.fw-prev');
  const next=track.parentElement.querySelector('.fw-next');
  const sync=()=>{
    const atStart=track.scrollLeft<=2;
    const atEnd=track.scrollWidth-track.clientWidth-track.scrollLeft<=2;
    const swap=(atStart&&document.activeElement===prev)||(atEnd&&document.activeElement===next);
    prev.hidden=atStart;
    next.hidden=atEnd;
    if(swap)(atStart?next:prev).focus({preventScroll:true});
  };
  function move(direction){
    const [first,second]=track.children;
    const step=second.offsetLeft-first.offsetLeft;
    track.scrollTo({left:(Math.round(track.scrollLeft/step)+direction)*step,
      behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});
  }
  prev.onclick=()=>move(-1);
  next.onclick=()=>move(1);
  track.parentElement.addEventListener('keydown',e=>{
    if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
      e.preventDefault();
      move(e.key==='ArrowLeft'?-1:1);
    }
  });
  track.addEventListener('scroll',sync,{passive:true});
  new ResizeObserver(sync).observe(track);
  sync();
})();
