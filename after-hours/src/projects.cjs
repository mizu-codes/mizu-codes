// Project cards are standalone animated SVGs. Each card links to its repo in README.md.
const {svg, box, tx, img, icon, save, config, arrow} = require('./svg.cjs');

const lights = ['#FF5F57', '#FEBC2E', '#28C840'];
const tools = {
  'Node.js': 'nodejs', Express: 'express', MongoDB: 'mongodb', EJS: 'ejs',
  React: 'react', TypeScript: 'typescript', Redux: 'redux', Firebase: 'firebase',
  TMDB: 'themoviedatabase', Tailwind: 'tailwindcss'
};

function animation(index) {
  // Separate the transitions so the four screens never change at once.
  const t = -(index % 4) * 1.38;
  return `
    @keyframes slide { 0%,42%{opacity:0} 47%,92%{opacity:1} 97%,100%{opacity:0} }
    @keyframes move { 0%,42%{transform:translateX(0)} 47%,92%{transform:translateX(24px)} 97%,100%{transform:translateX(0)} }
    @keyframes nudge { 0%,42%,49%,92%,99%,100%{transform:translate(0,0)} 45.5%,95.5%{transform:translate(2px,-2px)} }
    .next,.mark,.arrow{animation-duration:16s;animation-delay:${t}s;animation-timing-function:ease-in-out;animation-iteration-count:infinite}
    .next{opacity:0;animation-name:slide}
    .mark{animation-name:move}
    .arrow{animation-name:nudge}`;
}

function definitions(accent) {
  return `<clipPath id="screen"><rect x="13" y="46" width="494" height="260" rx="8"/></clipPath>
    <linearGradient id="surface" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#18212B"/><stop offset=".23" stop-color="#101820"/><stop offset="1" stop-color="#111820"/>
    </linearGradient>
    <radialGradient id="glow" cx="100%" cy="100%" r="85%">
      <stop stop-color="${accent}" stop-opacity=".095"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/>
    </radialGradient>`;
}

function browserBar(p, small) {
  const traffic = lights.map((color, i) =>
    `<circle cx="${24+i*(small?22:17)}" cy="24" r="${small?7:5.4}" fill="${color}"/>`
  ).join('');
  const location = small ? '' :
    tx(260,29,14,config.login+'/'+p.repo,'#B3C2D0','mono','text-anchor="middle"');
  const indicator = `<g transform="translate(${small?432:453} 24) scale(${small?1.42:1})">
    ${box(0,-2.5,18,5,'#425260',2.5)}${box(24,-2.5,18,5,'#425260',2.5)}
    ${box(0,-2.5,18,5,p.accent,2.5,'class="mark"')}
  </g>`;
  return traffic+location+indicator;
}

function screens(p) {
  const attrs='preserveAspectRatio="xMidYMid slice"';
  return `<g clip-path="url(#screen)">
    ${img(p.screens[0],13,46,494,260,attrs)}
    ${img(p.screens[1],13,46,494,260,'class="next" '+attrs)}
  </g>${box(13,46,494,260,'none',8,'stroke="#c8dcee" stroke-opacity=".12" stroke-width="1.3"')}`;
}

function link(accent,small) {
  return `<g transform="translate(${small?462:478} ${small?352:346}) scale(${small?1.27:1})">
    <circle r="18.5" fill="${accent}" fill-opacity=".09" stroke="${accent}" stroke-opacity=".34" stroke-width="1.25"/>
    <g class="arrow">${arrow(-8,-8,.86,accent)}</g>
  </g>`;
}

function technologies(names) {
  // Label widths in the bundled DM Sans typeface, including room for each icon.
  const widths = {'Node.js':89,Express:92,MongoDB:113,EJS:55,React:72,
    TypeScript:111,Redux:79,Firebase:98,TMDB:76,Tailwind:90};
  const margin=24;
  const gap=(520-2*margin-names.reduce((sum,n)=>sum+widths[n],0))/(names.length-1);
  let x=margin;
  return names.map(n=>{
    const d=icon(tools[n],x,415,21)+tx(x+27,432,17,n,'#D4DFE9','body');
    x+=widths[n]+gap;
    return d;
  }).join('\n');
}

function card(p,index,small) {
  const title=p.name+' · '+p.description;
  const height=small?443:459;
  const frame=box(1.5,1.5,517,height-3,'url(#surface)',18,'stroke="#31404e" stroke-width="1.5"')+
    box(2,2,516,height-4,'url(#glow)',18);
  const info=small ?
    tx(23,367,44,p.name,'#f7f9fc')+tx(24,415,32,p.short,p.accent,'body') :
    tx(22,357,32,p.name,'#f7f9fc')+
    tx(23,388,18.6,p.description,'#B9C6D4','body')+
    technologies(p.stack);
  const body=frame+browserBar(p,small)+screens(p)+info+link(p.accent,small);
  const fonts=small?['title','body']:['title','body','mono'];
  save(p.id+(small?'-small':''), svg(520,height,title,body,animation(index),fonts,definitions(p.accent),false));
}

module.exports=function renderCards() {
  config.projects.forEach((p,i)=>{
    if(!/^#[a-f0-9]{6}$/i.test(p.accent))throw Error('Invalid color for '+p.id);
    if(!Array.isArray(p.stack)||p.stack.length!==4||!p.stack.every(n=>Object.hasOwn(tools,n))){
      throw Error('Choose four supported technology labels for '+p.id);
    }
    card(p,i,false);
    card(p,i,true);
  });
};
