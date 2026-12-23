import {arrow,box,cyan,dot,gold,group,guide,ice,ink,label,lines,paper,path,place,series,sheet,text,title,trace} from './drawing.mjs';

function sarasMark(){
  return path('M0 69L98 24L196 69L98 114Z',paper,3,cyan)
    +path('M55 104L73 112L39 142L73 172L61 185L11 142ZM141 104L185 142L135 185L123 172L157 142L123 112Z','none',0,paper)
    +path('M181 75A7 7 0 1 1 189 75V91L194 98V115L185 119L176 115V98L181 91ZM66 145L78 133L92 147L119 120L131 132L92 172Z','none',0,gold);
}

function papers(){
  const sheetAt=y=>group(`matrix(.92 .42 -.73 .52 -4 ${y})`,
    box(-44,-56,88,112,ink,3,'stroke="#ddf4ff" stroke-width="2.5"')+
    path('M-34 -45H2M-34 -35H19',ice,3)+path('M-34 -14L-18 -24M-34 -14L-18 -4 M28 -24L41 -14 28 -4M13 -27L-3 0',cyan,3)+
    path('M-34 10H30V45H-34ZM-34 21H30M-34 33H30M-16 10V45M9 10V45',ice,1.8));
  return guide('M-85 -63V36M76 -63V36')+sheetAt(21)+sheetAt(4)+
    `<g class="page">${sheetAt(-13)}</g>`;
}

function rubric(){
  const slab=y=>group(`translate(0 ${y})`,path('M-80 0L-5 -36 80 0 5 36Z',paper,2,'url(#metal)')+
    path('M-80 0V10L5 46 80 10V0L5 36Z',paper,2,ink)+path('M5 36V46',paper,2));
  return guide('M-80 -44V52M80 -44V52')+slab(15)+
    series(7,i=>path(`M${-70+i*10} ${31+i*4.2}v6l-6 4M${69-i*9} ${31+i*4.4}v6l6 3`,ice,1.8))+
    slab(-15)+group('matrix(.94 .41 -.93 .43 -1 -15)',
      box(-31,-32,62,64,ink,3,'stroke="#adfaff" stroke-width="2"')+
      series(3,i=>path(`M-23 ${-21+i*19}h8v8h-8Z M-5 ${-17+i*19}H20`,paper,2.4)))+
    path('M-11 -58 -1 -48 20 -70',gold,5,'none','class="approve" pathLength="1"');
}

function review(){
  return group('matrix(.94 .24 -.32 .86 0 -4)',
    box(-56,-61,112,135,ink,7,'stroke="#ccecff" stroke-width="2.3"')+
    box(-47,-53,94,117,'url(#metal)',3,'stroke="#dff3ff" stroke-width="1.5"')+
    path('M-23 -61v-6h13a10 10 0 0120 0h13v19h-46Z',paper,2,ink)+
    series(4,i=>path(`M-32 ${-27+20*i}l4 5 9 -11M-10 ${-25+i*20}H24`,ice,2.6)))+
    dot(43,38,29,ink,cyan,2.8)+path('M29 37 40 48 59 26',gold,5,'none','pathLength="1" class="approve done"');
}

const checkMotion=`
@keyframes feed{0%,22%,100%{transform:translateY(0)}8%{transform:translateY(-9px)}}
.page{animation:feed 8s ease-in-out infinite}
@keyframes approve{0%,6%{stroke-dashoffset:1}14%,96%{stroke-dashoffset:0}100%{stroke-dashoffset:-1}}
.approve{stroke-dasharray:1;animation:approve 8s 1s ease-in-out infinite}
.approve.done{animation-delay:2.6s}`;

export function saras({w,mobile:m}){
  const h=m?350:420;
  const left=m?22:44, center=m?218:286;
  const positions=m?[68,195,322]:[169,480,791];
  const scale=m?.51:1;
  const header=place(left,m?37:59,m?.215:.32,sarasMark())+
    label(left,m?34:44,'01   /   TEAM RESEARCH',m?14:17,cyan)+
    title(m?73:119,m?83:114,'SARAS',m?41:61)+arrow(m?221:344,m?58:76,m?14:20);
  const copy=m?['Our team’s tool checks practical IT exams.','Faculty review the evidence and decide','each student’s final score.']:
    ['Our team’s tool checks practical IT exams at Saint Michael College of Caraga.',
     'Faculty review the evidence behind each suggested score and make the final call.'];
  const subtitle=lines(left,m?117:154,copy,m?17:22,m?23:29,paper);
  const art=[papers(),rubric(),review()].map((drawing,i)=>{
    const x=positions[i], caption=['Student work','Rubric checks','Faculty review'][i];
    const dx=m?45:99;
    const d=`M${x+dx} ${center}H${positions[i+1]-dx}`;
    return place(x,center,scale,drawing)+
      text(x,m?284:392,caption,m?14.8:22,{anchor:'middle',weight:600})+
      (i===2?'':path(d,'#8fcaff',1.8)+
        path(`M${positions[i+1]-dx-7} ${center-4}l7 4-7 4`,cyan,2)+trace(d,i*1.55,gold,3.5));
  }).join('');
  return sheet('SARAS • practical exam assessment and faculty review',w,h,
    header+subtitle+art+label(m?left:w-left,m?323:44,'React   Laravel   Python   MySQL',m?14:16,ice,m?'start':'end'),{css:checkMotion});
}

function stopwatch(){
  const dial=series(60,i=>group(`rotate(${i*6})`,
    path(`M0 -59v${i%5===0?10:4}`,i%5===0?cyan:ice,i%5===0?2.6:1.25)));
  const knob=path('M-7 -69V-79H7V-69 M-14 -80V-89H14V-80Z',paper,2.3,ink)
    +series(6,i=>path(`M${-10+i*4} -88v7`,ice,1.3));
  return place(0,7,1,guide('M-103 0H103M0 -99V87')+
    group('rotate(38) scale(.92)',knob)+knob+
    dot(0,0,69,'url(#metal)',paper,2.5)+dot(0,0,62,ink,ice,1.2)+dial+
    path('M0 -44A44 44 0 0 1 38 22',cyan,4.5)+
    text(0,31,'25:00',16,{anchor:'middle',mono:true,weight:700})+
    `<g class="hand" transform="rotate(120)">${path('M0 10V-47',gold,3.2)}</g>`+dot(0,0,5,gold));
}

function board(){
  const sockets=series(2,i=>place(69,-30+i*35,1,
    box(0,0,28,25,'url(#metal)',4,'stroke="#c3efff" stroke-width="2"')+
    box(17,2,10,21,ink,4,'stroke="#d5f4ff"')+path('M22 7V18',ice,2)));
  const pads=series(2,i=>series(18,k=>dot(-80+k*9.4,-43+i*86,2.8,ink,ice,1.35)));
  const routes=path('M-13 -31H4L16 -19H67M-12 29H1L13 18H53L60 11H69M-12 24H0L16 8H63M0 -11H13L21 -5H46L55 -14H70M34 -3V8M-4 3H14L21 -3M51 25H26V31H-2',ice,1.1);
  const circuitry=box(-89,-51,178,102,ink,5,'stroke="#c8eaff" stroke-width="2.4"')+
    pads+routes+trace('M-12 29H1L13 18H53L60 11H69',.3,gold,2.7)+
    box(-65,-33,56,66,'url(#metal)',3,'stroke="#e2f9ff" stroke-width="2"')+
    path('M-69 31H-83V19H-71V10H-83V1H-71V-9H-83V-20H-71V-30H-83',gold,1.6)+
    place(-55,-20,.36,markOnBoard())+path('M-52 24H-23M-52 20H-23',paper,1.1)+
    series(2,i=>box(49,-35+i*57,13,13,'#1554a2',2,'stroke="#ebf9ff"')+
      dot(55,-29+i*57,4,ink,ice,1))+
    series(4,i=>box(2+i*9,21,5,9,ink,1,'stroke="#badaff"'))+
    box(14,-17,21,21,'#1d65ad',3,'stroke="#8beeff"')+
    `<g class="led">${dot(24,-7,23,'url(#shine)')+dot(24,-7,5,gold)}</g>`+sockets;
  return group('rotate(-19)',circuitry);
}

function markOnBoard(){
  return path('M18 65A34 34 0 0 1 52 99M18 42A57 57 0 0 1 75 99M18 20A79 79 0 0 1 97 99',paper,8)+dot(20,96,9,cyan);
}

export function project({w,mobile:m},phone){
  const x=m?130:315, y=m?106:119;
  const art=place(m?69:157,y,m?.54:1.11,phone?stopwatch():board());
  const name=phone?'TuonTa!':'NEXUS-GUARD';
  const copy=phone?(m?['An offline Android planner','with deadline reminders','and a study timer.']:
    ['An Android study planner with deadline reminders','and a focus timer that work offline.']):
    (m?['My ESP32-S3 checks its','temperature and memory','before starting its radios.']:
    ['My ESP32-S3 checks temperature and free memory','before turning on its radios. I monitor it from my phone.']);
  const header=label(x,m?37:48,phone?'02   /   MOBILE':'03   /   FIRMWARE',m?14:17,cyan)+
    title(x,m?77:101,name,m?(phone?33:27):47)+arrow(w-(m?40:64),m?28:36,m?12:20);
  const desc=lines(x,m?109:143,copy,m?17:22,m?23:28,paper);
  const stack=label(x,m?192:211,phone?'React Native   Expo':'C++   ESP-IDF',m?14:16);
  const css=phone?`@keyframes tick{0%,50%,100%{transform:rotate(120deg)}18%{transform:rotate(0deg)}}
.hand{transform:rotate(120deg);animation:tick 8s 1s ease-in-out infinite}`:
    `@keyframes blink{0%,20%,40%,100%{opacity:.55}10%,30%{opacity:1}}
.led{animation:blink 8s ease-in-out infinite}`;
  return sheet(name,w,m?218:242,art+header+desc+stack,{css});
}
