// Every SVG is standalone. GitHub doesn't need to load scripts, fonts or stylesheets.
const fs = require('node:fs');
const path = require('node:path');
const config = require('../profile.json');
const root = path.resolve(__dirname,'..');
const art = n => fs.readFileSync(path.join(root,'art',n)).toString('base64');
const accent = config.accent;
const white = '#f2f7fa', dim = '#a7b8c9', line = '#293541', bg = '#0d1117';
function esc(s) {
  return String(s).replace(/[<>&"']/g,c=>({'<':'&lt;','>':'&gt;','&':'&amp;','"':'&quot;',"'":'&apos;'}[c]));
}
const box=(x,y,w,h,fill,r=0,attrs='')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" rx="${r}" ${attrs}/>`;
const tx=(x,y,size,str,fill=white,face='title',extra='')=>`<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" font-family="${face},Arial,sans-serif" ${extra}>${esc(str)}</text>`;
const img=(file,x,y,w,h,extra='')=>`<image x="${x}" y="${y}" width="${w}" height="${h}" ${extra} href="data:image/${file.endsWith('.jpg')?'jpeg':'png'};base64,${art(file)}"/>`;
function icon(id,x,y,w,h=w){
  const src=require('../art/icons.json')[id];
  if(!src) throw new Error('Unknown icon '+id);
  return `<image x="${x}" y="${y}" width="${w}" height="${h}" href="data:image/svg+xml;base64,${Buffer.from(src).toString('base64')}"/>`;
}
function svg(w,h,title,body,css='',fonts=['title'],defs='',adaptiveColors=true){
  const ff=fonts.map(f=>`@font-face{font-family:${f};src:url(data:font/woff2;base64,${art(f+'.woff2')}) format("woff2")}`).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" role="img" aria-label="${esc(title)}">
<title>${esc(title)}</title><defs>${defs}</defs>
<style>
${ff}
${css}
${adaptiveColors && !(/^(Muhammed Mizhan|Night over|A black cat)/.test(title))?
  '@media(prefers-color-scheme:light){text[fill="#f2f7fa"],text[fill="#fff7e4"]{fill:#17202d}text[fill="#cbd8df"],text[fill="#a7b8c9"]{fill:#445666}path[stroke="#63f6b2"]{stroke:#00845d}path[stroke="#dcebe8"]{stroke:#334558}rect[fill="#293541"]{fill:#dce3e8}}':''}
@media (prefers-reduced-motion: reduce){*{animation:none!important;transition:none!important}}
</style>
${body}
</svg>\n`;
}
function save(name,content) {
  if(/\bNaN\b|\bundefined\b|<script\b|<foreignObject\b/.test(content.replace(/base64,[\w+/=]+/g,'')))throw new Error('Check '+name);
  fs.mkdirSync(path.join(root,'media'),{recursive:true});
  fs.writeFileSync(path.join(root,'media',name+'.svg'),content);
}
function random(seed=43){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296)}
const arrow=(x,y,s=1,c=accent)=>`<path transform="translate(${x} ${y}) scale(${s})" d="M2 17 17 2M3 2H17V16" fill="none" stroke="${c}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>`;
const shapes={
  stack:'M11 7 3 15 11 23M24 7 32 15 24 23M21 2 14 28',
  projects:'M3 9v-4h11l4 5h13v16H3V9M3 13h28',
  chart:'M3 17h6l6-12 7 20 5-10h5',
  layers:'m2 9 15-7 15 7-15 7ZM2 16l15 7 15-7M2 23l15 7 15-7'
};
function heading(which,text,x=4,y=8,size=31){
 return `<g transform="translate(${x} ${y})"><path d="${shapes[which]}" stroke="${accent}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>${tx(50,26,size,text)}</g>`;
}
module.exports={root,box,tx,img,icon,svg,save,random,arrow,heading,config,accent,white,dim,line,bg,esc};
