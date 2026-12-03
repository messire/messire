import fs from 'node:fs';
import {collectAccountMetrics} from './account-metrics.mjs';
const token=process.env.GITHUB_TOKEN;
if(!token)throw new Error('GITHUB_TOKEN required');
const user='messire', now=new Date(), since=new Date(now);since.setUTCDate(since.getUTCDate()-364);
const headers={Authorization:'Bearer '+token,Accept:'application/vnd.github+json','X-GitHub-Api-Version':'2022-11-28'};
async function req(path){const r=await fetch('https://api.github.com'+path,{headers});if(!r.ok)throw new Error(path+' '+r.status);return r.json()}
async function pages(path,max=20){const out=[];for(let p=1;p<=max;p++){const a=await req(path+(path.includes('?')?'&':'?')+'per_page=100&page='+p);if(!Array.isArray(a))throw new Error('Expected array');out.push(...a);if(a.length<100)return {items:out,complete:true}}return {items:out,complete:false}}
const data=JSON.parse(fs.readFileSync('data/snapshot.json','utf8'));
const all=(await pages('/users/'+user+'/repos?type=owner&sort=full_name')).items.filter(r=>!r.private&&r.name!==user);
data.publicRepos=all.length;
let language={},releaseTotal=0, langOK=true,relOK=true,commits=[],projectActivity={},complete=true;
for(const r of all){
 const root='/repos/'+r.full_name;
 if(!r.fork){try{const l=await req(root+'/languages');for(const [n,v] of Object.entries(l))language[n]=(language[n]||0)+v}catch(e){console.warn(String(e));langOK=false}}
 try{const p=await pages(root+'/releases',5);releaseTotal+=p.items.filter(a=>!a.draft&&!a.prerelease).length;relOK&&=p.complete}catch(e){console.warn(String(e));relOK=false}
 try{const p=await pages(root+'/commits?author='+user+'&since='+encodeURIComponent(since.toISOString()),15);complete&&=p.complete;const c=p.items.filter(a=>a.author?.login===user).map(a=>({repo:r.name,date:a.commit.author.date,message:a.commit.message.split('\n')[0].slice(0,200),sha:a.sha,url:a.html_url})).sort((a,b)=>b.date.localeCompare(a.date));commits.push(...c);if(c.length)projectActivity[r.name]={count:c.length,latest:c[0].date}}catch(e){console.warn(String(e));complete=false}
}
if(langOK){const l=Object.entries(language).sort((a,b)=>b[1]-a[1]);data.languages=l.slice(0,5);if(l.length>5)data.languages.push(['Other',l.slice(5).reduce((s,a)=>s+a[1],0)])}
if(relOK)data.releases=releaseTotal;
if(commits.length){
 commits.sort((a,b)=>b.date.localeCompare(a.date));const unique=[...new Map(commits.map(c=>[c.sha,c])).values()];
 data.logs=unique.slice(0,10);data.projectActivity=projectActivity;
 const months=new Map();for(let i=11;i>=0;i--){let m=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth()-i,1));months.set(m.toISOString().slice(0,7),[m.toLocaleString('en-US',{month:'short',timeZone:'UTC'}).toUpperCase(),0])}
 const circ=Array.from({length:7},()=>Array(24).fill(0));
 const local=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Belgrade',year:'numeric',month:'2-digit',weekday:'short',hour:'2-digit',hourCycle:'h23'});
 for(const c of unique){const p=Object.fromEntries(local.formatToParts(new Date(c.date)).map(x=>[x.type,x.value]));const key=p.year+'-'+p.month;if(months.has(key))months.get(key)[1]++;const k=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].indexOf(p.weekday);if(k>=0)circ[k][Number(p.hour)]++}
 data.months=[...months.values()];data.circadian=circ;data.commitCoverage=(complete?'PUBLIC DEFAULT-BRANCH COMMITS':'PARTIAL PUBLIC DEFAULT-BRANCH COMMITS')+' · 365 DAYS';
}
try{
 const query='query($login:String!,$from:DateTime!,$to:DateTime!){user(login:$login){issues(states:CLOSED){totalCount} repositoriesContributedTo(first:1,contributionTypes:[COMMIT,ISSUE,PULL_REQUEST,REPOSITORY]){totalCount} contributionsCollection(from:$from,to:$to){totalCommitContributions totalPullRequestContributions contributionCalendar{weeks{contributionDays{date weekday contributionCount contributionLevel}}}}}}';
 const response=await fetch('https://api.github.com/graphql',{method:'POST',headers:{...headers,'Content-Type':'application/json'},body:JSON.stringify({query,variables:{login:user,from:since.toISOString(),to:now.toISOString()}})});
 const j=await response.json();if(!response.ok||j.errors||!j.data?.user)throw new Error('Contribution query unavailable: '+JSON.stringify(j.errors||response.status));
 const u=j.data.user,c=u.contributionsCollection;
 data.commits=c.totalCommitContributions;data.prs=c.totalPullRequestContributions;data.closedIssues=u.issues.totalCount;data.contributedRepos=u.repositoriesContributedTo.totalCount;
 const levels={NONE:0,FIRST_QUARTILE:1,SECOND_QUARTILE:2,THIRD_QUARTILE:3,FOURTH_QUARTILE:4};
 data.calendar=c.contributionCalendar.weeks.flatMap(w=>w.contributionDays.map(a=>({date:a.date,weekday:a.weekday,count:a.contributionCount,level:levels[a.contributionLevel]||0})));
 let best=0,run=0;for(const a of data.calendar){run=a.count?run+1:0;best=Math.max(best,run)}data.longestStreak=best;
 let i=data.calendar.length-1; if(i>=0&&!data.calendar[i].count)i--;let streak=0;for(;i>=0&&data.calendar[i].count;i--)streak++;data.currentStreak=streak;
}catch(e){console.warn(String(e))}
// Recompute opt-in aggregate data each run. Fail closed to public metrics.
delete data.privateAggregates;
if(process.env.PROFILE_METRICS_TOKEN){
 try{data.privateAggregates=await collectAccountMetrics(process.env.PROFILE_METRICS_TOKEN,user,now,since);console.log('Authorized aggregate metrics collected.')}
 catch{console.warn('Authorized metrics unavailable; using public metrics only. Check token permissions and access.')}
}
data.sync=now.toISOString();fs.writeFileSync('data/snapshot.json',JSON.stringify(data,null,2)+'\n');
