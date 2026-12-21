const test=require("node:test");
const assert=require("node:assert/strict");
const fs=require("node:fs");
const {selectHeadlines,feeds}=require("./wire.js");
const stories=require("./stories.js");
const base="https://dinhkhang199.github.io/daybreak-atlas/";
const row={title:{rendered:"A colony of seabirds returns to the coast"},date:"2026-12-21T12:00:00",link:"https://www.birdlife.org/news/good/"};
const select=(change={},skip=[])=>selectHeadlines(feeds[0],[{...row,...change}],Date.UTC(2026,11,22),new Set(skip));
test("matches progress in a publisher headline",()=>assert.equal(select()[0].label,row.title.rendered));
test("handles missing data and dates outside the feed window",()=>{
  for(const date of ["2026-12-01","2025-01-01T08:00:00","2030-01-01T08:00:00",null,"invalid"])assert.deepEqual(select({date}),[]);
  assert.deepEqual(select({title:null}),[]);
  assert.deepEqual(select({},[row.link]),[]);
});
test("drops unrelated destinations",()=>{
  for(const link of ["https://example.com/news/item/","https://www.birdlife.org/store/item/","http://www.birdlife.org/news/item/"])assert.deepEqual(select({link}),[]);
});
test("rejects promotional headlines and predictions",()=>{
  for(const rendered of ["Donate to help our birds make a comeback","This colony might return tomorrow","Wildlife returns to the forest?","Crane population declines despite recovery efforts","<i>The albatross returns to the coast</i>"])
    assert.deepEqual(select({title:{rendered}}),[]);
});
test("each of the six reports has a unique page, source and 1200 × 630 card",()=>{
  assert.equal(new Set(stories.map(x=>x.url)).size,6);
  assert.equal(new Set(stories.map(x=>x.id)).size,6);
  const seen=new Set();
  for(const s of [...stories,{id:"cover"}]){
    const cover=s.id==="cover", slug=cover?"index":s.id;
    const html=fs.readFileSync(slug+".html","utf8");
    if(!cover) assert.ok(html.includes(s.url));
    assert.ok(html.includes('property="og:url" content="'+base+(cover?'':slug+'.html')+'"'));
    assert.ok(html.includes('property="og:image" content="'+base+'art/'+s.id+'.png"'));
    assert.ok(html.includes("https://poidh.xyz/base/bounty/1627"));
    const png=fs.readFileSync('art/'+s.id+'.png');
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,630]);
    seen.add(png.toString('base64'));
  }
  assert.equal(seen.size,7);
});
