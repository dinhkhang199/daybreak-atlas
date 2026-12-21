'use strict';
const $ = id => document.getElementById(id);
let messageTimer;
function notify(msg){
  $('notice').textContent = msg;
  clearTimeout(messageTimer);
  messageTimer = setTimeout(()=> $('notice').textContent='',3000);
}
$('about').onclick=()=>$('how').closest('dialog').showModal();
$('close').onclick=()=>$('how').closest('dialog').close();
let saved = new Set();
try {
  const ids = JSON.parse(localStorage.getItem('daybreak.saves')||'[]');
  saved = new Set(stories.filter(x=>ids.includes(x.id)).map(x=>x.id));
} catch {}
const home = !!$('feature');
let topic='All', feature = stories[0];
function rotate(){
  const d = new Date();
  const n=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())-Date.UTC(2026,11,22))/86400000);
  const next = stories[((n%stories.length)+stories.length)%stories.length];
  $('today').textContent=d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'long',year:'numeric'});
  if (feature===next) return;
  feature=next;
  const hero=$('feature');
  for (const a of hero.querySelectorAll('a')) a.href=feature.id+'.html';
  hero.querySelector('img').src='art/'+feature.id+'.svg';
  hero.querySelector('img').alt=feature.alt;
  hero.querySelector('.pin').lastChild.textContent=feature.place;
  hero.querySelector('h1').textContent=feature.title;
  hero.querySelector('h1').classList.toggle('long',feature.title.length>42);
  hero.querySelector('p').textContent=feature.intro;
  hero.querySelector('[data-share]').dataset.share=feature.id;
  hero.querySelector('[data-save]').dataset.save=feature.id;
}
function render(){
  $('number').textContent=saved.size;
  for (const b of document.querySelectorAll('[data-save]')) {
    const on=saved.has(b.dataset.save);
    b.setAttribute('aria-pressed',String(on));
    b.title=on?'Remove bookmark':'Save story';
    b.setAttribute('aria-label',b.title+' · '+stories.find(x=>x.id===b.dataset.save).title);
  }
  if(!home) return;
  const only=location.hash==='#saved', show=!only && topic==='All';
  $('saved').href=only?'#':'#saved';
  $('saved').setAttribute('aria-current',only?'page':'false');
  $('saved').querySelector('span').textContent=only?'Show all':'Saved';
  $('saved').setAttribute('aria-label',only?'Return to all stories':'Saved stories');
  $('section').textContent=only?'Saved stories':show?'Around the world':topic;
  $('feature').hidden=!show;
  document.querySelector('.controls').hidden=only;
  let count=0;
  for(const tile of document.querySelectorAll('.tile')){
    const item=stories.find(s=>s.id===tile.dataset.id);
    tile.hidden=only?!saved.has(item.id):show?item===feature:item.topic!==topic;
    if(!tile.hidden) count++;
  }
  document.querySelector('.empty').hidden=!!count;
  for(const b of document.querySelectorAll('[data-topic]')) b.setAttribute('aria-pressed',b.dataset.topic===topic);
}
async function share(id){
  const url=new URL(id+'.html',location.href).href;
  const title=stories.find(x=>x.id===id).title;
  try{
    if(navigator.share) { await navigator.share({title,url});return; }
    await navigator.clipboard.writeText(url);
    notify('Story link copied');
  } catch(e){ if(e.name!=='AbortError') window.prompt('Copy this story link',url); }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button'); if(!b)return;
  const {save,share:id,topic:tag}=b.dataset;
  if(save){
    if(saved.has(save))saved.delete(save);else saved.add(save);
    try{
      localStorage.setItem('daybreak.saves',JSON.stringify([...saved]));
      notify(saved.has(save)?'Saved on this device':'Bookmark removed');
    } catch { notify('Bookmarks available for this visit only'); }
    render();
  }
  if(id) share(id);
  if(tag){topic=tag;render();}
});
async function loadFeed(f){
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),9000);
  try {
    const request=await fetch('https://'+f[1]+'/wp-json/wp/v2/posts?per_page=40&_fields=id,date,link,title',{
      signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',redirect:'error'
    });
    if(!request.ok) throw Error('Unavailable');
    return selectHeadlines(f,await request.json(),Date.now(),new Set(stories.map(s=>s.url)));
  } finally {clearTimeout(timer);}
}
async function refresh(){
  if($('refresh').disabled)return;
  $('refresh').disabled=true;
  $('status').textContent='Checking four publishers…';
  const good=(await Promise.allSettled(feeds.map(loadFeed))).filter(x=>x.status==='fulfilled');
  const used=new Set(),rows=[];
  const ordered=good.flatMap(x=>x.value.slice(0,3)).sort((a,b)=>b.date.localeCompare(a.date));
  for(const entry of ordered){
    if(used.has(entry.link)||used.has(entry.label))continue;
    used.add(entry.label);used.add(entry.link);
    const link=document.createElement('a');
    link.href=entry.link;link.rel="noreferrer";link.target="_blank";link.className="dispatch";
    for (const [kind,value] of [['span',entry.name],['strong',entry.label],['time',entry.date],['span','↗']]){
      const part=document.createElement(kind);part.textContent=value;
      if(kind==='time') {part.dateTime=value;part.textContent=new Date(value).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'});}
      if(kind!=='strong')part.className='small';
      link.append(part);
    }
    rows.push(link);
  }
  $('dispatches').replaceChildren(...rows);
  $('status').textContent=good.length
    ? 'Checked '+good.length+' of 4 publishers at '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})+'. '+(rows.length?'':'No matching headlines in this check.')
    : 'Live feeds are unavailable. The illustrated stories above are still here.';
  $('refresh').disabled=false;
  document.querySelector('.dot').classList.toggle('quiet',!rows.length);
  $('latest').textContent=rows.length?rows.length+' live headlines':'From the source';
}
if(home){
  rotate();
  $('refresh').onclick=refresh;
  $('all').onclick=()=>location.hash='';
  addEventListener('hashchange',()=>{topic='All';render();});
  refresh();
  setInterval(()=>{if(!document.hidden)refresh();},1800000);
  setInterval(()=>{rotate();render();},60000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){rotate();render();}});
}
render();
