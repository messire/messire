// Optional account-wide telemetry. This module never returns repository names,
// commit messages, commit SHAs, URLs, or per-private-repository statistics.
export async function collectAccountMetrics(token,user,now,since){
 const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
 async function req(path,options={}){
  const response=await fetch('https://api.github.com'+path,{...options,headers:{...headers,...options.headers}});
  if(response.status===409&&path.includes('/commits?'))return [];
  if(!response.ok)throw new Error('Account metrics request failed ('+response.status+')');
  return response.json();
 }
 async function pages(path,cap=40){
  const result=[];
  for(let page=1;page<=cap;page++){
   const a=await req(path+(path.includes('?')?'&':'?')+'per_page=100&page='+page);
   if(!Array.isArray(a))throw new Error('Unexpected response');
   result.push(...a);if(a.length<100)return result;
  }
  throw new Error('Account metrics pagination limit reached');
 }
 const viewer=await req('/user');
 if(viewer.login?.toLowerCase()!==user.toLowerCase())throw new Error('Token owner mismatch');
 const repos=(await pages('/user/repos?affiliation=owner&visibility=all')).filter(r=>r.owner?.login?.toLowerCase()===user.toLowerCase()&&r.name.toLowerCase()!==user.toLowerCase());
 let language={},releaseCount=0;
 const months=new Map();
 for(let i=11;i>=0;i--){let m=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-i,1));months.set(m.toISOString().slice(0,7),[m.toLocaleString('en-US',{month:'short',timeZone:'UTC'}).toUpperCase(),0])}
 const circadian=Array.from({length:7},()=>Array(24).fill(0));
 const local=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Belgrade',year:'numeric',month:'2-digit',weekday:'short',hour:'2-digit',hourCycle:'h23'});
 const seen=new Set();
 for(const r of repos){
  const root='/repos/'+r.full_name.split('/').map(encodeURIComponent).join('/');
  if(!r.fork){const l=await req(root+'/languages');for(const [n,v] of Object.entries(l))language[n]=(language[n]||0)+v}
  releaseCount+=(await pages(root+'/releases')).filter(a=>!a.draft&&!a.prerelease).length;
  const commits=await pages(root+'/commits?author='+encodeURIComponent(user)+'&since='+encodeURIComponent(since.toISOString()));
  for(const a of commits){
   if(a.author?.login!==user||seen.has(a.sha)||!a.commit?.author?.date)continue;
   const date=new Date(a.commit.author.date);if(!Number.isFinite(+date)||date<since||date>now)continue;
   seen.add(a.sha);
   const p=Object.fromEntries(local.formatToParts(date).map(x=>[x.type,x.value]));
   const key=p.year+'-'+p.month;if(months.has(key))months.get(key)[1]++;
   const k=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(p.weekday);if(k>=0)circadian[k][Number(p.hour)]++;
  }
 }
 const query='query($from:DateTime!,$to:DateTime!){viewer{login issues(states:CLOSED){totalCount} repositoriesContributedTo(first:1,contributionTypes:[COMMIT,ISSUE,PULL_REQUEST,REPOSITORY]){totalCount} contributionsCollection(from:$from,to:$to){totalCommitContributions totalPullRequestContributions contributionCalendar{weeks{contributionDays{date weekday contributionCount contributionLevel}}}}}}';
 const g=await req('/graphql',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({query,variables:{from:since.toISOString(),to:now.toISOString()}})});
 if(g.errors||!g.data?.viewer?.contributionsCollection)throw new Error('Account contribution query unavailable');
 const u=g.data.viewer,c=u.contributionsCollection;
 if(u.login?.toLowerCase()!==user.toLowerCase())throw new Error('Contribution owner mismatch');
 const levels={NONE:0,FIRST_QUARTILE:1,SECOND_QUARTILE:2,THIRD_QUARTILE:3,FOURTH_QUARTILE:4};
 const calendar=c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(a=>({date:a.date,weekday:a.weekday,count:a.contributionCount,level:levels[a.contributionLevel]||0})));
 let longestStreak=0,run=0;for(const a of calendar){run=a.count?run+1:0;longestStreak=Math.max(longestStreak,run)}
 let i=calendar.length-1;if(i>=0&&!calendar[i].count)i--;let currentStreak=0;for(;i>=0&&calendar[i].count;i--)currentStreak++;
 const l=Object.entries(language).sort((a,b)=>b[1]-a[1]);const languages=l.slice(0,5);if(l.length>5)languages.push(['Other',l.slice(5).reduce((s,a)=>s+a[1],0)]);
 // Explicit allowlist: only aggregate values reach the public snapshot.
 return {scope:'authorized',totalRepos:repos.length,commits:c.totalCommitContributions,prs:c.totalPullRequestContributions,closedIssues:u.issues.totalCount,contributedRepos:u.repositoriesContributedTo.totalCount,releases:releaseCount,calendar,longestStreak,currentStreak,languages,months:[...months.values()],circadian,commitCoverage:'AUTHORIZED OWNED DEFAULT-BRANCH COMMITS · 365 DAYS'};
}
