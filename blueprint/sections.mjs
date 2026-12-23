import {arrow,cyan,dot,gold,ice,ink,label,lines,path,place,series,sheet,text,title,trace,wire} from './drawing.mjs';

function trophy(){
  return `<g fill="none" stroke="#113e76" stroke-width="2">
  <path d="M-43 -43H-66Q-64 3 -32 3M43 -43H66Q64 3 32 3M-43 -35H-56Q-54 -8 -34 -6M43 -35H56Q54 -8 34 -6"/>
  <path d="M-44 -51H44Q42 14 8 19V35L25 46H-25L-8 35V19Q-42 14 -44 -51Z" fill="#b5ddff"/>
  <path d="M-16 -51Q-16 7 -5 18M16 -51Q16 7 5 18M-45 -49H45V-57H-45ZM-30 46V58H30V46ZM-34 58H34V64H-34Z"/>
  <path d="M-26 -24 0 -37 26 -24 0 -10Z" fill="#d6f4ff"/>
  <path d="m-10 -24 7 6 12 -12" stroke-width="3"/>
  </g>`+
    path('M-70 65H70M-15 19H15',ink,1)+
    path('M-72 -60h14M-65 -67v14M65 -66v14M58 -59h14M-58 23h14M-51 16v14M58 23H44M51 16v14',ink,1.7,'none','class="glint"');
}

export function competition({w,mobile:m}){
  const x=m?112:225;
  const head=label(x,m?36:43,'DICT HACK4GOV 5',m?15:18,ink)+
    title(x,m?77:106,'Regional champions',m?25:47,ink);
  const detail=m?
    lines(23,148,['Michaelian Tech Knights · Caraga','I placed third individually and qualified','for the National Finals in Manila.'],17,24,ink)+
    text(x,104,'1st of 16 schools',19,{weight:700,color:ink}):
    lines(x,149,['Michaelian Tech Knights · 1st of 16 schools in Caraga',
                 'I placed third and qualified for the National Finals in Manila.'],22,31,ink);
  return sheet('DICT Hack4Gov 5 • Caraga regional champions',w,m?228:220,
    place(m?60:118,m?68:108,m?.6:1.18,trophy())+head+detail+arrow(w-(m?41:60),m?24:27,m?13:17,ink),
    {light:true,css:'@keyframes gleam{0%,36%,100%{opacity:.65}15%{opacity:1}25%{opacity:0}}.glint{animation:gleam 8s 1.8s ease-in-out infinite}'});
}

function symbol(i){
  const shapes=[
    '<rect x="-35" y="-26" width="70" height="52" rx="4"/><path d="M-35 -13H35M-28 -19H-25M-19 -19H-16M-13 -4L-23 6 -13 16M13 -4 23 6 13 16M5 -6 -5 18"/>',
    '<ellipse cx="0" cy="-22" rx="30" ry="10"/><path d="M-30 -22V22a30 10 0 0 0 60 0V-22 M-30 -7a30 10 0 0 0 60 0M-30 8a30 10 0 0 0 60 0"/>',
    '<rect x="-24" y="-34" width="43" height="68" rx="6"/><path d="M-9 -28H4M-9 28H4M-11 -5H6V12H-11ZM-6 -5V-11M1 -5V-11M-6 12V18M1 12V18M-16 0H-11M-16 7H-11M6 0H11M6 7H11"/>',
    '<path d="M0 -33L29 -22V0Q29 20 0 34Q-29 20 -29 0V-22ZM-21 0H-10L-4 -10 4 10 10 0H21"/>'
  ];
  const strokes=['M-35 -13H35','M-30 8a30 10 0 0 0 60 0','M-11 -5H6V12H-11Z','M-21 0H-10L-4 -10 4 10 10 0H21'];
  return wire(shapes[i],2.1)+trace(strokes[i],i*.61,gold,3.8);
}

export function tools({w,mobile:m}){
  const entries=[
    ['Web & design','TypeScript, React, Next.js','Tailwind CSS, Figma'],
    ['Backend & data','Laravel, Node.js, Python','MySQL, Redis, PostgreSQL'],
    ['Mobile & firmware','React Native, Expo, C++','ESP32-S3, ESP-IDF, Arduino'],
    ['Security & forensics','Wireshark, Burp Suite','Kali Linux, Nmap']
  ];
  const x=m?23:44;
  const art=entries.map(([name,a,b],i)=>{
    const row=m?i:Math.floor(i/2);
    const col=m?0:i%2;
    const left=x+(m?80:111)+col*455;
    const y=(m?92:124)+row*(m?109:142);
    return place(left-(m?50:66),y+15,m?.8:1.03,symbol(i))+
      title(left,y,name,m?21:25)+lines(left,y+(m?25:31),[a,b],m?17:21,m?23:28);
  }).join('');
  return sheet('Tools I use for software, firmware and security',w,m?502:358,
    label(x,m?37:51,'TOOLS I USE',m?16:19,cyan)+
    path(`M${m?165:212} ${m?32:45}H${w-x}`,'#74b4e6',1)+
    (m?series(3,i=>path(`M23 ${164+i*109}H367`,'#457bb6',1)):
      path('M480 91V323M44 202H916','#5189c7',1))+art);
}

export function contact({w,mobile:m}){
  const left=m?23:46;
  const d=m?'M179 30H231L249 48H356':'M568 92H669L709 52H821L861 92H910';
  return sheet('Get in touch with Frenzel Ferrer',w,m?100:144,
    label(left,m?37:50,'GET IN TOUCH',m?15:18,cyan)+
    title(left,m?77:105,'frenzelferrer18@gmail.com',m?23:36)+
    path(d,'#7fc5ff',1.5)+trace(d,1,gold,3)+dot(m?356:910,m?48:92,4,ink,ice,2)+
    arrow(m?344:512,m?63:83,m?14:19));
}
