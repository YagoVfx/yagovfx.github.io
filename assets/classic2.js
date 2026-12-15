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
  root.replaceChildren();
  const scene=valid(companies.find(c=>c.id==='c2')?.thumb);
  if(scene)root.style.setProperty('--scenery','url("'+scene+'")');
  const nav=make(make(root,'header'),'nav','wrap');
  const brand=make(nav,'div','brand');
  const logo=make(brand,'img');logo.src='YF_Logo.jpeg';logo.alt='';
  make(brand,'span',null,'YAGO FX');
  button(nav,'dev','Devlog',actions.devlog);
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
    ['Niagara','<path d="M10 3Q10 11 2 12Q10 13 10 21Q11 13 19 12Q11 11 10 3ZM18 2v5m-2.5-2.5h5M19 16v5m-2.5-2.5h5"/>']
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
  const featured=make(intro,'div');
  const heading=make(main,'div','heading');
  make(heading,'h2',null,tr('Selected projects','Proyectos destacados'));
  const more=button(heading,'',null,()=>{all=!all;root.dataset.expanded=all;draw();more.focus();});
  const grid=make(main,'section','grid');
  const foot=make(main,'footer');
  button(foot,'',tr('Español','English'),actions.language);
  if(data.vfxJobsPublic)button(foot,'','VFX Jobs',actions.jobs);
  if(reel?.enabled!==false && reel?.video) button(foot,'',reel.title||'Demo Reel',()=>play([reel]));
  if(tags.length>3)make(foot,'span',null,tags.slice(3).join(' · '));
  if(actions.editor)button(foot,'','⚙ Panel',actions.editor);
  const dialog=make(root,'dialog');
  dialog.setAttribute('aria-label',tr('Video player','Reproductor de vídeo'));
  dialog.onclose=()=>dialog.replaceChildren();
  dialog.onclick=e=>{if(e.target===dialog)dialog.close();};
  function play(list,company){
    if(!list.length)return;
    dialog.replaceChildren();
    const row=make(dialog,'div','row');
    const title=make(row,'strong');
    const close=button(row,'',tr('Close ×','Cerrar ×'),()=>dialog.close());
    const frame=make(dialog,'iframe');
    frame.allow='autoplay; fullscreen; picture-in-picture';
    frame.allowFullscreen=true;
    if(company?.role){
      make(dialog,'p','credits',[company.name,company.role,company.period].filter(Boolean).join(' · '));
      const desc=es && company.desc_es?company.desc_es:company.desc;
      if(desc)make(dialog,'p','description',desc);
    }
    const choices=make(dialog,'div','clips');
    function load(clip){
      const raw=valid(actions.embed(clip.video));
      if(!raw)return;
      const url=new URL(raw);
      url.searchParams.set('autoplay','1');
      title.textContent=frame.title=clip.title||'Video';
      frame.src=url.href;
      [...choices.children].forEach((el,i)=>el.setAttribute('aria-current',list[i]===clip));
    }
    if(list.length>1)list.forEach((clip,i)=>button(choices,'',clip.title||'Clip '+(i+1),()=>load(clip)));
    load(list[0]);
    dialog.showModal();
    close.focus();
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
    featured.replaceChildren();grid.replaceChildren();
    if(!selected)return;
    const videos=clips(selected);
    const hero=button(featured,'hero',null,()=>play(videos,selected));
    artwork(hero,selected,true);
    if(videos.length)make(hero,'span','play');
    else hero.disabled=true;
    const caption=make(hero,'span','caption');
    make(caption,'span',null,videos[0]?.title||selected.name);
    const duration=videos[0]?.duration || (videos[0]?.video?.includes('0We-UgJKJp8')?'3:06':'');
    if(duration)make(caption,'span',null,duration);
    more.hidden=projects.length<=3;
    more.textContent=all?tr('Show less ↑','Ver menos ↑'):tr('View all →','Ver todos →');
    more.setAttribute('aria-expanded',all);
    const shown=all?projects:projects.slice(0,3);
    if(!shown.includes(selected))shown[2]=selected;
    for(const c of shown){
      const card=button(grid,'card',null,()=>{
        if(selected===c && clips(c).length){play(clips(c),c);return;}
        selected=c;root.dataset.selected=c.id;draw();
        featured.querySelector('button').focus({preventScroll:true});
        if(featured.getBoundingClientRect().top<0)featured.scrollIntoView({block:'center'});
      });
      card.setAttribute('aria-pressed',selected===c);
      artwork(card,c,false);
      const caption=make(card,'span','caption');
      const project=c.projects?.[0]?.name;
      make(caption,'span',null,(c.id==='c1'&&project?project:c.name).replace(/^Gothic Remake$/i,'Gothic 1 Remake'));
      const engine=(c.engine||'').replace(/Unreal Engine\s*/i,'UE');
      make(caption,'small',null,c.id==='reel'?engine:['VFX',engine].filter(Boolean).join(' · '));
    }
  }
  draw();
};
