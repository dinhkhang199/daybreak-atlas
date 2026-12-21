/* Generate all static pages. Run with node build.cjs */
const fs = require("node:fs");
const stories = require("./stories.js");
const root = "https://dinhkhang199.github.io/daybreak-atlas/";
const repo = "https://github.com/dinhkhang199/daybreak-atlas";
const paths = {
  save:"M5 21V4a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v17l-7-5z",
  share:"M12 15V3m-5 5 5-5 5 5M5 12H3v8h18v-8h-2",
  next:"M3 12h17m-7-7 7 7-7 7", back:"M21 12H4m7-7-7 7 7 7",
  down:"M12 3v17m-6-6 6 6 6-6", out:"M5 19 19 5M6 5h13v13",
  pin:"M12 22S4 14 4 9a8 8 0 0 1 16 0c0 5-8 13-8 13ZM15 9a3 3 0 1 0-6 0 3 3 0 0 0 6 0",
  info:"M12 11v6m0-10v.3M22 12a10 10 0 1 0-20 0 10 10 0 0 0 20 0",
  refresh:"M4 5v6h6M4 11a8 8 0 1 1 2 7",close:"M6 6l12 12M6 18 18 6"
};
const icon = k => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="${paths[k]}"/></svg>`;
const escape = s => s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const when = d => new Date(d).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",timeZone:"UTC"});
const save = s => `<button class="round" data-save="${s.id}" title="Save story" aria-label="Save ${escape(s.title)}" aria-pressed="false">${icon('save')}</button>`;
const share = s => `<button data-share="${s.id}" class="round" title="Share story" aria-label="Share story">${icon('share')}</button>`;
const image = s => `<img src="art/${s.id}.svg" width="960" height="600" alt="${s.alt}">`;
const logo = `<a class="logo" href="./"><img src="mark.svg" alt="">Daybreak</a>`;
const external = 'target="_blank" rel="noreferrer"';
function hero(s){
  return `<section class="lead" id="feature">
    <a class="art" href="${s.id}.html">${image(s)}<span class="pin">${icon('pin')}${s.place}</span></a>
    <div class="copy"><span class="tag">Story of the day</span><h1>${s.title}</h1><p>${s.intro}</p>
    <div class="actions"><a class="btn" href="${s.id}.html">Read story ${icon('next')}</a>${save(s)}${share(s)}</div></div>
  </section>`;
}
function card(s){
  return `<article class="tile" data-id="${s.id}" ${s===stories[0]?'hidden':''}>
   <a class="art" href="${s.id}.html">${image(s)}</a>
   <div class="line"><span class="cap"><b>${s.topic}</b>${s.place}</span>${save(s)}</div>
   <h3><a href="${s.id}.html">${s.title}</a></h3>
   <div class="small">${s.source} · ${when(s.date)}</div></article>`;
}
function home(){
  return `${hero(stories[0])}
    <div class="bar"><h2 id="section">Around the world</h2>
    <div class="controls" aria-label="Filter by subject" role="group">${["All","Nature","People","Health","Science"].map(t=>`<button class="switch" data-topic="${t}" aria-pressed="${t==="All"}">${t}</button>`).join("")}</div></div>
    <div class="grid">${stories.map(card).join("")}
    <div class="empty" hidden><h3>No stories saved here yet.</h3><p>Tap the bookmark on any story to keep it on this device.</p><button class="btn" id="all">Browse all stories</button></div></div>
    <section id="wire">
    <div class="bar"><h2>Fresh from the source</h2><button id="refresh" class="row">${icon('refresh')} Refresh</button></div>
    <p class="note">These headlines come directly from publishers. A filter looks for reported progress and discoveries. Check the original reporting before sharing.</p>
    <div id="status" class="small" role="status">Connecting to publishers…</div>
    <div id="dispatches"></div></section>`;
}
function story(s,i){
  const next=stories[(i+1)%stories.length];
  return `<article class="read"><div class="art">${image(s)}</div>
    <span class="tag">${s.topic} / ${s.place}</span><h1>${s.title}</h1>
    <div class="small">${s.source} · <time datetime="${s.date}">${when(s.date)}</time></div>
    <p>${s.intro}</p><p>${s.detail}</p>
    <aside><strong>Worth knowing</strong><br>${s.note}</aside>
    <div class="actions"><a class="btn" ${external} href="${escape(s.url)}">Original report ${icon("out")}</a>${save(s)}${share(s)}</div>
    <div class="small">Published by ${s.source} on ${when(s.date)}. <a href="art/${s.id}.png">View share card</a></div>
    <div class="line"><span class="tag">Up next</span><a href="${next.id}.html">${next.title} →</a></div></article>`;
}
function page(s,i){
  const title = s ? s.title+" · Daybreak" : "Daybreak · Good news from around the world";
  const desc = s ? s.intro : "Six illustrated stories of progress and a fresh stream of discoveries, with direct links to the people reporting them.";
  const image = root+"art/"+(s?.id||"cover")+".png";
  const url=root+(s?s.id+".html":"");
  return `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escape(title)}</title><meta name="description" content="${escape(desc)}">
<link rel="canonical" href="${url}"><link rel="icon" href="mark.svg" type="image/svg+xml"><link rel="stylesheet" href="style.css">
<meta name="theme-color" content="#fbf9f0"><meta property="og:type" content="${s?'article':'website'}"><meta property="og:site_name" content="Daybreak">
<meta property="og:title" content="${escape(title)}"><meta property="og:url" content="${url}">
<meta property="og:description" content="${escape(desc)}"><meta property="og:image" content="${image}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${s?.alt||stories[0].alt} Daybreak for poidh Base #1627.">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="${image}">
<script src="stories.js" defer></script><script src="wire.js" defer></script><script src="app.js" defer></script>
</head><body>
<header>${logo}<nav><button id="about" aria-label="How Daybreak works">${icon('info')}<span>How it works</span></button>
<a id="saved" href="./#saved" aria-label="Saved stories">${icon('save')}<span>Saved</span><span id="number">0</span></a></nav></header>
<main><div class="meta">${s?`<a class="jump" href="./">${icon('back')} All stories</a><span>Daybreak / ${s.topic}</span>`:`<span id="today">A little good news</span><a class="jump" href="#wire"><span class="dot quiet"></span><span id="latest">From the source</span> ${icon("down")}</a>`}</div>
${s?story(s,i):home()}</main>
<footer><span>Daybreak · Illustrated by OpenAI Codex for @dinhkhang199</span><div class="row"><a href="${repo}/issues/new?template=discovery.md" ${external}>Suggest a story</a><a href="${repo}" ${external}>Open source</a><a href="https://poidh.xyz/base/bounty/1627" ${external}>poidh #1627 ↗</a></div></footer>
<dialog aria-labelledby="how"><div class="line"><h2 id="how">How Daybreak works</h2><button aria-label="Close" id="close" class="round">${icon("close")}</button></div>
<p>Follow the link on each illustrated story to the original report. The dates are publication dates. The pictures are illustrations. OpenAI Codex wrote these summaries for @dinhkhang199 after checking the reports.</p>
<p><strong>A changing edition.</strong> The front story rotates at local midnight. The live list checks four publisher feeds on arrival and every half hour while open. Only recent headlines from those sites can appear. The filter screens for progress and skips many predictions, campaigns and sales. It can miss context.</p>
<p><strong>A quiet visit.</strong> No account or analytics. Bookmarks stay in your browser. Publishers receive normal web requests for the feeds. You can suggest a story in a public GitHub issue. Include a primary source and the date. Please leave private details out.</p>
<a href="${repo}" ${external}>See the code and selection rules ↗</a></dialog>
<div id="notice" role="status"></div></body></html>`;
}
fs.writeFileSync("index.html",page());
stories.forEach((s,i)=>fs.writeFileSync(s.id+".html",page(s,i)));
