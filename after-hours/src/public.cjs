// Fetch only aggregate counts visible on the public GitHub profile. No login cookies.
const {login,firstYear}=require('../profile.json');
const assert=require('node:assert/strict');
const iso=ts=>new Date(ts).toISOString().slice(0,10);
const day=86_400_000;
async function get(path,api=false){
  const opts={headers:{'User-Agent':'mizu-codes-profile-builder','Accept':api?'application/vnd.github+json':'text/html'}};
  if(api && process.env.GITHUB_TOKEN)opts.headers.Authorization='Bearer '+process.env.GITHUB_TOKEN;
  const url=(api?'https://api.github.com':'https://github.com')+path;
  for(let i=0;i<3;i++){
    try{
      const response=await fetch(url,{...opts,signal:AbortSignal.timeout(20000)});
      if(!response.ok)throw Error('HTTP '+response.status+' at '+path);
      return await (api?response.json():response.text());
    }catch(e){if(i===2)throw e;await new Promise(r=>setTimeout(r,2000*(i+1)))}
  }
}
function parseYear(year,html){
  const expected=html.match(/([\d,]+)\s+contributions?\s+in\s+(?:\d{4}|the last year)/i);
  if(!expected)throw Error('GitHub changed the public calendar heading in '+year+'. Retaining the previous snapshot.');
  const ids=new Map();
  for(const [tag] of html.matchAll(/<td\b[^>]*\bdata-date="[^"]+"[^>]*>/gi)){
    const id=tag.match(/\bid="([^"]+)"/)?.[1];
    const date=tag.match(/\bdata-date="([^"]+)"/)?.[1];
    if(id&&date.startsWith(year+'-')) ids.set(id,date);
  }
  const out={},counted=new Set();
  for(const [,id,value] of html.matchAll(/<tool-tip\b[^>]*\bfor="([^"]+)"[^>]*>\s*(No|[\d,]+) contributions? on/gi)){
    if(!ids.has(id))continue;
    const k=ids.get(id);
    if(counted.has(k))throw Error('Duplicate day '+k);
    counted.add(k);
    const n=Number(value.replaceAll(',',''))||0;
    if(n)out[k]=n;
  }
  assert(ids.size>0 && counted.size===ids.size,'Incomplete public calendar for '+year);
  assert.equal(Object.values(out).reduce((a,b)=>a+b,0),Number(expected[1].replaceAll(',','')),'Unexpected contribution total in '+year);
  return out;
}
async function readPublic(){
  assert(/^[a-zA-Z0-9-]{1,39}$/.test(login));
  const asOf=iso(Date.now()), year=Number(asOf.slice(0,4));
  assert(firstYear>=2008&&firstYear<=year);
  const days={};
  for(let y=firstYear;y<=year;y++){
    const page=await get('/users/'+login+'/contributions?from='+y+'-01-01&to='+y+'-12-31');
    Object.assign(days,parseYear(y,page));
  }
  const langs=[];
  for(let p=1;;p++){
    const repos=await get('/users/'+login+'/repos?type=owner&per_page=100&page='+p,true);
    assert(Array.isArray(repos));
    for(const r of repos){
      if(r.fork||r.private||r.name.toLowerCase()===login.toLowerCase())continue;
      const lang=await get('/repos/'+login+'/'+encodeURIComponent(r.name)+'/languages',true);
      assert(lang && Object.values(lang).every(v=>Number.isSafeInteger(v)&&v>=0),'Invalid language data');
      langs.push(lang);
    }
    if(repos.length<100)break;
  }
  return summarize({asOf,days,languages:langs});
}
function summarize({asOf,days,languages}){
  const end=Date.parse(asOf);
  assert(Number.isFinite(end)&&iso(end)===asOf);
  const dates=Object.keys(days).filter(d=>d<=asOf).sort();
  assert(dates.length,'No public calendar data');
  let total=0,cur=0,best=0,last=0;
  for(const date of dates){
    const t=Date.parse(date);
    assert(iso(t)===date && Number.isSafeInteger(days[date]) && days[date]>0);
    total+=days[date];
    cur=t===last+day?cur+1:1;
    best=Math.max(cur,best);last=t;
  }
  if(last<end-day)cur=0;
  const first=end-(52*7+new Date(end).getUTCDay())*day;
  const counts=Array.from({length:371},(_,i)=>days[iso(first+day*i)]||0);
  const active=counts.filter(Boolean).sort((a,b)=>a-b);
  const thresholds=[.25,.5,.75].map(p=>active[Math.floor((active.length-1)*p)]||1);
  const levels=counts.map(n=>!n?0:1+thresholds.filter(k=>n>k).length);
  const totals=new Map();
  for(const repo of languages)for(const [lang,bytes] of Object.entries(repo)){
    if(!bytes)continue;
    const s=totals.get(lang)||{name:lang,bytes:0,n:0};
    s.bytes+=bytes;s.n++;totals.set(lang,s);
  }
  // Match the old card's size_weight=0.5 and count_weight=0.5.
  const top=Array.from(totals.values(),x=>[x.name,Math.sqrt(x.bytes*x.n)])
    .sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0])).slice(0,6);
  assert(top.length>0,'No public language data');
  const sum=top.reduce((n,l)=>n+l[1],0);
  return {asOf,first:dates[0],total,current:cur,longest:best,levels,
    languages:top.map(([name,score])=>[name,Number((score*100/sum).toFixed(2))])};
}
module.exports={readPublic,summarize,parseYear};
