// Run from any directory with Node 20.19 or later. No package install is needed.
const fs=require('node:fs');
const path=require('node:path');
const assert=require('node:assert/strict');
const {readPublic}=require('./src/public.cjs');
const {root,config}=require('./src/svg.cjs');
function validate(data) {
  assert(Array.isArray(data.levels) && data.levels.length===371 && data.levels.every(x=>Number.isInteger(x)&&x>=0&&x<=4));
  assert(data.languages.length===6 && data.languages.every(row=>typeof row[0]==='string' && Number.isFinite(row[1])));
  assert(data.total>=data.longest && data.longest>=data.current && data.current>=0);
  assert(config.name.length===2 && config.roles.length===3);
  assert(config.stack.length===12);
  assert(/^#[\da-f]{6}$/i.test(config.accent));
  for(const project of config.projects){
    assert(/^[a-z0-9-]+$/.test(project.id));
    assert(project.screens.length===2&&project.screens.every(s=>/^[\w.-]+\.(?:jpg|png)$/.test(s)));
  }
}
async function main(){
  const file=path.join(root,'snapshot.json');
  const online=process.argv.includes('--refresh');
  const statsOnly=process.argv.includes('--stats-only');
  const snapshot=online?await readPublic():JSON.parse(fs.readFileSync(file,'utf8'));
  validate(snapshot);
  if(!statsOnly){
    require('./src/night.cjs')();
    require('./src/sections.cjs')();
  }
  require('./src/stats.cjs')(snapshot);
  if(statsOnly){
    const target=path.join(root,'media','chase.svg');
    const prev=fs.readFileSync(target,'utf8');
    const marker=/<!-- Start calendar -->[\s\S]*?<!-- End calendar -->/;
    assert(marker.test(prev),'Missing calendar markers. Rebuild without --stats-only.');
    const data='<!-- Start calendar -->\n'+require('./src/chase.cjs').grid(snapshot.levels)+'\n<!-- End calendar -->';
    fs.writeFileSync(target,prev.replace(marker,data));
  } else {
    require('./src/chase.cjs')(snapshot.levels);
  }
  // Keep successful snapshots reproducible. Never write an empty payload on network errors.
  if(online)fs.writeFileSync(file,JSON.stringify(snapshot,null,2)+'\n');
  console.log('Rendered '+config.login+' for '+snapshot.asOf+' with '+snapshot.total+' public contributions.');
}
main().catch(e=>{console.error(e.message);process.exitCode=1});
