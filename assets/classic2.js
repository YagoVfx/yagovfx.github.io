let classic2Youtube;
function youtubeReady(){
  if(window.YT?.Player)return Promise.resolve(window.YT);
  if(!classic2Youtube)classic2Youtube=new Promise((resolve,reject)=>{
    const previous=window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady=()=>{resolve(window.YT);previous?.();};
    const script=document.createElement('script');
    script.src='https://www.youtube.com/iframe_api';
    script.onerror=()=>{classic2Youtube=null;reject(new Error('YouTube API unavailable'));};
    document.head.append(script);
  });
  return classic2Youtube;
}
// Classic 2 shares the live portfolio model with the other skins.
window.renderClassic2 = function (data, actions) {
  const root = document.getElementById('classic2');
  const es = data.lang === 'es';
  const tr = (en, spanish) => es ? spanish : en;
  const p = data.profile;
  const field = key => p[key+'_'+data.lang] || p[key+'_en'] || p[key] || '';
  const companies = data.companies || [];
  const order = ['c1','c4','c2'];
  const rank = c => order.includes(c.id) ? order.indexOf(c.id) : 3;
  const clips = c => [...(c.clips||[]), ...(c.projects||[]).flatMap(x=>x.clips||[])].filter(x=>x.video);
  const projects = [...companies].sort((a,b)=>rank(a)-rank(b));
  const reel = data.reel;
  if (reel?.enabled!==false && reel?.video) projects.push({id:'reel',name:reel.title,thumb:reel.thumb,clips:[reel],engine:reel.year});
  const valid = (value,mail=false) => {
    try {
      const url = new URL(value);
      return url.protocol==='https:' || (mail && url.protocol==='mailto:') ? url.href : '';
    } catch {return '';}
  };
  const make = (parent,tag,cls,text) => {
    const node = document.createElement(tag);
    if(cls) node.className = 'c2-'+cls;
    if(text) node.textContent=text;
    parent.append(node);
    return node;
  };
  const button = (parent,cls,text,fn) => {
    const el=make(parent,'button',cls,text);
    el.type='button';
    el.onclick=fn;
    return el;
  };
  const link = (parent,label,url,cls) => {
    const href=valid(url,true);
    if(!href)return;
    const a=make(parent,'a',cls,label+(href.startsWith('mailto:')?'':' ↗'));
    a.href=href;
    if(!href.startsWith('mailto:')){a.target='_blank';a.rel='noopener noreferrer';}
  };
  let selected=projects.find(c=>c.id===root.dataset.selected)||projects[0];
  let all=root.dataset.expanded==='true';
  root.releasePlayer?.();
  root.replaceChildren();
  const original=data.classic2Background==='classic2-original';
  document.body.classList.toggle('c2-original',original);
  const scenery=original && valid(companies.find(c=>c.id==='c2')?.thumb);
  document.body.style.setProperty('--c2-scenery',scenery?'url("'+scenery+'")':'none');
  const scene=valid(data.classic2Background);
  document.body.style.removeProperty('--c2-wallpaper');
  if(scene){
    const test=new Image();
    test.onload=()=>{
      if(nav.isConnected)document.body.style.setProperty('--c2-wallpaper','url("'+scene+'")');
    };
    test.src=scene;
  }
  const nav=make(make(root,'header'),'nav','wrap');
  const brand=make(nav,'div','brand');
  // Redrawn wordmarks use currentColor to follow the selected theme.
  const marks={
    'alkimia interactive':`<svg viewBox="0 0 270 130">
      <g fill="none" stroke="currentColor" stroke-width="6">
        <path d="M88 94A59 59 0 1 1 189 37M196 62A59 59 0 0 1 88 94M137 6V45"/>
        <path stroke-width="7" d="M8 87L19 58 31 87M13 76H26M48 51V84H61M81 51V87M100 52L81 69 100 86M137 51V88M165 87L170 53 181 79 192 53 196 87M223 51V87M240 87L252 58 264 87M246 76H258"/>
      </g></svg>`,
    'magic media':`<svg viewBox="0 0 112 82">
      <path fill="currentColor" d="M50 29L91 3Q96 0 97 7L109 74Q110 81 103 78L58 61 74 52 93 60 86 23 62 38Z"/>
      <path fill="#ff174d" d="M3 73L14 7Q15 0 21 3L77 35Q83 40 77 44L24 72 27 55 56 40 26 23 16 75Q8 84 3 73Z"/></svg>`,
    'gato salvaje studio':`<svg viewBox="0 0 250 132">
      <path fill="#ff613b" d="M2 80L31 45 33 46 64 19 43 46 41 45ZM13 110L40 72 42 73 85 28 86 30 112 9 84 43 86 44 54 74 52 73ZM46 115L69 85 68 84 122 34 104 59 105 60ZM80 115L99 89 101 90 125 68 108 93 106 92Z"/>
      <g fill="none" stroke="currentColor" stroke-width="6">
        <path d="M155 5H135V84H154V17H145M166 87V5H184V87M166 76H184M195 5H218M206 5V87M228 5H246V84H228Z"/>
        <path stroke-width="4" d="M148 95H135V104H147V127H135M155 95H170M163 95V129M179 93V127H191V93M202 95H210L214 99V123L210 127H202ZM223 93V129M233 95H246V127H233Z"/>
      </g></svg>`
  };
  function setBrand(){
    brand.replaceChildren();
    if(!root.dataset.selected || !selected?.logo || selected.id==='c5' || selected.id==='reel'){
      brand.classList.add('c2-personal');
      brand.title='Yago FX';
      brand.innerHTML='<svg viewBox="0 0 42 26" aria-hidden="true"><defs><linearGradient id="yf-gradient" x1="0" y1="1" x2="1" y2="0"><stop stop-color="#7950cd"/><stop offset="1" stop-color="#b081fa"/></linearGradient></defs><path fill="url(#yf-gradient)" d="M1 25 16 1H26L11 25ZM17 25 32 1H42L27 25Z"/></svg>';
      make(brand,'span',null,'YAGO FX');
      return;
    }
    const mark=marks[selected?.name?.trim().toLowerCase()];
    if(mark){
      brand.classList.remove('c2-personal');
      brand.innerHTML=mark;
      const svg=brand.firstElementChild;
      svg.setAttribute('role','img');
      svg.setAttribute('aria-label',selected.name);
      brand.title=selected.name;
      return;
    }
    brand.removeAttribute('title');
    const logo=make(brand,'img');
    brand.classList.remove('c2-personal');
    logo.alt=selected.name;
    logo.onerror=()=>{brand.textContent=logo.alt;};
    logo.src=valid(selected.logo);
  }
  let light=false;
  try {light=localStorage.getItem('classic2-mode')==='light';}catch{}
  const postHeader=document.querySelector('#postOverlay .po-header');
  postHeader.querySelector('.c2-theme')?.remove();
  const switches=[nav,postHeader].map(parent=>button(parent,'theme','',()=>{
    light=!light;
    updateTheme();
    try {localStorage.setItem('classic2-mode',light?'light':'dark');}catch{}
  }));
  function updateTheme(){
    document.body.classList.toggle('c2-light',light);
    for(const control of switches){
      control.title=light?tr('Dark mode','Modo oscuro'):tr('Light mode','Modo claro');
      control.setAttribute('aria-label',control.title);
      control.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+(light?
        '<path fill="currentColor" d="M21 14A9 9 0 0 1 10 3a9.3 9.3 0 1 0 11 11Z"/>':
        '<g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/></g>')+'</svg>';
    }
  }
  updateTheme();
  button(nav,'dev','Devlog',()=>{if(featured.querySelector('iframe'))draw();actions.devlog();});
  for(const l of data.links||[])if(l.showInHeader)link(nav,l.label,l.url,/artstation/i.test(l.label)?'primary':'');
  const main=make(root,'main','wrap');
  const intro=make(main,'section','intro');
  const about=make(intro,'div');
  make(about,'h1',null,p.name);
  make(about,'div','role',field('role').replace(/real time/i,'Real-Time'));
  make(about,'p','copy',field('bio'));
  const stack=make(about,'div','stack');
  for(const [text,icon] of [
    [tr('PC / Console','PC / Consola'),'<path d="M7 6h10q4 0 5 10c.5 4-2 5-5 1l-1-1H8l-1 1c-3 4-5.5 3-5-1Q3 6 7 6zM6 11h4m-2-2v4m7-1h.1m2-2h.1"/>'],
    ['Unreal Engine','<circle cx="12" cy="12" r="11"/><path fill="currentColor" stroke="none" d="M4 13Q6 6 12 5Q9 8 10 15L13 16V9L18 6Q16 10 17 15L19 14L15 19L13 17L10 19L6 16L7 15V11Z"/>'],
    ['Niagara','<path d="M10 3Q10 11 2 12Q10 13 10 21Q11 13 19 12Q11 11 10 3ZM18 2v5m-2.5-2.5h5M19 16v5m-2.5-2.5h5"/>'],
    ['Unity','<path fill="currentColor" stroke="none" d="M11 1 3 5.5l3 1.8 5-2.8v5L8.5 11 12 13l3.5-2L13 9.5v-5l5 2.8 3-1.8L13 1v8h-2ZM2 7v9l3-1.8V12l4 2.4v4.7l-4-2.3v-1.4l-3 1.8v.6l9 5.2V12.2ZM22 7v9l-3-1.8V12l-4 2.4v4.7l4-2.3v-1.4l3 1.8v.6L13 23V12.2Z"/>'],
    ['Shuriken','<path d="M12 2c0 4 2 6 5 7l5 3c-4 0-6 2-7 5l-3 5c0-4-2-6-5-7l-5-3c4 0 6-2 7-5Z"/><circle cx="12" cy="12" r="2"/>']
  ]){
    const item=make(stack,'span');
    item.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24">'+icon+'</svg>';
    item.append(text);
  }
  const status=make(about,'div','status');
  make(status,'span',null,actions.available);
  const tags=field('availTags').split(',').map(s=>s.trim()).filter(Boolean);
  if(tags.length){
    const label=make(status,'small',null,tags.slice(0,3).join(' · ').replace('Permanent contract','Permanent'));
    label.title=tags.join(' · ');
  }
  const featured=make(intro,'div','featured');
  const heading=make(main,'div','heading');
  make(heading,'h2',null,tr('Selected projects','Proyectos destacados'));
  const more=button(heading,'',null,()=>{all=!all;root.dataset.expanded=all;draw();more.focus();});
  const grid=make(main,'section','grid');
  const foot=make(main,'footer');
  button(foot,'',tr('Español','English'),actions.language);
  if(data.vfxJobsPublic)button(foot,'','VFX Jobs',actions.jobs);
  if(reel?.enabled!==false && reel?.video) button(foot,'',reel.title||'Demo Reel',()=>{selected=projects.find(c=>c.id==='reel');root.dataset.selected='reel';draw();startClip(reel);featured.scrollIntoView({block:'center'});});
  if(tags.length>3)make(foot,'span',null,tags.slice(3).join(' · '));
  if(actions.editor)button(foot,'','⚙ Panel',actions.editor);
  let startClip;
  function prepare(list){
    root.releasePlayer?.();
    featured.replaceChildren();
    const stage=make(featured,'div','stage');
    const rail=make(featured,'div','rail');
    rail.hidden=list.length<=1;
    const bar=make(featured,'div','transport');
    const row=make(bar,'div','controls');
    const stop=button(bar,'stop',tr('Close ×','Cerrar ×'),()=>{draw();featured.querySelector('.c2-hero').focus();});
    stop.hidden=true;
    const poster=button(stage,'hero',null,()=>startClip(list[0]));
    artwork(poster,selected,true);
    if(list.length)make(poster,'span','play');
    else poster.disabled=true;
    const caption=make(poster,'span','caption');
    make(caption,'span',null,list[0]?.title||selected.name);
    const duration=list[0]?.duration || (list[0]?.video?.includes('0We-UgJKJp8')?'3:06':'');
    if(duration)make(caption,'span',null,duration);
    const title=make(row,'strong');
    bar.classList.add('c2-idle');
    let player,timer,timeout;
    const release=()=>{
      clearInterval(timer);
      clearTimeout(timeout);
      player?.destroy?.();
      player=null;
    };
    root.releasePlayer=release;
    function load(clip){
      const raw=valid(actions.embed(clip.video));
      if(!raw)return;
      release();
      stage.replaceChildren();
      row.replaceChildren();
      stop.hidden=false;
      bar.classList.remove('c2-idle');
      const frame=make(stage,'iframe');
      frame.allow='autoplay; fullscreen; picture-in-picture';
      frame.allowFullscreen=true;
      const url=new URL(raw);
      url.searchParams.set('autoplay','1');
      url.searchParams.set('playsinline','1');
      frame.title=clip.title||'Video';
      row.append(title);
      title.textContent=frame.title;
      [...rail.children].forEach((el,i)=>el.setAttribute('aria-current',String(list[i]===clip)));
      if(!/^(www\.)?youtube\.com$/.test(url.hostname)){
        frame.src=url.href;
        return;
      }
      url.searchParams.set('controls','0');
      url.searchParams.set('enablejsapi','1');
      url.searchParams.set('origin',location.origin);
      frame.src=url.href;
      function fallback(){
        if(!frame.isConnected)return;
        release();
        url.searchParams.delete('enablejsapi');
        url.searchParams.set('controls','1');
        const native=frame.cloneNode(false);
        native.src=url.href;
        stage.replaceChildren(native);
        row.replaceChildren(title);
      }
      timeout=setTimeout(fallback,10000);
      youtubeReady().then(YT=>{
        if(!frame.isConnected)return;
        player=new YT.Player(frame,{events:{
          onReady(event){
            if(!frame.isConnected)return;
            clearTimeout(timeout);
            const api=event.target;
            row.replaceChildren();
            const toggle=button(row,'toggle','▶',()=>api.getPlayerState()===1?api.pauseVideo():api.playVideo());
            const clock=make(row,'span','clock');
            const seek=make(row,'input','seek');
            seek.type='range';seek.min=0;seek.step=.1;seek.value=0;
            seek.setAttribute('aria-label',tr('Seek','Posición del vídeo'));
            let dragging=false,pausedPosition=null;
            seek.oninput=()=>{dragging=true;clock.textContent=time(+seek.value);};
            seek.onchange=()=>{
              pausedPosition=api.getPlayerState()===2?+seek.value:null;
              api.seekTo(+seek.value,true);
              dragging=false;
            };
            seek.onblur=()=>{dragging=false;};
            const audio=button(row,'audio','',()=>api.isMuted()?api.unMute():api.mute());
            const full=button(row,'full','⛶',()=>document.fullscreenElement?document.exitFullscreen():featured.requestFullscreen?.());
            full.setAttribute('aria-label',tr('Fullscreen','Pantalla completa'));
            if(!featured.requestFullscreen)full.hidden=true;
            const time=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
            function sync(){
              if(!frame.isConnected){release();return;}
              const playing=api.getPlayerState()===1;
              toggle.textContent=playing?'Ⅱ':'▶';
              toggle.setAttribute('aria-label',playing?tr('Pause','Pausar'):tr('Play','Reproducir'));
              const muted=api.isMuted();
              audio.setAttribute('aria-label',muted?tr('Unmute','Activar sonido'):tr('Mute','Silenciar'));
              if(audio.dataset.muted!==String(muted)){
                audio.dataset.muted=muted;
                audio.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 9h4l5-4v14l-5-4H3Z"/><path d="'+(muted?'M16 9l6 6m0-6-6 6':'M15 8q4 4 0 8m3-11q7 7 0 14')+'"/></svg>';
              }
              if(dragging)return;
              if(playing)pausedPosition=null;
              const seconds=pausedPosition??(api.getCurrentTime()||0);
              const length=api.getDuration()||0;
              seek.max=length;seek.value=seconds;
              clock.textContent=time(seconds)+' / '+time(Math.ceil(length));
            }
            sync();timer=setInterval(sync,350);
          }
        }});
      }).catch(fallback);
    }
    startClip=load;
    list.forEach((clip,i)=>{
      const choice=button(rail,'clip','',()=>load(clip));
      choice.setAttribute('aria-current',String(i===0));
      choice.setAttribute('aria-label',choice.title=clip.title||'Clip '+(i+1));
      const src=valid(clip.thumb)||valid(selected.thumb);
      if(src){
        const image=make(choice,'img');
        image.alt='';
        image.onerror=()=>image.remove();
        image.src=src;
      }
      make(choice,'span',null,String(i+1).padStart(2,'0'));
    });
    if(selected.role){
      const credits=make(featured,'details','credits');
      make(credits,'summary',null,[selected.name,selected.role,selected.period].filter(Boolean).join(' · '));
      make(credits,'p','description',es && selected.desc_es?selected.desc_es:selected.desc);
    }
  }
  function artwork(el,c,hero){
    el.classList.add('c2-image');
    const src=valid(c.thumb)||valid(c.projects?.[0]?.thumb)||valid(clips(c)[0]?.thumb);
    if(!src)return;
    const gothic=/gothic/i.test(c.projects?.[0]?.name||'');
    if(gothic)el.classList.add('c2-gothic');
    const img=make(el,'img');
    img.alt='';img.src=src;
    const fallback=valid(clips(c)[0]?.thumb);
    img.onerror=()=>{img.onerror=null;if(fallback)img.src=fallback;el.classList.remove('c2-gothic');el.querySelector('img:nth-child(2)')?.remove();};
    if(hero && gothic){
      const title=img.cloneNode();
      title.onerror=()=>title.remove();
      el.append(title);
    }
  }
  function draw(){
    setBrand();
    grid.replaceChildren();
    if(!selected)return;
    prepare(clips(selected));
    more.hidden=projects.length<=3;
    more.textContent=all?tr('Show less ↑','Ver menos ↑'):tr('View all →','Ver todos →');
    more.setAttribute('aria-expanded',all);
    const shown=all?projects:projects.slice(0,3);
    if(!shown.includes(selected))shown[2]=selected;
    for(const c of shown){
      const card=button(grid,'card',null,()=>{
        if(selected===c && clips(c).length){root.dataset.selected=c.id;setBrand();startClip(clips(c)[0]);featured.scrollIntoView({block:'center'});return;}
        selected=c;root.dataset.selected=c.id;draw();
        featured.querySelector('button').focus({preventScroll:true});
        if(featured.getBoundingClientRect().top<0)featured.scrollIntoView({block:'center'});
      });
      card.dataset.studio=c.id;
      card.setAttribute('aria-pressed',selected===c);
      artwork(card,c,false);
      const count=clips(c).length;
      const counter=make(card,'span','count');
      counter.innerHTML='<svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"><path d="M2 6l8-4 8 4-8 4zM2 10l8 4 8-4M2 14l8 4 8-4"/></svg>';
      counter.append(String(count));
      counter.setAttribute('aria-label',count+tr(' videos',' vídeos'));
      const caption=make(card,'span','caption');
      const project=c.projects?.[0]?.name;
      const waylanders=/^gato salvaje studio$/i.test(c.name);
      const name=(project||(waylanders?'The Waylanders':c.name))
        .replace(/^Gothic Remake$/i,'Gothic 1 Remake').replace(/^Remnant 2$/i,'Remnant II');
      make(caption,'strong','game',name);
      if(name!==c.name)make(caption,'span','studio',c.name);
      if(c.role)make(caption,'span','position',c.role);
      const engine=(c.engine||'').replace(/unreal engine\s*/i,'UE');
      if(engine)make(card,'span','engine',engine);
    }
  }
  draw();
};
