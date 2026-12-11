(() => {
  const pref=matchMedia('(prefers-reduced-motion: reduce)');
  const mobile=matchMedia('(max-width: 700px)');
  const mast=document.querySelector('.mast');
  const page=document.querySelector('.page');
  const sections=[...document.querySelectorAll('.story')];
  const root=document.documentElement;
  const tours=sections.map(story=>({story,rail:story.querySelector('.rail'),max:0,travel:0,expected:0}));
  const motion=()=>!pref.matches&&CSS.supports('height','100svh');
  const inTour=()=>root.classList.contains('scroll-tour');
  const innerScroll=()=>inTour()&&mobile.matches;
  const pageY=()=>innerScroll()?page.scrollTop:window.scrollY;
  const scrollPage=(top,behavior)=>{(innerScroll()?page:window).scrollTo({top,behavior})};
  const clamp=(x,max)=>Math.min(max,Math.max(0,x));
  const pace=.9;
  function measure(){
    root.style.setProperty('--header',mast.offsetHeight+'px');
    root.classList.toggle('scroll-tour',motion());
    // Read every rail before changing the height of any section.
    const widths=tours.map(({rail})=>Math.max(0,rail.scrollWidth-rail.clientWidth));
    tours.forEach((t,i)=>{
      t.max=widths[i];
      const travel=Math.ceil(t.max*pace);
      if(t.travel===travel)return;
      t.travel=travel;
      t.story.style.setProperty('--travel',travel+'px');
    });
    queue();
  }
  function syncTour(header,tops){
    if(!inTour())return;
    // Read positions as a batch before updating individual scroll tracks.
    const moves=tours.map((t,i)=>{
      if(t.travel<1)return null;
      const x=t.max*clamp(header-tops[i],t.travel)/t.travel;
      return Math.abs(t.rail.scrollLeft-x)>=1?x:null;
    });
    tours.forEach((t,i)=>{
      if(t.travel<1)return;
      if(moves[i]!==null)t.rail.scrollLeft=moves[i];
      t.expected=t.rail.scrollLeft;
    });
  }
  const sectionTops=()=>sections.map(section=>section.getBoundingClientRect().top);
  function syncSide(t){
    if(!root.classList.contains('scroll-tour')||t.max<1)return;
    const x=clamp(t.rail.scrollLeft,t.max);
    if(Math.abs(x-t.expected)<1)return;
    const header=mast.getBoundingClientRect().bottom;
    const moved=header-t.story.getBoundingClientRect().top;
    if(moved< -2||moved>t.travel+2)return;
    t.expected=x;
    scrollPage(Math.max(0,Math.round(pageY()-moved+x*t.travel/t.max)),'instant');
  }
  // One touch, one axis. Finish the rail before handing off to the next section.
  let drag=null, skipClick=false;
  page.addEventListener('pointerdown',e=>{
    if(!innerScroll()||e.pointerType!=='touch'||!e.isPrimary)return;
    skipClick=false;
    const panel=e.target.closest('.story .series:not(.video-series)');
    if(!panel)return;
    const y=page.scrollTop;
    const header=mast.getBoundingClientRect().bottom;
    const spans=tours.filter(t=>t.travel>0).map(t=>{
      const start=Math.round(y+t.story.getBoundingClientRect().top-header);
      return {story:t.story,start,end:start+t.travel};
    });
    const active=spans.find(s=>s.story===panel.parentElement&&y>=s.start-1&&y<=s.end+1);
    drag={id:e.pointerId,x:e.clientX,y:e.clientY,origin:y,active,axis:null,
      lower:spans.filter(s=>s.start<y-1).at(-1)?.start??0,
      upper:spans.find(s=>s.end>y+1)?.end??page.scrollHeight-page.clientHeight};
  });
  page.addEventListener('pointermove',e=>{
    if(!drag||e.pointerId!==drag.id)return;
    const dx=drag.x-e.clientX,dy=drag.y-e.clientY;
    if(!drag.axis){
      if(Math.max(Math.abs(dx),Math.abs(dy))<7)return;
      drag.axis=Math.abs(dx)>Math.abs(dy)?'x':'y';
    }
    const side=drag.axis==='x';
    if(side&&!drag.active)return;
    const limit=side?drag.active:{start:drag.lower,end:drag.upper};
    const y=drag.origin+(side?dx*pace:dy);
    scrollPage(Math.min(limit.end,Math.max(limit.start,y)),'instant');
    syncTour(mast.getBoundingClientRect().bottom,sectionTops());
    queue();
  });
  function finishDrag(e){
    if(drag?.id!==e.pointerId)return;
    skipClick=e.type==='pointerup'&&!!drag.axis;
    drag=null;
  }
  page.addEventListener('pointerup',finishDrag);
  page.addEventListener('pointercancel',finishDrag);
  page.addEventListener('click',e=>{
    if(!skipClick||!e.detail)return;
    skipClick=false;
    // Keyboard and non-touch clicks remain available.
    if(e.pointerType&&e.pointerType!=='touch')return;
    e.preventDefault();e.stopPropagation();
  },true);
  const index=[...document.querySelectorAll('.categories a')];
  const dialog=document.querySelector('#zoom');
  const brandLinks=[...document.querySelectorAll('#marcas .brand-rail .photo')];
  const brandDesktop=matchMedia('(min-width: 701px) and (hover: hover) and (pointer: fine)');
  const brandNav=dialog.querySelector('.brand-view-nav');
  const brandCount=brandNav.querySelector('.brand-view-count');
  let brandIndex=-1;
  function renderZoom(link){
    const img=dialog.querySelector('img');
    img.src=link.href;img.alt=link.querySelector('img').alt;
    dialog.querySelector('h2').textContent=link.dataset.title;
    if(brandIndex>=0)brandCount.textContent=(brandIndex+1)+' de '+brandLinks.length;
  }
  function brandStep(delta){
    if(brandIndex<0||brandNav.hidden)return;
    brandIndex=(brandIndex+delta+brandLinks.length)%brandLinks.length;
    renderZoom(brandLinks[brandIndex]);
  }
  brandNav.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>brandStep(Number(button.dataset.step))));
  dialog.addEventListener('keydown',event=>{
    if(brandIndex<0||brandNav.hidden||event.altKey||event.ctrlKey||event.metaKey||event.shiftKey)return;
    if(event.key==='ArrowRight'||event.key==='ArrowLeft'){
      event.preventDefault();
      brandStep(event.key==='ArrowRight'?1:-1);
    }
  });
  const clips=document.querySelector('#clips');
  const about=document.querySelector('#sobre-mi');
  const endPanel=document.querySelector('.end-panel');
  const players=[...clips.querySelectorAll('video')];
  let source,frame=0,current=null,activePlayer=null,attempted=null;
  const queue=()=>{if(!frame)frame=requestAnimationFrame(update)};
  function update(){
    frame=0;
    const header=mast.getBoundingClientRect().bottom;
    const tops=sectionTops();
    syncTour(header,tops);
    const threshold=header+Math.min(innerHeight*.2,90);
    let section=sections[0];
    for(let i=0;i<tops.length&&tops[i]<=threshold;i++)section=sections[i];
    if(!mobile.matches&&document.documentElement.scrollHeight-innerHeight-scrollY<56) section=sections.at(-1);
    const atAbout=about.getBoundingClientRect().top<=threshold;
    const atContact=endPanel.getBoundingClientRect().top<=threshold;
    const id=atContact?null:atAbout?about.id:section.id;
    if(current!==id){
      current=id;
      index.forEach(a=>a.hash==='#'+current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
    }
    const railBox=clips.getBoundingClientRect();
    const visible=players.map(video=>{
      const b=video.getBoundingClientRect();
      const h=Math.max(0,Math.min(b.right,railBox.right,innerWidth)-Math.max(b.left,railBox.left,0))/Math.max(1,b.width);
      const v=Math.max(0,Math.min(b.bottom,innerHeight)-Math.max(b.top,header))/Math.max(1,b.height);
      return {video,h,v};
    });
    const first=visible.filter(x=>x.h>=.5&&x.v>=.48).sort((a,b)=>b.h-a.h)[0]?.video;
    const full=players.find(v=>document.fullscreenElement?.contains(v)||v.webkitDisplayingFullscreen);
    activePlayer=full||(!document.hidden&&!dialog.open?first:null);
    players.forEach(v=>{if(v!==activePlayer&&!v.paused)v.pause()});
    if(attempted!==activePlayer){
      attempted=activePlayer;
      if(activePlayer&&!full&&!pref.matches&&activePlayer.paused&&!activePlayer.ended){
        activePlayer.muted=true;
        activePlayer.play().catch(()=>{});
      }
    }
  }
  for(const tour of tours){
    const { story:region,rail }=tour;
    function step(dir){
      const padding=parseFloat(getComputedStyle(rail).paddingLeft);
      const left=rail.getBoundingClientRect().left+padding;
      const x=rail.scrollLeft;
      const points=[...rail.children].map(el=>el.getBoundingClientRect().left-left+x);
      const target=dir>0?points.find(p=>p>x+5):points.reverse().find(p=>p<x-5);
      const dest=target??(dir>0?rail.scrollWidth:0);
      const behavior=pref.matches?'instant':'smooth';
      const moved=mast.getBoundingClientRect().bottom-region.getBoundingClientRect().top;
      if(root.classList.contains('scroll-tour')&&tour.max>0&&moved>=-2&&moved<=tour.travel+2){
        scrollPage(Math.max(0,Math.round(pageY()-moved+clamp(dest,tour.max)*tour.travel/tour.max)),behavior);
      }else rail.scrollTo({left:dest,behavior});
    }
    rail.addEventListener('scroll',()=>{syncSide(tour);queue()},{passive:true});
    rail.addEventListener('keydown',e=>{
      if(e.target!==rail||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();step(e.key==='ArrowRight'?1:-1);
    });
  }
  document.addEventListener('click',e=>{
    const link=e.target.closest('.photo');
    if(!link||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||typeof dialog.showModal!=='function')return;
    e.preventDefault();
    if(dialog.open)return;
    source=link;
    brandIndex=brandDesktop.matches?brandLinks.indexOf(link):-1;
    brandNav.hidden=brandIndex<0;
    dialog.classList.toggle('brand-browser',brandIndex>=0);
    renderZoom(link);
    dialog.showModal();queue();
  });
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
  dialog.addEventListener('close',()=>{brandIndex=-1;brandNav.hidden=true;dialog.classList.remove('brand-browser');source?.focus({preventScroll:true});queue()});
  clips.addEventListener('play',e=>players.forEach(v=>{if(v!==e.target&&!v.paused)v.pause()}),true);
  if('IntersectionObserver' in window){
    const warm=new IntersectionObserver(entries=>{
      if(!entries.some(e=>e.isIntersecting))return;
      players[0].preload=pref.matches?'metadata':'auto';
      players.slice(1).forEach(v=>v.preload='metadata');
      warm.disconnect();
    },{rootMargin:'600px 0px'});
    warm.observe(clips);
  }
  if('ResizeObserver' in window){
    const layout=new ResizeObserver(measure);
    [mast,...tours.map(t=>t.rail)].forEach(el=>layout.observe(el));
  }
  addEventListener('scroll',queue,{passive:true});
  page.addEventListener('scroll',queue,{passive:true});
  addEventListener('resize',measure,{passive:true});
  document.addEventListener('visibilitychange',queue);
  document.addEventListener('fullscreenchange',queue);
  pref.addEventListener('change',measure);
  mobile.addEventListener('change',measure);
  measure();
})();
