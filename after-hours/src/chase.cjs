const {catMotion,butterfly,draw}=require('./poses.cjs');
const {svg,save,box,bg,random}=require('./svg.cjs');
const {deflateSync}=require('node:zlib');
const W=96,H=54,COUNT=225,N=15,offset=24;
const pct=i=>Number((100*i/COUNT).toFixed(4))+'%';
function pngChunk(id,data){
  const p=Buffer.concat([Buffer.from(id),data]);
  let crc=-1;
  for(const b of p){crc^=b;for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)}
  const chunk=Buffer.alloc(p.length+8);
  chunk.writeUInt32BE(data.length);p.copy(chunk,4);
  chunk.writeUInt32BE((~crc)>>>0,p.length+4);return chunk;
}
// A compact transparent PNG sprite sheet, built with Node's standard library.
function atlas(){
  const w=W*N,h=H*N,step=w*4+1,raw=Buffer.alloc(h*step);
  const ih=Buffer.alloc(13);
  ih.writeUInt32BE(w);ih.writeUInt32BE(h,4);ih[8]=8;ih[9]=6;
  for(let i=0;i<COUNT;i++){
    const f=draw((i+offset)%COUNT);
    const start=Math.floor(i/N)*H*step+(i%N)*W*4+1;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){
      const c=f[2*y*1272+2*x];
      if(c)raw.writeUInt32BE(((c<<8)|255)>>>0,start+y*step+x*4);
    }
  }
  return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),pngChunk('IHDR',ih),pngChunk('IDAT',deflateSync(raw,{level:9})),pngChunk('IEND',Buffer.alloc(0))]).toString('base64');
}
function grid(cells){
  // Sunday at top. Group the squares by level to keep the SVG small.
  const tones=['#102727','#0a4636','#097b4a','#11b361','#49dc87'];
  const paths=tones.map(()=>[]);
  for(let i=0;i<53*7;i++){
    const x=24*Math.floor(i/7)+2,y=14+(i%7)*24;
    paths[cells[i]||0].push(`M${x+3} ${y}h14q3 0 3 3v14q0 3-3 3h-14q-3 0-3-3v-14q0-3 3-3z`);
  }
  return paths.map((a,i)=>`<path fill="${tones[i]}" d="${a.join('')}"/>`).join('\n');
}
const pos=(x,y)=>`translate(${Math.round(x)}px,${Math.round(y)}px)`;
function flight(){
  let k='',a='',m='',shade='';
  for(let i=0;i<=COUNT;i++){
    let t=(i+offset)%COUNT,c=catMotion(t),b=butterfly(t);
    const id=i%COUNT;
    k+=`${pct(i)}{transform:${pos(c.x*4-96,c.y*4-104)}}`;
    a+=`${pct(i)}{transform:${pos(-192*(id%N),-108*Math.floor(id/N))}}`;
    m+=`${pct(i)}{transform:${pos(b.x*4,b.y*4)}}`;
    if(i%2===0||i===COUNT)shade+=`${pct(i)}{transform:translateX(${Math.round(c.x*4)}px);opacity:${(.58-c.lift*.03).toFixed(2)}}`;
  }
  return `@keyframes run{${k}}
  @keyframes forms{${a}}
  @keyframes flit{${m}}
  @keyframes floor{${shade}}`;
}
function sparks(){
  const rnd=random(130);
  let dust='';
  for(let i=0;i<COUNT;i+=2){
    const f=(i+offset)%COUNT;
    const c=catMotion(f),b=butterfly(f);
    const from=((i/25)-9).toFixed(2);
    function star(x,y,size,fill,time){
      return `<g transform="translate(${Math.round(x)} ${Math.round(y)}) scale(${size.toFixed(2)})"><g opacity="0" style="animation:spark ${time}s ${from}s linear infinite"><use href="#dust" fill="${fill}"/></g></g>`;
    }
    if(c.run)dust+=star(c.x*4-64*c.dir,c.y*4-10-rnd()*14,.4+rnd()*.8,i%12?'#91ffbc':'#ffffc7',9);
    if(i%4===0&&!(f>177&&f<199)){
      dust+=star(b.x*4-2,b.y*4+6,.36+rnd()*.45,'#ffda57',9);
    }
  }
  return dust;
}
module.exports=function(cells){
 const defs=`<clipPath id="tile"><path d="M0 0H192V108H0Z"/></clipPath>
 <radialGradient id="amber"><stop stop-color="#ffdc48" stop-opacity=".82"/><stop offset=".47" stop-color="#ffbb1e" stop-opacity=".28"/><stop offset="1" stop-color="#f1971c" stop-opacity="0"/></radialGradient>
 <radialGradient id="mint"><stop stop-color="#52e991" stop-opacity=".45"/><stop offset="1" stop-color="#1cc379" stop-opacity="0"/></radialGradient>
 <g id="dust"><circle r="13" fill="url(#mint)"/><path d="M-2-8H2V-2H8V2H2V8H-2V2H-8V-2H-2Z"/></g>
 <g id="wing"><path fill="#ffab29" d="M2 0V-6H7V-12H12V-16H22V-6H18V1H12V4H17V13H9V10H4V6H2Z"/><path fill="#ffe562" d="M3-2H7V-9H12V-13H20V-8H15V-3H10V1H4ZM4 3H12V10H8V7H4Z"/><path fill="#fffcd7" d="M12-13H20V-9H12ZM8-9H12V-5H8ZM4 3H10V7H4Z"/></g>`;
 const style=flight()+`
 @keyframes beat{0%,100%{transform:scale(1,1)}49%{transform:scale(.24,1.14)}}
 @keyframes spark{0%{opacity:0;transform:translateY(0) scale(.35)}1.3%{opacity:1;transform:translateY(1px) scale(1)}8.5%{opacity:.72;transform:translateY(-7px) scale(.5)}12%,100%{opacity:0;transform:translateY(-12px) scale(.1)}}
 @keyframes love{0%,69.5%,80%,100%{opacity:0;transform:translateY(3px) scale(.5)}71.7%{opacity:1;transform:translateY(-7px) scale(1.2)}74%{opacity:1;transform:translateY(-14px)}77%{opacity:1;transform:translateY(-24px)}79%{opacity:0;transform:translateY(-34px) scale(.5)}}
 .cat{animation:run 9s linear infinite}.poses{animation:forms 9s steps(1,end) infinite;image-rendering:pixelated}
 .fly{animation:flit 9s linear infinite}
 .wings{animation:beat .225s ease-in-out infinite}
 .shadow{animation:floor 9s linear infinite}
 .heart{animation:love 9s linear infinite}
 @media(prefers-reduced-motion:reduce){.cat{transform:translate(425px,48px)}.fly{transform:translate(680px,64px)}}`;
 const body=`${box(0,0,1272,192,bg,11)}
<!-- Start calendar -->
${grid(cells)}
<!-- End calendar -->
<ellipse class="shadow" rx="52" ry="6" cy="157" opacity=".42" fill="#03090d"/>
${sparks()}
<g class="cat"><g clip-path="url(#tile)"><image class="poses" width="2880" height="1620" href="data:image/png;base64,${atlas()}"/></g></g>
<g class="fly"><circle r="62" fill="url(#amber)"/><g class="wings"><use href="#wing"/><use href="#wing" transform="scale(-1,1)"/></g>
<path fill="#fffacb" d="M-2-5H2V10H-2ZM2-8H5V-5H2ZM-5-8H-2V-5H-5Z"/></g>
<g transform="translate(265 77)"><g class="heart" opacity="0"><path d="M-14-8H-10V-12H-3V-8H3V-12H10V-8H14V0H10V4H6V8H2V12H-2V8H-6V4H-10V0H-14Z" fill="#ff8887"/><path d="M-10-8h4v4h-4Z" fill="#fff1ca"/></g></g>`;
 save('chase',svg(1272,192,'A black cat chasing a golden butterfly across my GitHub contributions',body,style,[],defs));
};
module.exports.grid=grid;
