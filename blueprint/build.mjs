import {readFileSync, writeFileSync} from 'node:fs';
import {exportPlates} from './drawing.mjs';
import {hero} from './hero.mjs';
import {saras,project} from './projects.mjs';
import {competition,tools,contact} from './sections.mjs';
import {dashboard,textReport} from './dashboard.mjs';
import {fetchSnapshot} from './activity.mjs';

const dataFile=new URL('activity.json',import.meta.url);
const reportFile=new URL('activity.md',import.meta.url);
const refresh=process.argv.includes('--refresh');

// Collect and validate both sources before touching any of the saved files.
// The scheduled workflow only commits a successful, tested build.
const data=refresh?await fetchSnapshot(process.env.GITHUB_TOKEN):
  JSON.parse(readFileSync(dataFile,'utf8'));
if(!refresh){
  exportPlates({hero,saras,tuonta:s=>project(s,true),nexus:s=>project(s,false),
    competition,tools,contact});
}
exportPlates({dashboard:s=>dashboard(s,data)});
writeFileSync(reportFile,textReport(data));
if(refresh)writeFileSync(dataFile,JSON.stringify(data,null,2)+'\n');
console.log(`${data.asOf} • ${data.calendar.total} contributions • ${data.repos.total} public projects`);
