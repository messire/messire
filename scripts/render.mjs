import fs from 'node:fs';
import path from 'node:path';
function render(cfg,d){
 const W=840, bg="#0d1015", panel="#15191f", line="#49402b", yellow="#fcee0a", red="#ff415d", teal="#00e5df", orange="#ffad54", fg="#e2e3dc", muted="#aaaeb1", dim="#92979b";
 const esc=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,"");
 const txt=(x,y,s,size=12,color=fg,weight=400,mono=false,extra="")=>`<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}" font-family="${mono?"Consolas, Liberation Mono, monospace":"Segoe UI, Arial, sans-serif"}" ${extra}>${esc(s)}</text>`;
 const rect=(x,y,w,h,fill=panel,stroke=line,r=0,extra="")=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${fill}" stroke="${stroke}" ${extra}/>`;
 const ln=(x,y,x2,y2,c=line,extra="")=>`<path d="M${x} ${y}L${x2} ${y2}" stroke="${c}" fill="none" ${extra}/>`;
 const label=(x,y,s,c=dim)=>txt(x,y,s,10,c,400,true,`letter-spacing=".8"`);
 const end=(x,y,s,size=10,c=dim)=>txt(x,y,s,size,c,400,true,`text-anchor="end"`);
 const head=(idx,name,meta="")=>label(18,24,idx+" // "+name,yellow)+ln(Math.min(420,30+(idx.length+name.length+4)*7.1),20,meta?W-180:W-18,20)+end(W-18,24,meta);
 const svg=(h,body,name)=>`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${h}" viewBox="0 0 ${W} ${h}" role="img" aria-label="${esc(name)}"><title>${esc(name)}</title><style>.outer{stroke:#52472d}@media(prefers-color-scheme:light){.outer{stroke:#68717a}}@media(prefers-reduced-motion:reduce){.motion{display:none}}</style><rect class="outer" x=".5" y=".5" width="${W-1}" height="${h-1}" rx="2" fill="${bg}"/>${body}</svg>`;
 const files={}; const save=(n,h,b,a)=>files["assets/"+n+".svg"]=svg(h,b,a);
 const fmt=n=>Number.isFinite(n)?n.toLocaleString("en-US"):"—";
 const wrap=(s,max)=>{let a=[],r="";for(let w of String(s).split(" ")){if(r&&r.length+w.length+1>max){a.push(r);r=w}else r+=(r?" ":"")+w}if(r)a.push(r);return a};
 const datefmt=(date)=>{try{return new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Belgrade",day:"2-digit",month:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).format(new Date(date)).replace(",","")}catch{return ""}};
 const icon=(x,y,k,c)=>{let p=["<path d='M2 5l3-3m-3 3l3 3m7-6l3 3-3 3M9 1L7 9'/>","<ellipse cx='8' cy='2.5' rx='6' ry='2'/><path d='M2 2.5v6c0 3 12 3 12 0v-6M2 5.5c0 3 12 3 12 0'/>","<rect x='2' y='1' width='12' height='8' rx='1'/><path d='M5 12h6M8 9v3'/>","<path d='M8 1l6 3v6l-6 3-6-3V4zM2 4l6 3 6-3M8 7v6'/>","<path d='M8 3v4M3 11V7h10v4'/><rect x='6' y='0' width='4' height='3'/><rect x='1' y='10' width='4' height='3'/><rect x='11' y='10' width='4' height='3'/>","<circle cx='8' cy='6' r='4'/><path d='M8 0v2M8 10v3M2 6H0m12 0h3M2 1l3 2m6 6l3 3'/>","<path d='M8 1l6 2v4c0 3-3 5-6 6-3-1-6-3-6-6V3zM5 7l2 2 4-4'/>","<path d='M5 1h6M7 1v5l-5 6h12L9 6V1M5 9h6'/>"][k%8];return `<g transform="translate(${x} ${y}) scale(.8)" stroke="${c}" stroke-width="1.15" stroke-linecap="round" stroke-linejoin="round" fill="none">${p}</g>`};
 // Banner
 let b=`<defs><linearGradient id="hero" x2="1" y2="1"><stop stop-color="#111319"/><stop offset=".64" stop-color="#2c1c1c"/><stop offset="1" stop-color="#17121a"/></linearGradient><pattern id="grid" width="23" height="23" patternUnits="userSpaceOnUse"><path d="M23 0H0V23" fill="none" stroke="#403124" stroke-width=".4"/></pattern></defs>${rect(1,1,838,192,"url(#hero)","none")}${rect(1,1,838,192,"url(#grid)","none")}`;
 b+=`<path d="M10 24V10H44M796 183h34v-15" fill="none" stroke="${red}" stroke-width="2"/>`+label(20,28,"KHAGEN.DEV // PERSONAL CYBERDECK",orange)+end(820,28,"● LINK ESTABLISHED",10,teal)+ln(1,41,839,41,"#81751a");
 b+=`<g><text x="18" y="106" font-family="Consolas,monospace" font-size="65" font-weight="900" fill="${red}" opacity=".65">KHAGEN</text>${txt(20,104,"KHAGEN",65,yellow,900,true,`letter-spacing="3"`)}<animate class="motion" attributeName="opacity" values="1;1;.72;1;1" keyTimes="0;.94;.95;.97;1" dur="7s" repeatCount="indefinite"/></g>`+label(22,135,"SOFTWARE ENGINEER / NETRUNNER",fg)+label(22,174,"OPERATOR DOSSIER  ·  ACCESS LEVEL: PUBLIC");
 for(let r of [22,31,41])b+=`<circle cx="734" cy="112" r="${r}" fill="none" stroke="#796626" ${r===41?'stroke-dasharray="2 5"':""}/>`;
 b+=`<path d="M654 80h32l20 20h56l20-20h30M654 144h32l20-20h56l20 20h30" stroke="#746325" fill="none"/><rect x="718" y="96" width="32" height="32" transform="rotate(45 734 112)" fill="none" stroke="${yellow}"/><circle cx="734" cy="112" r="4" fill="${yellow}"><animate class="motion" attributeName="opacity" values=".3;1;.3" dur="2.88s" repeatCount="indefinite"/></circle>`;
 save("00-banner",194,b,"KHAGEN · Software Engineer / Netrunner");
 // Identity
 b=head("01","IDENTITY","OPERATOR // 001");let id=[["EXPERIENCE","15+ years"],["CLASS","Netrunner"],["ROLE","Software Engineer"],["SPECIALIZATION","Software Architecture"],["CURRENT FOCUS","AI Agent Orchestration / SRE"],["LOCATION","Belgrade, Serbia"],["AFFILIATION","khagendev.com"]];
 id.forEach(([k,v],i)=>{let x=18+i%2*411,y=49+Math.floor(i/2)*52;b+=label(x,y,k)+txt(x,y+20,v,14,k==="CLASS"?yellow:fg,650)+ln(x,y+30,x+392,y+30)});save("01-identity",258,b,"Identity: 15+ years; Netrunner; Software Engineer; Software Architecture; AI Agent Orchestration / SRE; Belgrade, Serbia; khagendev.com");
 // Stack
 b=head("02","CYBERDECK","08 SUBSYSTEMS");let y=40;
 const typeFor=(n,m)=>{if(/^(C#|SQL|Python|Rust|TypeScript|JavaScript)$/.test(n))return 0;if(/PostgreSQL|SQL|Oracle|MongoDB|Redis|LiteDB|Storage|pgvector|MinIO/.test(n))return 1;if(/Angular|React|Next.js|WPF|SolidJS|xterm/.test(n))return 2;if(/Docker|Kubernetes|Helm|Tauri|\\.NET|Node.js|EF Core|Dapper/.test(n))return 3;if(/REST|gRPC|GraphQL|WebSocket|SignalR|Microservices|Architecture|DDD|CQRS|Saga|Outbox|Pub\/Sub|Orchestration/.test(n))return 4;if(/LLM|AI Agents|Memory|Claude|Prompt|Context/.test(n))return 5;if(/Security|OAuth|OIDC|JWT|RBAC|Fault|Resilience|SRE|Incident/.test(n))return 6;return m===7?7:m===6?6: m===4?4:0};
 const ic=["#66a6e1","#00c7cc","#48bbc5","#b89bf0","#67bfab","#ff748a","#ff7b83","#ffb664"];
 function items(arr,m){let rows=[[]],x=0;for(let n of arr){let w=n.length*5.8+25;if(x+w>378&&x){rows.push([]);x=0}rows.at(-1).push([n,x]);x+=w}return rows}
 for(let i=0;i<cfg.modules.length;i+=2){let pair=cfg.modules.slice(i,i+2).map(([name,arr],j)=>({name,arr,rows:items(arr,i+j)}));let h=39+Math.max(...pair.map(p=>p.rows.length))*20;pair.forEach((p,j)=>{let x=18+j*406,m=i+j;b+=rect(x,y,398,h,panel,line)+label(x+12,y+19,String(m+1).padStart(2,"0")+" / "+p.name,m===5?"#ff748a":yellow)+end(x+385,y+19,String(p.arr.length).padStart(2,"0")+" INST.");p.rows.forEach((row,r)=>row.forEach(([n,dx])=>{let k=typeFor(n,m);b+=icon(x+12+dx,y+31+r*20,k,ic[k])+txt(x+26+dx,y+41+r*20,n,11,fg)}))});y+=h+10}
 save("02-cyberdeck",y+8,b,"Cyberdeck: "+cfg.modules.map(x=>x[0]+": "+x[1].join(", ")).join("; "));
 // Projects rendered as individual linked cards in README; equal-size rows and same section art.
 b=head("03","ACTIVE OPERATIONS","13 PROJECTS / CONCEPTS");save("03-operations",38,b,"Active Operations");
 function card(p,i,w,h){const [name,sub,desc,stack,repo,url,state]=p;let c=i===1?"#ff6175":i===2?teal:yellow;let z=rect(.5,.5,w-1,h-1,panel,line,2);let shift=i<3?65:0;
 if(i<3){let cx=w/2,cy=35;z+=rect(1,1,w-2,58,i===1?"#25191f":i===2?"#142729":"#26251b","none");if(i===2){for(let j=0;j<14;j++){let val=9+(j*19)%35;z+=rect(18+j*(w-36)/14,51-val,(w-36)/14-3,val,j%3===0?teal:"#28605c","none")}}else{for(let j=0;j<8;j++){let px=cx+Math.cos(j*Math.PI/4)*(w*.36),py=cy+Math.sin(j*Math.PI/4)*19;z+=ln(cx,cy,px,py,c,`opacity=".42"`)+`<circle cx="${px}" cy="${py}" r="2.5" fill="${c}"/>`}z+=`<circle cx="${cx}" cy="${cy}" r="14" fill="none" stroke="${c}" stroke-dasharray="2 3"/><rect x="${cx-7}" y="${cy-7}" width="14" height="14" transform="rotate(45 ${cx} ${cy})" stroke="${c}" fill="${bg}"/>`}}
 z+=txt(12,20+shift,name,i<3?13:13,c,700,true)+ (url?txt(w-18,20+shift,"↗",12,c,600,true):"")+txt(12,38+shift,sub,11,muted,600);
 wrap(desc,Math.floor((w-24)/6.1)).slice(0,3).forEach((s,j)=>z+=txt(12,56+shift+j*15,s,11,fg));
 wrap(stack,Math.floor((w-24)/5.6)).slice(0,2).forEach((s,j)=>z+=txt(12,h-36+j*13,s,10,dim));
 z+=txt(12,h-10,"● "+state,10,state==="public"?teal:state==="private"?muted:orange,400,true);
 return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(name+" — "+sub+". "+desc)}"><title>${esc(name+" — "+desc)}</title>${z}</svg>`}
 cfg.projects.forEach((p,i)=>files["assets/project-"+String(i+1).padStart(2,"0")+".svg"]=card(p,i,i<3?272:409,i<3?205:132));
 [["personal","PERSONAL OPERATIONS // ADDITIONAL"],["experimental","EXPERIMENTAL OPERATIONS"],["professional","PROFESSIONAL OPERATIONS"]].forEach(([id,name])=>save("03-"+id,32,label(18,20,name,orange)+ln(Math.min(330,30+name.length*6.4),16,822,16),name));
 // Telemetry
 b=head("04","SYSTEM TELEMETRY",d.sync?"SYNC // "+d.sync.slice(0,10):"AWAITING FIRST SYNC");let stats=[[d.scope==="authorized"?"Repositories":"Public repos",d.scope==="authorized"?d.totalRepos:d.publicRepos],["Commits / year",d.commits],["PRs opened / year",d.prs],["Releases",d.releases],["Closed issues",d.closedIssues],["Current streak",d.currentStreak],["Longest streak",d.longestStreak],["Active repos / year",d.contributedRepos]];
 stats.forEach(([n,v],i)=>{let x=18+i%4*202,y=41+Math.floor(i/4)*49;b+=rect(x,y,194,43,panel,line)+txt(x+9,y+25,fmt(v),19,teal,700,true)+txt(x+9,y+37,n,9,muted)});
 b+=label(18,158,"ACTIVITY MATRIX",yellow)+end(822,158,d.calendar?.length?(d.calendarLabel||"CONTRIBUTIONS // 365 DAYS"):"AWAITING CALENDAR SYNC");
 const days=d.calendar||[],weeks=[];if(days.length){let week=[];for(let day of days){if(day.weekday===0&&week.length){weeks.push(week);week=[]}week.push(day)}if(week.length)weeks.push(week)}let maxweek=Math.max(53,weeks.length),step=14.4,originX=48,originY=184;const pal=["#23282d","#15494a","#166f70","#14a2a1","#00e5df"];
 for(let x=0;x<maxweek;x++)for(let k=0;k<7;k++){let a=weeks[x]?.find(e=>e.weekday===k);let v=a?Math.min(4,a.level??(a.count?1:0)):0;let px=originX+x*step,py=originY+k*13.4;let dist=Math.hypot(x-(maxweek-1)/2,(k-3)*3);let delay=(dist/36*2.88).toFixed(3);b+=rect(px,py,11.7,11.1,pal[v],"none",.6)+`<rect class="motion" x="${px}" y="${py}" width="11.7" height="11.1" rx=".6" fill="#b9ffff" opacity="0"><animate attributeName="opacity" values="0;.88;0;0" keyTimes="0;.045;.11;1" dur="2.88s" begin="${delay}s" repeatCount="indefinite"/></rect>`}
 ["MON","WED","FRI"].forEach((s,i)=>b+=label(18,originY+23+i*26.8,s));
 let prev="";weeks.forEach((week,x)=>{let date=week[0]?.date;if(!date)return;let mo=date.slice(0,7);if(mo!==prev){b+=txt(originX+x*step,176,new Date(date+"T12:00:00Z").toLocaleString("en-US",{month:"short",timeZone:"UTC"}).toUpperCase(),8,muted,400,true);prev=mo}});
 b+=label(18,291,"NETWORK SIGNAL PROPAGATION · "+(d.calendarLabel||"ANNUAL CONTRIBUTIONS"));
 b+=ln(18,302,822,302)+label(18,320,"LANGUAGE DISTRIBUTION",yellow)+end(822,320,d.languages?.length?(d.scope==="authorized"?"AUTHORIZED OWNED REPOS · BYTES":"PUBLIC OWNED REPOS · BYTES"):"AWAITING LANGUAGE SYNC");
 let lang=d.languages||[];let lcol=["#00e5df","#ff6175","#ffad54","#a98aff","#79dfac","#52636d"],total=lang.reduce((s,a)=>s+a[1],0),lx=18;
 if(total){lang.forEach(([n,v],i)=>{let width=804*v/total;b+=rect(lx,331,width,9,lcol[i%6],"none");lx+=width});let x=18;lang.forEach(([n,v],i)=>{let s=n+" "+(v/total*100).toFixed(1)+"%";b+=rect(x,352,7,7,lcol[i%6],"none")+txt(x+11,359,s,10,muted);x+=s.length*5.4+24})}else b+=rect(18,331,804,9,"#242a31","none")+label(18,359,"NO LANGUAGE DATA YET");
 b+=ln(18,372,822,372)+label(18,392,"DEVELOPMENT ACTIVITY",yellow)+label(430,392,"CIRCADIAN ACTIVITY",yellow);
 let months=d.months||[],mmax=Math.max(1,...months.map(a=>a[1]));for(let i=0;i<12;i++){let v=months[i]?.[1]||0,hh=70*v/mmax;let x=18+i*32.5;b+=ln(x,473,x+28,473,"#393733")+rect(x+2,473-hh,24,hh,i===11?teal:"#187a7b","none")+txt(x+14,486,months[i]?.[0]||"·",8,dim,400,true,'text-anchor="middle"')}
 let circ=d.circadian||[],cmax=Math.max(1,...circ.flat());for(let k=0;k<7;k++){b+=txt(430,409+k*11,["MON","TUE","WED","THU","FRI","SAT","SUN"][k],8,dim,400,true);for(let h=0;h<24;h++){let v=circ[k]?.[h]||0;b+=rect(457+h*15.05,401+k*11,13.1,8.9,pal[v?Math.max(1,Math.ceil(v/cmax*4)):0],"none",.5)}}[0,4,8,12,16,20,23].forEach(h=>b+=txt(463+h*15.05,486,String(h).padStart(2,"0"),8,dim,400,true,'text-anchor="middle"'));
 b+=label(18,504,d.commitCoverage||"MONTHLY / HOURLY: AWAITING PUBLIC COMMIT SYNC")+end(822,504,"EUROPE/BELGRADE");
 save("04-telemetry",518,b,"System Telemetry. Real GitHub data only; missing metrics shown as dashes.");
 // log
 b=head("05","SYSTEM LOG","PUBLIC COMMIT SAMPLE")+label(18,48,"khagen@nightcity:~$ tail -n 10 operations.log",teal);
 let logs=(d.logs||[]).slice(0,10);let rowh=30;logs.forEach((e,i)=>{let y=72+i*rowh;let kind=/^fix/i.test(e.message)?"FIX":/^feat/i.test(e.message)?"FEATURE":/^release/i.test(e.message)?"RELEASE*":/^docs/i.test(e.message)?"DOCS":/^refactor/i.test(e.message)?"REFACTOR":"COMMIT";let c=kind==="FIX"?red:kind==="RELEASE*"?orange:teal;b+=label(18,y,datefmt(e.date))+txt(111,y,kind,10,c,700,true)+txt(191,y,e.repo,11,fg,600,true)+txt(191,y+14,e.message.length>105?e.message.slice(0,102)+"…":e.message,10,muted)+ln(18,y+20,822,y+20,"#282a2d")});
 let ly=80+logs.length*rowh;b+=label(18,ly,logs.length?"khagen@nightcity:~$":"AWAITING PUBLIC COMMIT SYNC",teal)+`<rect class="motion" x="157" y="${ly-10}" width="7" height="12" fill="${teal}"><animate attributeName="opacity" values="1;1;0;0;1" dur="1.2s" repeatCount="indefinite"/></rect>`+label(18,ly+20,"* RELEASE-MARKED COMMIT; NOT A VERIFIED RELEASE EVENT.");
 save("05-log",ly+32,b,"Public commit log");
 // research
 b=head("06","RESEARCH LAB","R&D // 05 DIRECTIONS");cfg.research.forEach(([name,desc],i)=>{let y=40+i*50;b+=rect(18,y,804,43,panel,line)+icon(30,y+13,[4,5,1,6,0][i],"#ff6175")+txt(50,y+17,name,11,"#ff6175",700,true)+txt(50,y+33,desc,12,fg)});
 save("06-research",300,b,"Research Lab: "+cfg.research.map(a=>a.join(" — ")).join("; "));
 // network
 b=head("07","NETWORK MAP","13 PROJECT NODES");let cx=420,cy=205;let groups=[
 {x:208,y:105,n:"AI SYSTEMS",c:"#ff6175",items:[["Vespera",75,57,null],["Friday",205,53,null],["Runtime",335,57,"netrunner-deck"]]},
 {x:632,y:105,n:"AGENT TOOLS",c:yellow,items:[["Netrunner Deck",565,57,"netrunner-deck"],["Herdr-punk",745,57,"herdr-punk"]]},
 {x:208,y:305,n:"SYSTEM TOOLS",c:teal,items:[["Reclaim",70,365,"reclaim"],["Desktop Org.",200,392,"desktop-organizer"],["Bookmark",335,365,"lupx-bookmark"]]},
 {x:632,y:305,n:"PLATFORMS",c:orange,items:[["Wallet",505,365,"lupx-wallet"],["CV Platform",625,392,"cva-back"],["Khagendev",760,365,null],["Pitchy",770,250,null],["Incident Resp.",747,185,null]]}];
 function edge(x,y,a,z,c,phase){let path=`M${x} ${y}L${a} ${z}`;return `<path d="${path}" stroke="${c}" stroke-width=".8" stroke-dasharray="4 4" opacity=".55" fill="none"/><circle class="motion" r="2.3" fill="${c}"><animateMotion dur="2.88s" begin="${phase}s" repeatCount="indefinite" path="${path}"/></circle>`}
 b+=`<defs><pattern id="ng" width="20" height="20" patternUnits="userSpaceOnUse"><path d="M20 0H0V20" stroke="#2d2c2b" stroke-width=".4" fill="none"/></pattern></defs>${rect(1,38,838,380,"url(#ng)","none")}`;
 groups.forEach((g,i)=>{b+=edge(cx,cy,g.x,g.y,g.c,i*.37);g.items.forEach(([name,x,y,r],j)=>{b+=edge(g.x,g.y,x,y,g.c,j*.25);let a=d.projectActivity?.[r],size=a?Math.min(8,3+Math.log2(1+a.count)):3;let recent=a&&Date.parse(d.sync)-Date.parse(a.latest)<7*864e5;b+=`<circle cx="${x}" cy="${y}" r="${size}" fill="${recent?g.c:bg}" stroke="${g.c}" stroke-width="${recent?1.5:1}"/>`+txt(x,y-12,name,10,fg,400,true,'text-anchor="middle"')});b+=rect(g.x-66,g.y-13,132,26,panel,g.c,2)+txt(g.x,g.y+4,g.n,11,g.c,700,true,'text-anchor="middle"')});
 b+=`<circle cx="${cx}" cy="${cy}" r="40" fill="${bg}" stroke="${yellow}" stroke-dasharray="3 4"/><circle cx="${cx}" cy="${cy}" r="32" fill="${panel}" stroke="${yellow}"/>`+txt(cx,cy+4,"KHAGEN",13,yellow,700,true,'text-anchor="middle"')+label(18,434,"TOPOLOGY: PROJECT CLASSIFICATION · NODE SIZE: PUBLIC COMMIT ACTIVITY")+label(18,449,"● RECENT ACTIVITY   ○ OTHER / NO PUBLIC SAMPLE");
 save("07-network",460,b,"Network Map: conceptual project classification; animated signals; node size and recent activity from public commit history.");
 return files;
}
function makeReadme(cfg,d){
 const img=(p,alt,w=840,url=null)=>{let tag=`<img src="${p}" width="${w===840?"100%":w===272?"32%":"49%"}" alt="${String(alt).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;")}" />`;return url?`<a href="${url}">${tag}</a>`:tag};
 let lines=["<!-- Night City Cyberdeck. Generated SVGs; see scripts/render.mjs. -->",'<div align="center">'];
 const full=(n,alt)=>lines.push(img("assets/"+n+".svg",alt));
 full("00-banner","KHAGEN — SOFTWARE ENGINEER / NETRUNNER");full("01-identity","Operator dossier: 15+ years, software engineering, architecture, AI agent orchestration and SRE");full("02-cyberdeck","Cyberdeck — 102 technologies and engineering competencies");full("03-operations","Active Operations");
 for(let i=0;i<cfg.projects.length;i++){if(i===3)full("03-personal","Personal operations");if(i===9)full("03-experimental","Experimental operations");if(i===11)full("03-professional","Professional operations");let p=cfg.projects[i];lines.push(img("assets/project-"+String(i+1).padStart(2,"0")+".svg",p[0]+" — "+p[2],i<3?272:409,p[5]))}
 full("04-telemetry","System telemetry — aggregate GitHub data, automatically refreshed");full("05-log","Recent public commits");lines.push("</div>","","<details><summary>Public commit links</summary>","");for(let e of (d.logs||[]).slice(0,10))lines.push(`- [${e.repo} · ${e.sha.slice(0,7)}](${e.url})`);lines.push("","</details>","","<div align=\"center\">");full("06-research","Research Lab");full("07-network","Network Map");lines.push("</div>","", "<!-- Dark Night City panels on both GitHub themes. Outer borders adapt to prefers-color-scheme. -->","");
 return lines.join("\n");
}
function lightSvg(svg){
 const colors={
 "#0d1015":"#f6f8fa","#15191f":"#ffffff","#49402b":"#c8cdd3","#52472d":"#c8cdd3","#68717a":"#c8cdd3",
 "#e2e3dc":"#1f2328","#aaaeb1":"#46525f","#92979b":"#59636e",
 "#fcee0a":"#806000","#ff415d":"#ba2447","#ff6175":"#b92549","#ff748a":"#b92549","#ff7b83":"#b92549","#ffad54":"#975313","#ffb664":"#975313",
 "#00e5df":"#00777b","#00c7cc":"#007b80","#48bbc5":"#167783","#66a6e1":"#2865a3","#67bfab":"#237f69","#b89bf0":"#7453b3","#a98aff":"#7453b3","#79dfac":"#237f69","#52636d":"#687783",
 "#23282d":"#e0e5ea","#15494a":"#b7e4df","#166f70":"#73c7bd","#14a2a1":"#249b98","#b9ffff":"#00b4ad",
 "#25191f":"#fce8ed","#142729":"#e4f4f2","#26251b":"#faf0d8","#28605c":"#86bab3",
 "#242a31":"#e0e5ea","#393733":"#c8cdd3","#187a7b":"#329c98","#282a2d":"#d9dee4","#2d2c2b":"#c9d2da"
 };
 // Replace only SVG color attribute values and style declarations, not copy.
 return svg.replace(/(fill|stroke|stop-color)="(#[0-9a-fA-F]{6})"/g,(_,a,c)=>`${a}="${colors[c.toLowerCase()]||c}"`).replace(/(<style>)([\s\S]*?)(<\/style>)/g,(_,a,s,z)=>a+s.replace(/#[0-9a-fA-F]{6}\b/g,c=>colors[c.toLowerCase()]||c)+z);
}
function adaptiveSvg(svg){
 const pairs=new Map();
 for(const m of svg.matchAll(/\b(fill|stroke|stop-color)="(#[0-9a-fA-F]{6})"/g)){
  const attr=m[1],dark=m[2];
  const sample=attr+'="'+dark+'"';
  const light=lightSvg(sample).match(/="(#[0-9a-fA-F]{6})"/)?.[1];
  if(light&&light!==dark)pairs.set(attr+'|'+dark,`[${attr}="${dark}"]{${attr}:${light}}`);
 }
 // This media query runs inside the external SVG document, not the parent
 // HTML picture element. Browsers can inherit the embedding color-scheme.
 const rules=`<style>@media (prefers-color-scheme: light){${[...pairs.values()].join("")}.outer{stroke:#c8cdd3}}</style>`;
 return svg.replace(/(<\/title>)/,'$1'+rules);
}
function adaptiveReadme(readme){
 return readme.replace(/(<img src="assets\/)(?!00-banner\.svg)([^"]+)\.svg"/g,'$1$2-adaptive.svg"')
 .replace("Dark Night City panels on both GitHub themes. Outer borders adapt to prefers-color-scheme.","Dark banner; one adaptive SVG per panel with an internal light-mode palette.");
}
function output(cfg,d){
 if(d.privateAggregates)d={...d,...d.privateAggregates};
 const files=render(cfg,d);
 for(const [name,content] of Object.entries(files)){
  if(name==="assets/00-banner.svg")continue;
  files[name.replace(/\.svg$/,"-light.svg")]=lightSvg(content);
  files[name.replace(/\.svg$/,"-adaptive.svg")]=adaptiveSvg(content);
 }
 return {...files,"README.md":adaptiveReadme(makeReadme(cfg,d))};
}
const cfg=JSON.parse(fs.readFileSync('config.json','utf8'));const d=JSON.parse(fs.readFileSync('data/snapshot.json','utf8'));for(const [name,content] of Object.entries(output(cfg,d))){fs.mkdirSync(path.dirname(name),{recursive:true});fs.writeFileSync(name,content+'\n');}
