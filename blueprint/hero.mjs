import {arrow,box,cyan,dot,gold,group,guide,ice,ink,label,paper,path,place,series,sheet,title,trace} from './drawing.mjs';

// Paths from the FF mark used on frenzelferrer.me.
export function mark(){
  return path('M12 12H88L74 26H32L48 76L38 88ZM28 44H66L56 56H32Z','none',0,paper)
    +path('M44 32H88L76 44H50ZM48 58H76L66 68H52ZM40 40L58 84L68 76L48 32Z','none',0,cyan);
}

const plane=(y,body)=>group(`matrix(.98 .44 -.88 .48 0 ${y})`,body);
function slab(y,r,depth,color,detail){
  // Model the two exposed edges in the same projection as the top face.
  const x=1.86*r, mid=.1*r;
  const side=(x1,y1,x2,y2,fill)=>path(`M${x1} ${y1}L${x2} ${y2}v${depth}L${x1} ${y1+depth}Z`,ice,1.6,fill);
  return side(-x,y+.04*r,mid,y+.92*r,'#0b2c68')+
    side(mid,y+.92*r,x,y-.04*r,'#1859ac')+
    plane(y,box(-r,-r,r*2,r*2,color,1,`stroke="${paper}" stroke-width="1.8"`)+detail);
}

const edges=body=>series(4,i=>group(`rotate(${i*90})`,body));
function chip(){
  const base=slab(60,105,11,ink,
    edges(series(16,i=>box(i*12-93,-101,5.7,13,ice,1)))+
    box(-84,-84,168,168,'#1d5baa',2,'stroke="#92dbff" stroke-width="1.6"')+
    edges(series(10,i=>{
      const x=i*14-63;
      return path(`M${x} -79v14l${x>0?-9:9} 11v12`,cyan,1.1)+dot(x,-79,1.8,ice);
    }))+box(-42,-42,84,84,ink,2,'stroke="#78d5ff"')+
    series(7,i=>series(7,j=>dot(i*11-33,j*11-33,2.2,ice))));
  const die=slab(-7,87,9,'url(#metal)',
    edges(series(9,i=>{
      const x=i*17-68,dx=-(i-4)*6;
      const d=`M${x} -78v8l${dx} 20v13`;
      return path(d,ice,1.1)+dot(x,-78,2.7,gold);
    })) + box(-38,-38,76,76,ink,1,'stroke="#c8ecff" stroke-width="2"')+
    series(3,i=>series(3,j=>box(i*23-33,j*23-33,20,20,'#1852a0',1,'stroke="#60baff"'))));
  const cap=slab(-80,81,12,'url(#metal)',
    box(-74,-74,148,148,'none',3,'stroke="#baebff" stroke-width="1.2"')+
    edges(series(10,i=>path(`M${i*11-49} -68v8`,ice,1.3)))+
    box(-54,-54,108,108,'#0c408b',4,'stroke="#8fe3ff" stroke-width="2"')+
    place(-56,-56,1.12,mark())+dot(-65,-64,4,gold));
  const support=guide('M-151 -80V67M151 -80V65M7 -5V160M-8 -160V-20');
  const pins=series(15,i=>{
    // Follow each projected edge of the substrate, including the bottom lip.
    const t=(i+1)/16;
    const left=[-195.3+t*205.8,74.5+t*92.4];
    const right=[195.3-t*184.8,66+t*100.8];
    return path(`M${left}v9l-9 5h-5M${right}v9l9 5h5`,ice,3);
  });
  return support+pins+base+`<g class="die">${die}</g><g class="lid">${cap}</g>`;
}

const heroMotion=`
@keyframes fit-lid{0%,50%,100%{transform:translateY(0)}20%,27%{transform:translateY(103px)}}
@keyframes fit-die{0%,47%,100%{transform:translateY(0)}16%,29%{transform:translateY(48px)}}
.lid{animation:fit-lid 8s cubic-bezier(.45,0,.25,1) infinite}
.die{animation:fit-die 8s cubic-bezier(.45,0,.25,1) infinite}`;

export function hero({w,mobile:m}){
  const h=m?432:392;
  const x=m?23:49;
  const wires=[
    'M-40 -34H-139L-183 -78H-233','M-101 -21H-154L-193 -60H-223',
    'M68 90H150L189 129H221','M147 76H169L206 113H236',
    'M-115 77H-147L-187 117H-234','M-141 62H-164L-206 104H-222',
    'M62 -91H139L181 -133H216','M119 -78H155L189 -112H233'
  ];
  const routing=wires.map((d,i)=>{
    const [,ty,end]=d.match(/L-?\d+ (-?\d+)H(-?\d+)$/);
    return path(d,'#6cbcff',1.3)+dot(end,ty,3.3,ink,ice,1.6)+trace(d,(i%4)*.4);
  }).join('');
  const art=place(m?195:694,m?265:186,m?.704:1,
    dot(0,8,233,'url(#shine)', 'none')+routing+chip());
  const type=m?
    label(x,39,'FULL-STACK DEVELOPER',14,cyan)+
    title(x-2,96,'Frenzel Ferrer',51)+
    label(x,405,'Caraga, PH',15)+label(364,405,'frenzelferrer.me',15,paper,'end'):
    label(x,68,'FULL-STACK DEVELOPER',20,cyan)+
    title(x-4,169,'Frenzel',104)+title(x-4,262,'Ferrer',104)+
    label(x,315,'Caraga, Philippines',19)+
    label(x,353,'frenzelferrer.me',19,paper)+arrow(x+208,339,14);
  return sheet('Frenzel Ferrer • Full-stack developer in Caraga, Philippines',w,h,art+type,{css:heroMotion});
}
