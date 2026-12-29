const {svg,box,tx,icon,img,save,config,accent,white,dim,line,bg,heading,arrow}=require('./svg.cjs');
function stack(){
  let items=heading('stack','Tech stack',4,4);
  config.stack.forEach((id,i)=>{
    const x=4+i*84;
    const d=-((12-i)*.68+.11).toFixed(2);
    const s=['tailwindcss','react','express'].includes(id)?52:46;
    items+=`<g transform="translate(${x} 65)"><g class="lift" style="animation-delay:${d}s">
${box(0,0,68,68,'#141f26',13,'stroke="#2e3e45" stroke-width="1.4"')}
${box(0,0,68,68,'#173e36',13,`stroke="${accent}" stroke-width="1.5" class="edge" opacity="0" style="animation-delay:${d}s"`)}
${icon(id,(68-s)/2,(68-s)/2,s)}
</g></g>`;
  });
  const css=`@keyframes lift{0%,13%,100%{transform:translateY(0)}5%{transform:translateY(-5px)}}
  @keyframes edge{0%,13%,100%{opacity:0}5%{opacity:.82}}
  .lift{animation:lift 8.16s infinite ease-in-out}.edge{animation:edge 8.16s infinite ease-in-out}`;
  save('stack',svg(1000,146,'Tech stack · '+config.stack.join(', '),items,css));
  const phone=items.replace(/translate\((\d+) 65\)/g,(_,x)=>'translate('+(Number(x)%504)+' '+(x>=504?151:65)+')');
  save('stack-small',svg(500,230,'Tech stack · '+config.stack.join(', '),phone,css));
}
function work(){
  save('selected',svg(1000,87,'Selected projects',box(4,10,992,1.3,line)+heading('projects','Selected projects',4,37)));
  save('selected-small',svg(500,83,'Selected projects',box(4,8,492,1.3,line)+heading('projects','Selected projects',4,34)));
  config.projects.forEach((p,i)=>{
    const delay=-i*3.4;
    const css=`@keyframes swap{0%,40%,100%{opacity:0}48%,90%{opacity:1}}
    @keyframes page{0%,40%,100%{transform:translateX(0)}48%,90%{transform:translateX(22px)}}
    @keyframes point{0%,10%,100%{transform:translate(0,0)}5%{transform:translate(3px,-3px)}}
    .tip{animation:point 7s ${delay}s infinite ease-in-out}
    .second{opacity:0;animation:swap 13.6s ${delay}s infinite}
    .page{animation:page 13.6s ${delay}s infinite}`;
    const d=`<clipPath id="browser"><rect x="14" y="44" width="472" height="251" rx="5"/></clipPath>`;
    const b=box(2,2,496,423,'#101820',17,'stroke="#2b3943" stroke-width="1.6"')+
      [0,1,2].map(j=>`<circle cx="${23+j*14}" cy="23" r="4.2" fill="${['#607b86','#425865','#2b3c48'][j]}"/>`).join('')+
      tx(249,28,13,config.login+'/'+p.repo,'#94aeb7','mono','text-anchor="middle"')+
      box(438,21,16,5,'#39505a',2)+box(460,21,16,5,'#39505a',2)+
      box(438,21,16,5,accent,2,'class="page"')+
      `<g clip-path="url(#browser)">${img(p.screens[0],14,44,472,251,'preserveAspectRatio="xMidYMid slice"')}${img(p.screens[1],14,44,472,251,'class="second" preserveAspectRatio="xMidYMid slice"')}</g>`+
      tx(21,337,32,p.name)+`<g class="tip">${arrow(451,315,1.12)}</g>`+
      tx(22,368,18,p.description,'#c3d1da','title')+
      tx(22,400,17,p.stack,accent,'mono');
    save(p.id,svg(500,427,p.name+' · '+p.description,b,css,['title','mono'],d));
    const compact=b.slice(0,b.indexOf('<text x="21"')).replace(/<text x="249"[^>]*>.*?<\/text>/,'')+
      tx(21,355,46,p.name)+arrow(440,325,1.55)+tx(22,401,31,p.short,accent,'mono');
    save(p.id+'-small',svg(500,427,p.name+' · '+p.description,compact,css,['title','mono'],d));
  });
}
function contact(){
  for(const [n,label] of [['gmail','Gmail'],['linkedin','LinkedIn'],['leetcode','LeetCode']]){
    const width= n==='gmail'?155:n==='linkedin'?192:203;
    const c=`@keyframes tick{0%,7%,100%{transform:translate(0px,0px)}4%{transform:translate(2px,-2px)}}.tip{animation:tick 7s -${n.length*1.23}s ease-out infinite}`;
    save(n,svg(width,48,label,icon(n,5,10,28)+tx(46,32,23,label)+`<g class="tip">${arrow(width-25,16,.76,'#dcebe8')}</g>`,c));
  }
}
module.exports=()=>{stack();work();contact()};
