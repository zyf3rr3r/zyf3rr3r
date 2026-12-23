const owner = 'zyf3rr3r';
const day = 86_400_000;
const iso = ms => new Date(ms).toISOString().slice(0,10);
const levels = ['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'];

function check(ok,message){
  if(!ok) throw new Error(message);
}

async function get(url,token,body){
  const response = await fetch(url,{
    signal:AbortSignal.timeout(25_000),
    redirect:'error',
    headers:{
      'User-Agent':'zyf3rr3r-profile',
      ...(token ? {Authorization:`Bearer ${token}`}:{}),
      ...(body ? {'Content-Type':'application/json'}:{})
    },
    ...(body?{method:'POST',body:JSON.stringify(body)}:{})
  });
  check(response.ok,`GitHub returned HTTP ${response.status} for ${new URL(url).pathname}`);
  return response;
}

async function repositories(token){
  const repos=[];
  for(let page=1;page<=100;page++){
    const url=`https://api.github.com/users/${owner}/repos?type=owner&per_page=100&page=${page}`;
    const res=await get(url,token);
    const group=await res.json();
    check(Array.isArray(group)&&group.length>0,'Missing repository page');
    repos.push(...group);
    if(!res.headers.get('link')?.includes('rel="next"')) return repos;
  }
  throw new Error('Repository pagination exceeded limit');
}

export function summarize(repos,now){
  const counts=new Map(),projects=[];
  for(const r of repos){
    check(typeof r.fork==='boolean'&&typeof r.private==='boolean'&&
      r.owner?.login?.toLowerCase()===owner&&/^[A-Za-z0-9._-]+$/.test(r.name),'Invalid repository');
    if(r.fork||r.private||r.name.toLowerCase()===owner)continue;
    const language=r.language??'Unclassified';
    check(typeof language==='string'&&language.length>0&&'language' in r,'Missing language');
    counts.set(language,(counts.get(language)??0)+1);
    const pushed=r.pushed_at===null?0:Date.parse(r.pushed_at);
    check(Number.isFinite(pushed)&&pushed<=now+day,'Invalid push date');
    projects.push({name:r.name,pushed});
  }
  const total=projects.length;
  check(total>0&&new Set(projects.map(p=>p.name)).size===total,'Empty or duplicate repository data');
  projects.sort((a,b)=>b.pushed-a.pushed||a.name.localeCompare(b.name,'en'));
  const languages=Array.from(counts.entries()).sort(([a,n],[b,m])=>m-n||a.localeCompare(b,'en'));
  return {total,active:projects.filter(r=>r.pushed>=now-30*day).length,languages,
    recent:projects.filter(p=>p.pushed).slice(0,3).map(r=>({name:r.name,date:iso(r.pushed)}))};
}

export function calendar(days,total,now){
  check(Number.isSafeInteger(total)&&total>=0,'Invalid contribution total');
  check(days.length>=365&&days.length<=373,'Incomplete calendar');
  const first=days[0].date, start=Date.parse(first);
  check(days.every(({date,level},i)=>date===iso(start+i*day)&&
    Number.isInteger(level)&&level>=0&&level<=4),'Broken calendar sequence or levels');
  const end=Date.parse(days.at(-1).date);
  check(Math.abs(Date.parse(iso(now))-end)<=day,'Stale contribution calendar');
  check((total>0)===days.some(d=>d.level>0),'Inconsistent contribution count');
  return {first,levels:days.map(d=>d.level).join(''),total};
}

export function graphCalendar(json,now){
  const c=json.data?.user?.contributionsCollection?.contributionCalendar;
  check(!json.errors?.length&&c?.weeks?.length,'No GraphQL contribution data');
  const days=c.weeks.flatMap(w=>w.contributionDays);
  check(days.reduce((sum,d)=>sum+d.contributionCount,0)===c.totalContributions,'Incomplete daily contribution totals');
  return calendar(days.map(d=>({date:d.date,level:levels.indexOf(d.contributionLevel)})),c.totalContributions,now);
}

// The public calendar also works for the local preview without a token.
// Treat a GitHub markup change as a failed refresh, never an empty chart.
export function publicCalendar(html,now){
  const count=html.match(/([\d,]+)\s+contributions?\s+in\s+the\s+last\s+year/i);
  check(count,'Public contribution total unavailable');
  const days=Array.from(html.matchAll(/<td\b[^>]*\bdata-date="([^"]+)"[^>]*>/g),m=>({
    date:m[1],level:Number(m[0].match(/\bdata-level="([0-4])"/)?.[1])
  })).sort((a,b)=>a.date.localeCompare(b.date,'en'));
  return calendar(days,Number(count[1].replaceAll(',','')),now);
}

async function contributions(token,now){
  if(token){
    try{
      const response=await get('https://api.github.com/graphql',token,{
        query:`query Calendar($user:String!) {
          user(login:$user) { contributionsCollection { contributionCalendar {
            totalContributions weeks { contributionDays { date contributionLevel contributionCount } }
          } } }
        }`,variables:{user:owner}
      });
      return graphCalendar(await response.json(),now);
    }catch{
      console.warn('GraphQL unavailable. Checking the public GitHub calendar instead.');
    }
  }
  const res=await get(`https://github.com/users/${owner}/contributions`);
  return publicCalendar(await res.text(),now);
}

export async function fetchSnapshot(token,now=Date.now()){
  const [repos,activity]=await Promise.all([repositories(token),contributions(token,now)]);
  return {asOf:iso(now),calendar:activity,repos:summarize(repos,now)};
}
