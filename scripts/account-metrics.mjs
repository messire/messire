// REST-only aggregate collector. Never serialize private repo names, URLs,
// commit messages, SHAs, PR titles or raw events.
export function aggregateCalendar(dayCounts,since,now){
 const start=new Date(since);start.setUTCHours(0,0,0,0);
 const end=new Date(now);end.setUTCHours(0,0,0,0);
 const calendar=[];
 for(let t=+start;t<=+end;t+=86400000){
  const date=new Date(t),key=date.toISOString().slice(0,10);
  calendar.push({date:key,weekday:date.getUTCDay(),count:dayCounts.get(key)||0,level:0});
 }
 const positive=calendar.map(a=>a.count).filter(n=>n>0).sort((a,b)=>a-b);
 for(const a of calendar)if(a.count)a.level=Math.min(4,1+Math.floor(4*positive.filter(n=>n<a.count).length/positive.length));
 let longestStreak=0,run=0;
 for(const a of calendar){run=a.count?run+1:0;longestStreak=Math.max(run,longestStreak)}
 let i=calendar.length-1;if(i>=0&&!calendar[i].count)i--;
 let currentStreak=0;for(;i>=0&&calendar[i].count;i--)currentStreak++;
 return {calendar,longestStreak,currentStreak};
}
export async function collectAccountMetrics(token,user,now,since,{publicOnly=false}={}){
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
 async function req(path){
  const response=await fetch('https://api.github.com'+path,{headers});
  if(response.status===409&&path.includes('/commits?'))return [];
  if(!response.ok)throw new Error('Metrics request failed ('+response.status+')');
  return response.json();
 }
 async function pages(path,cap=40,stop=null){
  const result=[];
  for(let page=1;page<=cap;page++){
   const a=await req(path+(path.includes('?')?'&':'?')+'per_page=100&page='+page);
   if(!Array.isArray(a))throw new Error('Unexpected response');
   result.push(...a);if(a.length<100||(stop&&a.some(stop)))return result;
  }
  throw new Error('Metrics pagination limit reached');
 }
 if(!publicOnly){const viewer=await req('/user');if(viewer.login?.toLowerCase()!==user.toLowerCase())throw new Error('Token owner mismatch')}
 const repoEndpoint=publicOnly?'/users/'+encodeURIComponent(user)+'/repos?type=owner&sort=full_name':'/user/repos?affiliation=owner&visibility=all';
 const repos=(await pages(repoEndpoint)).filter(r=>r.owner?.login?.toLowerCase()===user.toLowerCase()&&r.name.toLowerCase()!==user.toLowerCase()&&(!publicOnly||!r.private));
 let language={},releaseCount=0,closedIssues=0,issuesComplete=true,prs=0,activeRepos=0,complete=true;
 const months=new Map();
 for(let i=11;i>=0;i--){let m=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-i,1));months.set(m.toISOString().slice(0,7),[m.toLocaleString('en-US',{month:'short',timeZone:'UTC'}).toUpperCase(),0])}
 const circadian=Array.from({length:7},()=>Array(24).fill(0));
 const local=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Belgrade',year:'numeric',month:'2-digit',weekday:'short',hour:'2-digit',hourCycle:'h23'});
 const seen=new Set(),dayCounts=new Map();
 const isUser=a=>a?.login?.toLowerCase()===user.toLowerCase();
 const inRange=date=>Number.isFinite(+date)&&date>=since&&date<=now;
 const addDay=date=>{const key=date.toISOString().slice(0,10);dayCounts.set(key,(dayCounts.get(key)||0)+1)};
 for(const r of repos){
  const root='/repos/'+r.full_name.split('/').map(encodeURIComponent).join('/');
  let active=false;
  if(!r.fork){try{const l=await req(root+'/languages');for(const [n,v] of Object.entries(l))language[n]=(language[n]||0)+v}catch{complete=false}}
  try{releaseCount+=(await pages(root+'/releases')).filter(a=>!a.draft&&!a.prerelease).length}catch{complete=false}
  try{
   const commits=await pages(root+'/commits?author='+encodeURIComponent(user)+'&since='+encodeURIComponent(since.toISOString()));
   for(const a of commits){
    if(!isUser(a.author)||!a.commit?.author?.date)continue;
    const date=new Date(a.commit.author.date);if(!inRange(date))continue;
    active=true;if(seen.has(a.sha))continue;seen.add(a.sha);addDay(date);
    const p=Object.fromEntries(local.formatToParts(date).map(x=>[x.type,x.value]));
    const key=p.year+'-'+p.month;if(months.has(key))months.get(key)[1]++;
    const k=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(p.weekday);if(k>=0)circadian[k][Number(p.hour)]++;
   }
  }catch{complete=false}
  // /issues includes PRs, exposes author/date/state, and requires only read access.
  // Fetch authored issues and PRs separately from calendar eligibility rules.
  // Pull requests use their own endpoint because /issues?creator behavior for PRs varies.
  try{
   const pulls=await pages(root+'/pulls?state=all&sort=created&direction=desc',40,a=>new Date(a.created_at)<since);
   for(const a of pulls){const date=new Date(a.created_at);if(isUser(a.user)&&inRange(date)){prs++;active=true;addDay(date)}}
  }catch{complete=false}
  if(r.has_issues!==false){
   try{
    const issues=await pages(root+'/issues?state=closed&creator='+encodeURIComponent(user));
    for(const a of issues){if(!a.pull_request&&isUser(a.user))closedIssues++}
   }catch{issuesComplete=false}
  }
  if(active)activeRepos++;
 }
 const l=Object.entries(language).sort((a,b)=>b[1]-a[1]);const languages=l.slice(0,5);if(l.length>5)languages.push(['Other',l.slice(5).reduce((s,a)=>s+a[1],0)]);
 return {scope:publicOnly?'public':'authorized',totalRepos:repos.length,commits:seen.size,prs,closedIssues:issuesComplete?closedIssues:null,contributedRepos:activeRepos,releases:releaseCount,...aggregateCalendar(dayCounts,since,now),calendarLabel:'COMMITS + OPENED PRs // 365 DAYS',languages,months:[...months.values()],circadian,commitCoverage:(complete?'':'PARTIAL · ')+(publicOnly?'PUBLIC':'AUTHORIZED')+' OWNED DEFAULT-BRANCH COMMITS · 365 DAYS'};
}
