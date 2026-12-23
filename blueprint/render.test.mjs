import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {hero} from './hero.mjs';
import {saras,project} from './projects.mjs';
import {competition,tools,contact} from './sections.mjs';
import {dashboard,textReport} from './dashboard.mjs';
import {out,sizes} from './drawing.mjs';

const read=path=>readFileSync(new URL(path,import.meta.url),'utf8').replaceAll('\r\n','\n');
const data=JSON.parse(read('activity.json'));
const readme=read('../README.md');
const renderers={hero,saras,tuonta:s=>project(s,true),nexus:s=>project(s,false),
  competition,tools,dashboard:s=>dashboard(s,data),contact};

test('every linked plate has desktop, mobile and motion-free alternatives with descriptions',()=>{
  const pictures=Array.from(readme.matchAll(/<a href="([^"]+)"><picture>([\s\S]*?)<\/picture><\/a>/g));
  assert.equal(pictures.length,Object.keys(renderers).length);
  for(const [i,[,href,picture]] of pictures.entries()){
    assert.match(href,/^(https:\/\/|mailto:|blueprint\/activity.md$)/);
    assert.match(picture,/alt=".{15,}"/);
    const urls=Array.from(picture.matchAll(/src(?:set)?="([^"]+)"/g),m=>m[1]);
    const base='github-profile-assets/blueprint/'+Object.keys(renderers)[i];
    assert.deepEqual(urls,['-phone-still','-still','-phone',''].map(s=>base+s+'.svg'));
    assert.equal(picture.match(/prefers-reduced-motion: reduce/g)?.length,2);
  }
});

for(const [id,make] of Object.entries(renderers)){
  test(id+' matches the generator, has no remote resources and keeps text in still frames',()=>{
    for(const size of sizes){
      const name=id+size.suffix;
      const svg=read(new URL(name+'.svg',out));
      const still=read(new URL(name+'-still.svg',out));
      assert.equal(svg,make(size));
      assert.match(svg,/@keyframes/);
      assert.doesNotMatch(still,/animation:|@keyframes|<animate/);
      assert.deepEqual(svg.match(/<text .*?<\/text>/g),still.match(/<text .*?<\/text>/g));
      for(const image of [svg,still]){
        assert.doesNotMatch(image,/NaN|undefined|<script|<foreignObject|href=|url\([^#]/);
        assert.ok(image.length<125000);
      }
    }
  });
}

test('dashboard and text version describe the same snapshot',()=>{
  assert.equal(read('activity.md'),textReport(data));
  assert.equal(data.repos.languages.reduce((sum,[,n])=>sum+n,0),data.repos.total);
  assert.match(data.calendar.levels,/^[0-4]{365,373}$/);
  for(const size of sizes){
    const svg=dashboard(size,data);
    assert.ok(svg.includes(data.calendar.total.toLocaleString('en-US')+' contributions'));
    assert.ok(svg.includes(data.repos.total+' public repositories'));
    assert.ok(svg.includes(data.repos.active+' active '));
  }
});
