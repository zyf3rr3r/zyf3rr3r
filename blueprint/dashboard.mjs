import {box,cyan,dot,gold,ice,label,paper,path,place,series,sheet,text,title,trace} from './drawing.mjs';

const colours=['#3364a3','#609ce7','#73dcfb','#92fff0','#ffe3a0'];
const months=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const shortDate=iso=>`${Number(iso.slice(8))} ${months[Number(iso.slice(5,7))-1]}`;
const clip=(value,n)=>value.length<=n?value:value.slice(0,n-1)+'…';

function calendarGrid(data,x,y,width,m){
  const start=new Date(data.first+'T00:00:00Z');
  const offset=start.getUTCDay();
  const cols=Math.ceil((data.levels.length+offset)/7);
  const step=width/cols, tile=step*.81;
  const units=[];
  let last=-100;
  for(let i=0;i<data.levels.length;i++){
    const k=i+offset,col=Math.floor(k/7);
    const date=new Date(start.getTime()+i*86400000);
    if((date.getUTCDate()===1||i===0)&&col-last>=(m?7:4)&&col<cols-(m?4:2)){
      units.push(text(x+col*step,y-12,months[date.getUTCMonth()],m?13:16,{color:ice,mono:true}));
      last=col;
    }
    units.push(box((x+step*col).toFixed(1),(y+step*(k%7)).toFixed(1),
      tile.toFixed(1),tile.toFixed(1),colours[data.levels[i]],m?.7:1.6));
  }
  const keyY=y+step*7+(m?18:25),gap=m?13:17;
  return units.join('')+
    box(x,y-4,m?1.4:2,step*7+5,cyan,1,'class="scan" opacity="0"')+
    text(x+width-5*gap-(m?45:56),keyY,'Less',m?13:16,{anchor:'end',color:ice})+
    colours.map((c,i)=>box(x+width-(5-i)*gap-(m?41:51),keyY-gap+5,gap-3,gap-3,c,1)).join('')+
    text(x+width,keyY,'More',m?13:16,{anchor:'end',color:ice});
}

function signal(){
  const lines=['M0 34H50L77 7H197','M28 46H59L84 21H211','M84 48H113L126 35H175'];
  return lines.map((d,i)=>path(d,ice,1.6)+trace(d,i*.5,cyan,3.4)+
    dot([197,211,175][i],[7,21,35][i],3,'#15539e',cyan,2)).join('');
}

function languages(repos,x,y,m){
  const list=repos.languages.length>7?[...repos.languages.slice(0,6),
    ['Other',repos.languages.slice(6).reduce((sum,row)=>sum+row[1],0)]]:repos.languages;
  return title(x,y,`${repos.total} public repositories`,m?23:29)+
    text(x,y+(m?24:29),'By primary language',m?16:19,{color:ice})+
    list.map(([lang,count],i)=>{
      const baseline=y+(m?55:69)+i*(m?25:29);
      const barWidth=(m?128:184)*count/list[0][1];
      return text(x,baseline,clip(lang,m?15:17),m?16:18,{weight:500})+
        box(x+(m?155:167),baseline-10,barWidth,6,cyan,1)+
        text(x+(m?339:410),baseline,count,m?16:18,{mono:true,anchor:'end'});
    }).join('');
}

function recent(repos,x,y,m){
  const end=x+(m?340:394);
  return title(x,y,`${repos.active} active ${repos.active===1?'repository':'repositories'}`,m?23:29)+
    text(x,y+(m?24:29),'With pushes in the last 30 days',m?16:19,{color:ice})+
    label(x,y+(m?62:83),'LATEST PUSHES   /   UTC',m?14:16,cyan)+
    repos.recent.map((repo,i)=>{
      const baseline=y+(m?92:122)+i*(m?33:47);
      return text(x,baseline,clip(repo.name,m?23:26),m?16:19)+
        text(end,baseline,shortDate(repo.date),m?16:18,{mono:true,anchor:'end',color:ice})+
        path(`M${x} ${baseline+10}H${end}`,'#5d92d0',.8);
    }).join('');
}

export function dashboard({w,mobile:m},{calendar,repos,asOf}){
  const x=m?24:44,wide=w-2*x;
  const date=shortDate(asOf)+' '+asOf.slice(0,4);
  const top=label(x,m?37:51,'GITHUB ACTIVITY',m?15:19,cyan)+
    text(w-x,m?37:51,date,m?14:18,{mono:true,anchor:'end',color:ice})+
    path(`M${x} ${m?52:71}H${w-x}`,'#70b4ea',1)+
    title(x,m?90:126,calendar.total.toLocaleString('en-US')+' contributions',m?25:39)+
    text(x,m?115:155,'Over the past year',m?16:20,{color:ice})+
    place(m?280:687,m?80:99,m?.38:1,signal());
  const bottom=m?237:366;
  const note=m?
    text(x,751,'Excludes forks and the profile repository.',15,{color:ice})+text(x,774,'Pushes include team activity.',15,{color:ice}):
    text(x,702,'Excludes forks and the profile repository. Pushes include team activity.',18,{color:ice});
  const art=top+calendarGrid(calendar,x,m?155:206,wide,m)+
    path(`M${x} ${bottom}H${w-x}`,'#75ace0',1)+
    languages(repos,x,bottom+(m?39:53),m)+
    path(m?'M24 511H366':'M497 400V657','#75ace0',1)+
    recent(repos,m?x:522,m?547:419,m)+note;
  const css=`@keyframes read{0%{opacity:0;transform:translateX(0)}4%,46%{opacity:.96}50%,100%{opacity:0;transform:translateX(${wide}px)}}
.scan{animation:read 8s linear infinite}`;
  return sheet(`GitHub activity as of ${date}. ${calendar.total} contributions. ${repos.total} public repositories. ${repos.active} with recent pushes.`,
    w,m?802:734,art,{css});
}

export function textReport(snapshot){
  const {asOf,repos,calendar}=snapshot;
  const stats=repos.languages.map(([lang,n])=>'| '+lang+' | '+n+' |').join('\n');
  const latest=repos.recent.map(({name,date})=>`- [${name}](https://github.com/zyf3rr3r/${name}) · ${date}`).join('\n');
  return `# GitHub activity on ${asOf}

[Frenzel’s contribution calendar](https://github.com/zyf3rr3r?tab=overview) shows **${calendar.total} contributions** in the past year.

## ${repos.total} public repositories

Each project counts once under its primary language. Forks and the profile repository are excluded.

| Language | Repositories |
| --- | ---: |
${stats}

## Recent pushes

${repos.active} repositories had pushes over the past 30 days, including team activity. The most recent pushes are listed in UTC.

${latest}

[Browse all repositories](https://github.com/zyf3rr3r?tab=repositories)
`;
}
