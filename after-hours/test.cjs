const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const test=require('node:test');
const {summarize,parseYear}=require('./src/public.cjs');
const {catMotion,butterfly}=require('./src/poses.cjs');
const chase=require('./src/chase.cjs');
const data=require('./snapshot.json');
test('The current streak includes yesterday until the next day ends',()=>{
  const days={'2024-02-28':2,'2024-02-29':1,'2024-03-01':2,'2024-03-03':4};
  const at=asOf=>summarize({asOf,days,languages:[{HTML:3,CSS:1}]});
  assert.equal(at('2024-03-04').current,1);
  assert.equal(at('2024-03-05').current,0);
  assert.equal(at('2024-03-04').longest,3);
  assert.equal(at('2024-03-04').total,9);
  assert.equal(at('2024-03-04').levels.length,371);
  assert(at('2024-03-04').levels[364]>0);
});
test('Missing or partial GitHub data cannot reset the calendar',()=>{
  const tag='<td data-date="2026-01-03" id="entry"></td><tool-tip for="entry">3 contributions on January 3rd.</tool-tip>';
  assert.deepEqual(parseYear(2026,'3 contributions in 2026'+tag),{'2026-01-03':3});
  assert.throws(()=>parseYear(2026,'4 contributions in 2026'+tag));
  assert.throws(()=>parseYear(2026,'Please log in.'));
});
test('Every linked local preview exists and has a reduced-motion fallback',()=>{
  const readme=fs.readFileSync(path.join(__dirname,'..','README.md'),'utf8');
  const paths=[...readme.matchAll(/(?:src|srcset)="\.\/after-hours\/media\/([^"]+\.svg)"/g)];
  assert(paths.length>=11);
  for(const [,name] of paths){
    const s=fs.readFileSync(path.join(__dirname,'media',name),'utf8');
    assert(s.startsWith('<svg ')&&s.includes('</svg>'),name);
    assert(!/<script|<foreignObject|(?:href|src)="https?:/i.test(s),name);
    assert(s.includes('prefers-reduced-motion'),name);
  }
});
test('Project links, desktop cards and phone cards match the project list',()=>{
  const {login,projects}=require('./profile.json');
  const readme=fs.readFileSync(path.join(__dirname,'..','README.md'),'utf8');
  const cards=[...readme.matchAll(/<a href="([^"]+)"><picture>(.*?)<\/picture><\/a>/gs)];
  assert.equal(cards.length,projects.length);
  assert.equal(new Set(projects.map(p=>p.id)).size,projects.length);
  projects.forEach((p,i)=>{
    const [,url,picture]=cards[i];
    assert.equal(url,'https://github.com/'+login+'/'+p.repo);
    for(const suffix of ['', '-small']){
      const name=p.id+suffix+'.svg';
      assert(picture.includes('./after-hours/media/'+name),name);
      const card=fs.readFileSync(path.join(__dirname,'media',name),'utf8');
      for(const color of ['#FF5F57','#FEBC2E','#28C840',p.accent])assert(card.includes(color),name);
      const screens=[...card.matchAll(/href="data:image\/(?:jpeg|png);base64,([^"]+)"/g)];
      assert.equal(screens.length,2);
      p.screens.forEach((filename,index)=>{
        const expected=fs.readFileSync(path.join(__dirname,'art',filename));
        assert(expected.equals(Buffer.from(screens[index][1],'base64')),name+' uses '+filename);
      });
    }
  });
});
test('The chase matches this snapshot, loops, and stays inside its viewport',()=>{
  const s=fs.readFileSync(path.join(__dirname,'media','chase.svg'),'utf8');
  assert(s.includes(chase.grid(data.levels)));
  for(let i=0;i<225;i++){
    const c=catMotion(i),b=butterfly(i);
    assert(c.x>=24&&c.x<=294&&c.y>=26&&c.y<=46);
    assert(b.x>=6&&b.x<312&&b.y>4&&b.y<44);
    assert.deepEqual(c,catMotion(i+225));
    assert.deepEqual(b,butterfly(i+225));
  }
});
