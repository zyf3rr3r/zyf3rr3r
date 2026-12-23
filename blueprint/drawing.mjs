import { mkdirSync, writeFileSync } from 'node:fs';

export const out = new URL('../github-profile-assets/blueprint/', import.meta.url);
export const paper = '#effaff';
export const cyan = '#86f3ff';
export const ice = '#bbdeff';
export const gold = '#ffdb89';
export const ink = '#0b346c';
export const series = (n, render) => Array.from({length:n}, (_,i) => render(i)).join('');
export const xml = value => String(value).replaceAll('&','&amp;').replaceAll('<','&lt;')
  .replaceAll('>','&gt;').replaceAll('"','&quot;');

export function text(x,y,value,size,options={}) {
  const {color=paper, weight=400, anchor='start', mono=false, spacing=0}=options;
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" letter-spacing="${spacing}" fill="${color}" text-anchor="${anchor}"${mono?' class="mono"':''}>${xml(value)}</text>`;
}
export const label=(x,y,v,size=17,color=ice,anchor='start') =>
  text(x,y,v,size,{color,mono:true,weight:600,spacing:1.3,anchor});
export const title=(x,y,v,size,color=paper) =>
  text(x,y,v,size,{color,weight:700,spacing:-size*.047});
export const lines=(x,y,rows,size=20,step=28,color=ice)=>
  rows.map((row,i)=>text(x,y+i*step,row,size,{color})).join('');
export const group=(transform,body,attrs='')=>`<g transform="${transform}" ${attrs}>${body}</g>`;
export const place=(x,y,scale,body)=>group(`translate(${x} ${y}) scale(${scale})`,body);
export const path=(d,stroke=paper,width=1.6,fill='none',attrs='')=>
  `<path d="${d}" stroke="${stroke}" stroke-width="${width}" fill="${fill}" ${attrs}/>`;
export const box=(x,y,w,h,fill,r=0,attrs='')=>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" ${attrs}/>`;
export const dot=(x,y,r,fill=paper,stroke='none',width=1)=>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
export const trace=(d,delay=0,color=cyan,width=2.6)=>
  path(d,color,width,'none',`pathLength="100" class="trace" style="animation-delay:${delay}s"`);
export const arrow=(x,y,size=15,color=cyan)=>place(x,y,size/16,
  path('M1 15 15 1M2 1H15V14',color,2.3));
export const cross=(x,y,r=5,color='#72b8f7')=>
  path(`M${x-r} ${y}h${r*2}M${x} ${y-r}v${r*2}`,color,1);
export const guide=(d)=>path(d,'#80c2ff',1,'none','stroke-dasharray="4 5" opacity=".65"');
export const wire=(body,width=1.7)=>`<g stroke="${paper}" stroke-width="${width}" fill="none">${body}</g>`;

// The default SVG frame is the complete drawing. No motion rules apply to
// reduced-motion readers or renderers that cannot play CSS animations.
export function sheet(name,width,height,body,{css='',light=false}={}){
  const grid=light?'#2864a3':'#86c2ff';
  const border=light?'#88bbde':'#518ed2';
  const bg=light?['#f0f9ff','#cdeaff','#c6e1fb']:['#1256a9','#0c428e','#082f70'];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" role="img" aria-labelledby="caption" stroke-linejoin="round" stroke-linecap="round">
<title id="caption">${xml(name)}</title>
<defs>
<linearGradient id="wash" x2="1" y2=".65"><stop stop-color="${bg[0]}"/><stop offset=".63" stop-color="${bg[1]}"/><stop offset="1" stop-color="${bg[2]}"/></linearGradient>
<linearGradient id="metal" x2=".4" y2="1"><stop stop-color="#378bd9"/><stop offset=".65" stop-color="#144e9a"/><stop offset="1" stop-color="#0b3677"/></linearGradient>
<radialGradient id="shine"><stop stop-color="#54e9ff" stop-opacity=".56"/><stop offset="1" stop-color="#56daff" stop-opacity="0"/></radialGradient>
<pattern id="grid" width="100" height="100" patternUnits="userSpaceOnUse">
 <path d="M0 25H100M0 50H100M0 75H100M25 0V100M50 0V100M75 0V100" stroke="${grid}" opacity=".115" stroke-width=".85"/>
 <path d="M0 100V0H100" stroke="${grid}" opacity=".19" fill="none" stroke-width="1.8"/>
</pattern>
<style>
text{font-family:Arial,Helvetica,sans-serif}
.mono{font-family:Consolas,'Liberation Mono',monospace}
.trace{stroke-dasharray:16 105;stroke-dashoffset:17;opacity:0}
@media(prefers-reduced-motion:no-preference){
.trace{animation:flow 8s linear infinite}
@keyframes flow{0%{stroke-dashoffset:17;opacity:0}4%,19%{opacity:1}24%,100%{stroke-dashoffset:-101;opacity:0}}
${css}
}
</style>
</defs>
${box(0,0,width,height,'url(#wash)')}
${box(0,0,width,height,'url(#grid)')}
${path(`M.5 .5H${width-.5}V${height-.5}H.5Z`,border,1)}
${[16,width-16].map(x=>[16,height-16].map(y=>cross(x,y,4,border)).join('')).join('')}
${body}
</svg>
`;
}

export const sizes=[{w:960,mobile:false,suffix:''},{w:390,mobile:true,suffix:'-phone'}];
export function exportPlates(renderers){
  mkdirSync(out,{recursive:true});
  for(const [name,render] of Object.entries(renderers)){
    for(const size of sizes){
      const base=name+size.suffix;
      const svg=render(size);
      // Some browsers do not pass the page's motion preference to SVG images.
      // The README also selects an entirely static source via <picture>.
      const still=svg.replace(/@media\(prefers-reduced-motion:no-preference\)[\s\S]*?<\/style>/,'</style>');
      writeFileSync(new URL(base+'.svg',out),svg);
      writeFileSync(new URL(base+'-still.svg',out),still);
    }
  }
}
