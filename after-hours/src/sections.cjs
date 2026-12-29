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
  require('./projects.cjs')();
}
function contact(){
  // Scale the artwork towards the middle of the row without shrinking link hit areas.
  // Use the README width percentages so all three switch at a 600px content width.
  for(const [n,label,width,anchor,share] of [
    ['gmail','Gmail',155,'100%',.20],
    ['linkedin','LinkedIn',192,'50%',.25],
    ['leetcode','LeetCode',203,'0%',.26]
  ]){
    const c=`@keyframes tick{0%,7%,100%{transform:translate(0px,0px)}4%{transform:translate(2px,-2px)}}
    .tip{animation:tick 7s -${n.length*1.23}s ease-out infinite}
    @media (min-width:${600*share}px){
      .contact{transform-origin:${anchor} 50%;transform:scale(.8)}
    }`;
    const link=icon(n,5,10,28)+tx(46,32,23,label)+`<g class="tip">${arrow(width-25,16,.76,'#dcebe8')}</g>`;
    save(n,svg(width,48,label,`<g class="contact">${link}</g>`,c));
  }
}
module.exports=()=>{stack();work();contact()};
