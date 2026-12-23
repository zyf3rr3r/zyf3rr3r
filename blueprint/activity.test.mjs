import { test } from 'node:test';
import assert from 'node:assert/strict';
import { calendar, graphCalendar, publicCalendar, summarize, fetchSnapshot } from './activity.mjs';

const now=Date.parse('2026-12-23T12:00:00Z');
const day=86400000;
const repo=(name,ago,extra={})=>({
  owner:{login:'zyf3rr3r'},name,private:false,fork:false,language:'TypeScript',
  pushed_at:new Date(now-ago*day).toISOString(),...extra
});
const days=Array.from({length:367},(_,i)=>({
  date:new Date(now-day*(366-i)).toISOString().slice(0,10),
  level:i%5
}));
const markup=`101 contributions in the last year${days.map(d=>
  `<td data-date="${d.date}" data-level="${d.level}"></td>`).reverse().join('')}`;

test('count owned public projects once, excluding forks and the profile itself',()=>{
  const profile=summarize([
    repo('zyf3rr3r',0),repo('upstream',1,{fork:true}),repo('internal',1,{private:true}),
    repo('SARAS',1,{language:'PHP'}),repo('android',30),repo('web',31),
    repo('notes',50,{language:null,pushed_at:null})
  ],now);
  assert.equal(profile.total,4);
  assert.equal(profile.active,2);
  assert.deepEqual(profile.languages,[['TypeScript',2],['PHP',1],['Unclassified',1]]);
  assert.deepEqual(profile.recent.map(x=>x.name),['SARAS','android','web']);
});

test('incomplete or duplicate project data cannot replace a valid snapshot',()=>{
  const valid=repo('SARAS',0);
  for(const bad of [[],[valid,valid],[{}],[{...valid,pushed_at:'invalid'}],[repo('wrong',0,{owner:{login:'elsewhere'}})]]){
    assert.throws(()=>summarize(bad,now));
  }
});

test('the public calendar is put back in date order',()=>{
  assert.deepEqual(publicCalendar(markup,now),calendar(days,101,now));
  assert.throws(()=>publicCalendar('<html>temporarily unavailable</html>',now));
  assert.throws(()=>publicCalendar(markup.replace('data-level="1"',''),now));
});

test('GraphQL maps daily levels and checks totals',()=>{
  const levels=['NONE','FIRST_QUARTILE','SECOND_QUARTILE','THIRD_QUARTILE','FOURTH_QUARTILE'];
  const contributionDays=days.map(d=>({date:d.date,contributionCount:d.level,contributionLevel:levels[d.level]}));
  const totalContributions=days.reduce((sum,d)=>sum+d.level,0);
  const c={totalContributions,weeks:[{contributionDays}]};
  const json={data:{user:{contributionsCollection:{contributionCalendar:c}}}};
  assert.deepEqual(graphCalendar(json,now),calendar(days,totalContributions,now));
  c.totalContributions++;
  assert.throws(()=>graphCalendar(json,now));
  assert.throws(()=>graphCalendar({errors:[{}]},now));
});

test('stale, missing, inconsistent and invalid calendar values fail closed',()=>{
  assert.throws(()=>calendar(days,42,now+4*day));
  assert.throws(()=>calendar(days.filter((_,i)=>i!==4),42,now));
  assert.throws(()=>calendar(days.slice(0,35),42,now));
  assert.throws(()=>calendar(days,0,now));
  assert.throws(()=>calendar(days.map(d=>({...d,level:5})),42,now));
});

test('read all repository pages and fall back to the anonymous calendar on GraphQL failure',async t=>{
  const calls=[];
  t.mock.method(globalThis,'fetch',async (url,options)=>{
    calls.push(url);
    if(url.endsWith('/graphql'))return new Response('denied',{status:403});
    if(url.includes('/contributions')){
      assert.equal(options.headers.Authorization,undefined);
      return new Response(markup);
    }
    if(url.endsWith('page=1'))return Response.json([repo('one',1)],{headers:{link:'<page2>; rel="next"'}});
    if(url.endsWith('page=2'))return Response.json([repo('two',31)]);
    throw new Error('Unexpected request');
  });
  const result=await fetchSnapshot('fixture',now);
  assert.equal(result.repos.total,2);
  assert.equal(result.calendar.total,101);
  assert.equal(calls.length,4);
});

test('failed API responses abort the refresh',async t=>{
  t.mock.method(globalThis,'fetch',async ()=>new Response('unavailable',{status:503}));
  await assert.rejects(fetchSnapshot(undefined,now),/HTTP 503/);
});
