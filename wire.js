/* Only read publisher headlines, dates and URLs. No third-party scripts. */
const feeds = [
  ["BirdLife", "www.birdlife.org", /\/news\//, /\b(recover(?:y|ed|ing)|returns?|comeback|rebounds?|back in|reintroduc\w+|restored|rediscovered|saved|hatch\w*|successfully)\b/i],
  ["Earth Day", "www.earthday.org", /^\/[^?]+\/$/, /^positive news you can use\b/i],
  ["NASA Science", "science.nasa.gov", /^\/(missions|science-news|universe|solar-system|earth|learning-resources)\//, /\b(discover\w*|reveals?|unveils?|captures?|helps?|discovery|finds|volunteers|milestone|solves?|first images?|recovered)\b/i],
  ["Oceana", "oceana.org", /^\/blog\//, /\b(wins?|victor(?:y|ies)|protected|success\w*|discovered|saves?|restored|recovers?|returns?)\b/i]
];
function selectHeadlines(feed,rows,now,excluded) {
  const [name,host,path,include] = feed;
  if(!Array.isArray(rows)) return [];
  const result = [];
  for (const row of rows.slice(0,40)) {
    try {
      const u = new URL(row.link);
      if (u.origin !== 'https://'+host || u.username || u.password || u.search || u.hash ||
          !path.test(u.pathname) || excluded.has(u.href)) continue;
      if (!/^\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d$/.test(row.date)) continue;
      const date = row.date.slice(0,10);
      const age = now-Date.parse(date);
      if (!Number.isFinite(age) || age < -86400000 || age > 90*86400000) continue;
      const raw = row.title.rendered;
      if(typeof raw !== 'string' || raw.length>310) continue;
      const label=raw.replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(+n))
        .replace(/&amp;/g,'&').replace(/&nbsp;/g,' ').replace(/&quot;/g,'"').replace(/\s+/g,' ').trim();
      if(label.length < 18 || label.length>138 || !include.test(label)) continue;
      if (/[<>?!]|\b(?:no|not|never|fail\w*|dead\w*|die[sd]?|death\w*|disaster|crisis|threat\w*|extinct\w*|loss\w*|danger\w*|record low|declin\w*|damage\w*|unlikely|under fire|risk\w*|kill\w*|attack\w*|war|worst|could|might|may|next week|will|plans?|hopes?|need\w*|you won't|sponsored|shop|giveaway|buy|sale|donate|discount|petition|press release|gift|deal|join us|watch live|fundraiser)\b/i.test(label)) continue;
      result.push({name,date,label,link:u.href});
    } catch { /* One malformed item must not hide other stories. */ }
  }
  return result;
}
if(typeof module!=='undefined') module.exports={feeds,selectHeadlines};
